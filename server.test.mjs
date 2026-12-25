import assert from 'node:assert';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { gunzipSync } from 'node:zlib';
import { createCache } from './cache.mjs';
import { createLimits, visitorKey } from './limits.mjs';
import { createApp } from './server.mjs';

const MINUTE = 60_000;
const HOUR = 3_600_000;

describe('limits', () => {
  // One lookup that ends at once, as the server would ask for it.
  function ask(limits, key, now) {
    const refused = limits.request(key, now);
    if (refused) return refused;
    const slot = limits.lookup(key, now);
    slot.done?.();
    return slot.code ? slot : null;
  }

  test('60 requests a minute, counted per visitor', () => {
    const limits = createLimits();
    for (let i = 0; i < 60; i++) assert.equal(limits.request('a', i), null);
    assert.deepEqual(limits.request('a', 1000), {
      code: 'rate_limited',
      retryAfter: 59,
    });
    assert.equal(limits.request('b', 1000), null);
    assert.equal(limits.request('a', MINUTE), null);
  });

  test('10 new lookups a minute', () => {
    const limits = createLimits();
    for (let i = 0; i < 10; i++) assert.equal(ask(limits, 'a', 0), null);
    assert.deepEqual(ask(limits, 'a', 0), {
      code: 'rate_limited',
      retryAfter: 60,
    });
    assert.equal(ask(limits, 'b', 0), null);
    assert.equal(ask(limits, 'a', MINUTE), null);
  });

  test('60 new lookups an hour', () => {
    const limits = createLimits();
    for (let i = 0; i < 60; i++) {
      assert.equal(ask(limits, 'a', i * 7000), null);
    }
    assert.deepEqual(ask(limits, 'a', 10 * MINUTE), {
      code: 'rate_limited',
      retryAfter: 3000,
    });
    assert.equal(ask(limits, 'a', HOUR), null);
  });

  test('3,000 new lookups an hour from everyone', () => {
    const limits = createLimits();
    for (let i = 0; i < 3000; i++) {
      assert.equal(ask(limits, `v${i}`, 0), null);
    }
    assert.deepEqual(ask(limits, 'new', MINUTE), {
      code: 'busy',
      retryAfter: 3540,
    });
    assert.equal(ask(limits, 'new', HOUR), null);
  });

  test('2 lookups running per visitor and 5 in total', () => {
    const limits = createLimits();
    const start = (key) => {
      limits.request(key, 0);
      return limits.lookup(key, 0);
    };
    const first = start('a');
    start('a');
    assert.equal(start('a').code, 'rate_limited');
    start('b');
    start('b');
    start('c');
    assert.equal(start('d').code, 'busy');
    first.done();
    assert.equal(start('d').code, undefined);
  });

  test('a full table turns new visitors away until old ones age out', () => {
    const limits = createLimits({ maxVisitors: 2 });
    limits.request('a', 0);
    limits.request('b', 0);
    assert.equal(limits.request('c', 0).code, 'busy');
    assert.equal(limits.request('a', 0), null);
    assert.equal(limits.request('c', 2 * MINUTE), null);
    assert.equal(limits.size, 1);
  });

  test('a sweep drops visitors after their longest window', () => {
    const limits = createLimits();
    ask(limits, 'a', 0);
    limits.sweep(HOUR - 1);
    assert.equal(limits.size, 1);
    limits.sweep(HOUR);
    assert.equal(limits.size, 0);
  });

  test('one IPv6 /48 gets 300 lookups an hour and 3 running', () => {
    const limits = createLimits();
    const visitor = (i, site = 1) => `2001:db8:${site}:${i}::/64`;
    for (let i = 0; i < 300; i++) {
      assert.equal(ask(limits, visitor(i), i * 1000), null);
    }
    assert.equal(ask(limits, visitor(300), 300_000).code, 'rate_limited');
    for (let i = 0; i < 3; i++) {
      limits.request(visitor(i, 2), 300_000);
      assert.equal(limits.lookup(visitor(i, 2), 300_000).code, undefined);
    }
    limits.request(visitor(3, 2), 300_000);
    assert.equal(limits.lookup(visitor(3, 2), 300_000).code, 'rate_limited');
    assert.equal(ask(limits, visitor(0, 3), 300_000), null);
  });

  test('one IPv6 /48 cannot fill the visitor table', () => {
    const limits = createLimits();
    for (let i = 0; i < 1000; i++) limits.request(`2001:db8:1:${i}::/64`, 0);
    assert.equal(limits.size, 600);
  });

  test('visitor key', () => {
    const cases = [
      ['203.0.113.7', '127.0.0.1', '203.0.113.7'],
      [undefined, '127.0.0.1', '127.0.0.1'],
      ['not an address', '127.0.0.1', '127.0.0.1'],
      ['2001:db8:1:2:3:4:5:6', '', '2001:db8:1:2::/64'],
      ['2001:0DB8:0001:0002::9', '', '2001:db8:1:2::/64'],
      ['2001:db8::1', '', '2001:db8:0:0::/64'],
      ['::', '', '0:0:0:0::/64'],
      ['::1', '', '0:0:0:0::/64'],
      ['::ffff:203.0.113.7', '', '203.0.113.7'],
      [undefined, '::ffff:cb00:7107', '203.0.113.7'],
      [undefined, 'fe80::1%en0', 'fe80:0:0:0::/64'],
    ];
    for (const [header, socket, key] of cases) {
      assert.equal(visitorKey(header, socket), key, `${header} ${socket}`);
    }
  });
});

describe('cache', () => {
  test('keeps the newest names, up to its size', () => {
    const cache = createCache({ size: 2, ttl: HOUR });
    for (const name of ['a', 'b', 'a', 'c']) cache.set(name, name, 0);
    assert.equal(cache.get('b', 0), undefined);
    assert.equal(cache.get('a', 0), 'a');
    assert.equal(cache.size, 2);
  });

  test('a sweep removes old answers from memory', () => {
    const cache = createCache({ size: 2, ttl: HOUR });
    cache.set('a', 'a', 0);
    cache.sweep(HOUR - 1);
    assert.equal(cache.size, 1);
    cache.sweep(HOUR);
    assert.equal(cache.size, 0);
  });
});

const day = '2025-01-01T00:00:00Z';
const user = (login) => ({
  login,
  createdAt: day,
  contributionsCollection: { contributionCalendar: { weeks: [] } },
  repositories: { nodes: [] },
});

// The fake GitHub. A test sets `reply` to change what it answers.
const github = {
  calls: [],
  reply: null,
  found(res, login) {
    res.end(JSON.stringify({ data: { user: user(login) } }));
  },
  answer(status, body, headers) {
    return (res) => res.writeHead(status, headers).end(JSON.stringify(body));
  },
  // Keeps every call open until release().
  hold() {
    const held = [];
    github.reply = (res, login) => held.push(() => github.found(res, login));
    return {
      held,
      release: () => held.splice(0).forEach((finish) => finish()),
    };
  },
};
const fake = http.createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const login = JSON.parse(body).variables.u;
  github.calls.push(login);
  (github.reply ?? github.found)(res, login);
});

const listen = async (server) => {
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  return server.address().port;
};
const stop = (server) => {
  server.closeAllConnections();
  server.close();
};
const until = async (done) => {
  while (!done()) await new Promise(setImmediate);
};

// Sends the path exactly as written and leaves redirects and gzip alone.
function get(port, path, { method = 'GET', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ port, path, method, headers, agent: false });
    req.on('error', reject);
    req.on('response', async (res) => {
      const chunks = [];
      for await (const chunk of res) chunks.push(chunk);
      const body = Buffer.concat(chunks);
      const json = res.headers['content-type']?.startsWith('application/json');
      resolve({
        status: res.statusCode,
        headers: res.headers,
        body,
        text: String(body),
        json: json && body.length ? JSON.parse(body) : undefined,
      });
    });
    req.end();
  });
}
const from = (ip) => ({ headers: { 'cf-connecting-ip': ip } });

const dist = mkdtempSync(join(tmpdir(), 'garden-'));
const home = '<h1>home</h1>';
for (const [file, text] of [
  ['index.html', home],
  ['th/index.html', '<h1>th</h1>'],
  ['privacy/index.html', '<h1>privacy</h1>'],
  ['assets/app.js', 'console.log(1);'],
  ['assets/font.woff2', 'font'],
  ['robots.txt', 'User-agent: *'],
  ['404.html', '<h1>404</h1>'],
]) {
  mkdirSync(join(dist, file, '..'), { recursive: true });
  writeFileSync(join(dist, file), text);
}

const servers = [];
async function start(options) {
  const lines = [];
  const clock = { time: Date.parse('2026-01-01T00:00:00Z') };
  const server = createApp({
    token: 'secret-token',
    dist,
    now: () => clock.time,
    log: (line) => lines.push(line),
    ...options,
  });
  servers.push(server);
  const port = await listen(server);
  return { port, lines, clock, get: (path, o) => get(port, path, o) };
}

before(async () => {
  process.env.GITHUB_GRAPHQL_URL = `http://127.0.0.1:${await listen(fake)}`;
});
after(() => {
  servers.forEach(stop);
  stop(fake);
  rmSync(dist, { recursive: true });
});

describe('api', () => {
  const reset = () => {
    github.calls = [];
    github.reply = null;
  };
  const garden = (app, name, ip = '203.0.113.1') =>
    app.get(`/api/garden?u=${name}`, from(ip));

  test('a garden is cached for an hour, whatever the case', async () => {
    reset();
    const app = await start();
    const first = await garden(app, 'Octo');
    assert.equal(first.status, 200);
    assert.equal(first.headers['cache-control'], 'no-store');
    assert.equal(first.json.label, 'Octo');
    assert.deepEqual(first.json.repos, []);
    app.clock.time += HOUR - 1;
    assert.equal((await garden(app, 'octo')).status, 200);
    assert.equal(github.calls.length, 1);
    app.clock.time += 1;
    await garden(app, 'octo');
    assert.equal(github.calls.length, 2);
  });

  test('bad_name does not reach GitHub', async () => {
    reset();
    const app = await start();
    for (const query of ['', '?u=', '?u=a--b', '?u=..%2Fx', '?u=%']) {
      const r = await app.get(`/api/garden${query}`);
      assert.equal(r.status, 400, query);
      assert.deepEqual(r.json, { code: 'bad_name' });
    }
    assert.equal(github.calls.length, 0);
  });

  test('not_found is cached, and a blocked name looks the same', async () => {
    reset();
    github.reply = github.answer(200, {
      data: { user: null },
      errors: [{ type: 'NOT_FOUND', message: 'private words' }],
    });
    const app = await start({ blocked: ['Hidden'] });
    const unknown = await garden(app, 'ghost');
    await garden(app, 'ghost');
    const blocked = await garden(app, 'hIdDeN');
    assert.equal(unknown.status, 404);
    assert.deepEqual(unknown.json, { code: 'not_found' });
    assert.equal(blocked.status, unknown.status);
    assert.equal(blocked.text, unknown.text);
    const { date: _a, ...seen } = blocked.headers;
    const { date: _b, ...expected } = unknown.headers;
    assert.deepEqual(seen, expected);
    assert.deepEqual(github.calls, ['ghost']);
  });

  test('a visitor over the limit gets 429, another one does not', async () => {
    reset();
    const app = await start();
    for (let i = 0; i < 10; i++) await garden(app, `n${i}`);
    const r = await garden(app, 'n10');
    assert.equal(r.status, 429);
    assert.equal(r.headers['retry-after'], '60');
    assert.deepEqual(r.json, { code: 'rate_limited', retryAfter: 60 });
    assert.equal((await garden(app, 'n0')).status, 200, 'from memory');
    assert.equal((await garden(app, 'n10', '203.0.113.2')).status, 200);
  });

  test('joiners share one call and take no lookup', async () => {
    reset();
    const app = await start();
    const gate = github.hold();
    const one = garden(app, 'one');
    const two = garden(app, 'two');
    await until(() => gate.held.length === 2);
    const third = await garden(app, 'three');
    assert.equal(third.status, 429);
    const joined = garden(app, 'ONE');
    // Lets the joined request arrive while both lookups still run.
    await app.get('/health');
    gate.release();
    const all = await Promise.all([one, two, joined]);
    assert.deepEqual(
      all.map((r) => r.status),
      [200, 200, 200],
    );
    assert.equal(github.calls.length, 2);
  });

  test('too many lookups at once is busy, and busy is not cached', async () => {
    reset();
    const app = await start();
    const gate = github.hold();
    const five = [1, 2, 3, 4, 5].map((i) =>
      garden(app, `n${i}`, `203.0.113.${i}`),
    );
    await until(() => gate.held.length === 5);
    const r = await garden(app, 'six', '203.0.113.6');
    assert.equal(r.status, 503);
    assert.deepEqual(r.json, { code: 'busy', retryAfter: 1 });
    gate.release();
    await Promise.all(five);
    github.reply = null;
    assert.equal((await garden(app, 'six', '203.0.113.6')).status, 200);
  });

  const limited = { errors: [{ type: 'RATE_LIMITED', message: 'slow down' }] };
  const reset90 = () => ({
    'x-ratelimit-remaining': '0',
    'x-ratelimit-reset': String(Date.parse('2026-01-01T00:01:30Z') / 1000),
  });
  for (const [title, status, body, headers, seconds] of [
    ['200 RATE_LIMITED', 200, limited, reset90(), 90],
    [
      '200 RATE_LIMIT',
      200,
      { errors: [{ type: 'RATE_LIMIT' }] },
      reset90(),
      90,
    ],
    [
      '200 with a secondary limit',
      200,
      { message: 'You have exceeded a secondary rate limit.' },
      {},
      60,
    ],
    ['403 with retry-after', 403, {}, { 'retry-after': '30' }, 30],
    ['403 with nothing left', 403, {}, reset90(), 90],
    ['429 with no time', 429, {}, {}, 60],
    ['403 that says rate limit', 403, { message: 'Rate limit hit' }, {}, 60],
  ]) {
    test(`GitHub stops with ${title}, then lookups start again`, async () => {
      reset();
      const app = await start();
      await garden(app, 'kept');
      github.reply = github.answer(status, body, headers);
      const r = await garden(app, 'new');
      assert.equal(r.status, 503);
      assert.deepEqual(r.json, { code: 'busy', retryAfter: seconds });
      assert.equal(r.headers['retry-after'], String(seconds));

      github.reply = null;
      app.clock.time += seconds * 1000 - 1;
      assert.equal((await garden(app, 'new')).json.retryAfter, 1);
      assert.equal((await garden(app, 'kept')).status, 200);
      assert.equal(github.calls.length, 2);
      app.clock.time += 1;
      assert.equal((await garden(app, 'new')).status, 200);
    });
  }

  for (const [title, reply] of [
    ['a 500', github.answer(500, {})],
    ['bad credentials', github.answer(403, { message: 'Bad credentials' })],
    ['a partial answer', github.answer(200, { errors: [{ type: 'OTHER' }] })],
    ['not JSON', (res) => res.end('<html>')],
    ['null', github.answer(200, null)],
    ['a broken user', github.answer(200, { data: { user: {} } })],
    ['a dropped connection', (res) => res.destroy()],
  ]) {
    test(`github_down for ${title}, and it is not cached`, async () => {
      reset();
      const app = await start();
      github.reply = reply;
      const r = await garden(app, 'octo');
      assert.equal(r.status, 502);
      assert.deepEqual(r.json, { code: 'github_down' });
      github.reply = null;
      assert.equal((await garden(app, 'octo')).status, 200);
    });
  }

  // Alone: a later good call could miss so short a time on a slow machine.
  test('github_down when GitHub gives no answer in time', async () => {
    reset();
    const app = await start({ githubTimeout: 100 });
    github.reply = () => {};
    const r = await garden(app, 'octo');
    assert.equal(r.status, 502);
    assert.deepEqual(r.json, { code: 'github_down' });
  });

  test('an unexpected error gives 500 and the server goes on', async () => {
    reset();
    let broken = true;
    const app = await start({
      now: () => {
        if (!broken) return 0;
        broken = false;
        throw Error('boom');
      },
    });
    const r = await garden(app, 'octo');
    assert.equal(r.status, 500);
    assert.equal(r.headers['cache-control'], 'no-store');
    assert.equal((await garden(app, 'octo')).status, 200);
  });

  test('logs hold time, status and code only', async () => {
    reset();
    const app = await start({ blocked: ['hiddenname'] });
    await garden(app, 'visiblename');
    await garden(app, 'hiddenname', '198.51.100.9');
    await app.get('/api/garden?u=a--b&x=querytext');
    github.reply = github.answer(500, { message: 'githubtext' });
    await garden(app, 'othername');
    await app.get('/pathtext');
    await app.get('/th?o=querytext');
    assert.equal(app.lines.length, 6);
    for (const line of app.lines) {
      assert.match(line, /^2026-01-01T00:00:00\.000Z \d{3}( [a-z_]+)?$/);
    }
  });
});

describe('site', () => {
  let app;
  before(async () => {
    app = await start({ noindex: true });
  });

  const common = (r) => {
    assert.equal(
      r.headers['content-security-policy'],
      "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' blob:; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'",
    );
    assert.equal(r.headers['x-content-type-options'], 'nosniff');
    assert.equal(r.headers['referrer-policy'], 'no-referrer');
    assert.equal(r.headers['strict-transport-security'], 'max-age=31536000');
    assert.equal(r.headers['x-robots-tag'], 'noindex');
  };

  test('pages, assets and other files', async () => {
    const page = 'no-cache, no-transform';
    const asset = 'public, max-age=31536000, immutable';
    for (const [path, text, cache] of [
      ['/', home, page],
      ['/?u=octo', home, page],
      ['/th/', '<h1>th</h1>', page],
      ['/privacy/', '<h1>privacy</h1>', page],
      ['/assets/app.js', 'console.log(1);', asset],
      ['/robots.txt', 'User-agent: *', page],
    ]) {
      const r = await app.get(path);
      assert.equal(r.status, 200, path);
      assert.equal(r.text, text, path);
      assert.equal(r.headers['cache-control'], cache, path);
      common(r);
    }
  });

  test('gzip for text when the client accepts it', async () => {
    const accept = (value) => ({ headers: { 'accept-encoding': value } });
    const zipped = await app.get('/', accept('br, gzip'));
    assert.equal(zipped.headers['content-encoding'], 'gzip');
    assert.equal(String(gunzipSync(zipped.body)), home);
    for (const value of ['br', 'gzip;q=0']) {
      const r = await app.get('/', accept(value));
      assert.equal(r.headers['content-encoding'], undefined, value);
      assert.equal(r.headers.vary, 'Accept-Encoding');
    }
    const font = await app.get('/assets/font.woff2', accept('gzip'));
    assert.equal(font.headers['content-encoding'], undefined);
  });

  test('HEAD has the headers and no body', async () => {
    for (const path of ['/', '/api/garden', '/nothing', '/health']) {
      const head = await app.get(path, { method: 'HEAD' });
      const full = await app.get(path);
      assert.equal(head.status, full.status, path);
      assert.equal(head.body.length, 0, path);
      assert.equal(head.headers['content-length'], String(full.body.length));
    }
  });

  test('a missing slash redirects to a page that exists', async () => {
    const r = await app.get('/th?u=a&o=b%26c');
    assert.equal(r.status, 301);
    assert.equal(r.headers.location, '/th/?u=a&o=b%26c');
    common(r);
  });

  test('other paths are 404 and never redirect', async () => {
    for (const path of [
      '/ja/',
      '/en/',
      '/index.html',
      '/404.html',
      '/assets',
      '/assets/',
      '/TH',
      '//',
      '//th',
      '//evil.com',
      '//evil.com/',
      '/\\evil.com',
      '/%',
      '/..%2f',
      '/..%2f..%2fetc/passwd',
      '/../server.mjs',
      '/assets/../index.html',
      '/%74h/',
    ]) {
      const r = await app.get(path);
      assert.equal(r.status, 404, path);
      assert.equal(r.headers.location, undefined, path);
      const file = path.startsWith('/assets/');
      assert.equal(r.text, file ? 'Not found' : '<h1>404</h1>', path);
      common(r);
    }
  });

  test('health, methods and https', async () => {
    const health = await app.get('/health');
    assert.equal(health.text, 'ok');
    const post = await app.get('/', { method: 'POST' });
    assert.equal(post.status, 405);
    assert.equal(post.headers.allow, 'GET, HEAD');
    common(post);
    const headers = { 'x-forwarded-proto': 'http', host: 'garden.example' };
    const plain = await app.get('//evil.com?u=a', { headers });
    assert.equal(plain.status, 301);
    assert.equal(
      plain.headers.location,
      'https://garden.example//evil.com?u=a',
    );
    common(plain);
    headers.host = 'evil.com/x@';
    assert.equal((await app.get('/', { headers })).status, 400);
    assert.equal((await app.get('http://evil.com/')).status, 400);
  });

  test('API errors carry the common headers', async () => {
    const r = await app.get('/api/garden');
    assert.equal(r.headers['cache-control'], 'no-store');
    common(r);
  });

  test('without a built site, pages are 404 and the API works', async () => {
    const bare = await start({ dist: join(dist, 'missing') });
    assert.equal((await bare.get('/')).status, 404);
    assert.equal((await bare.get('/health')).status, 200);
    assert.equal((await bare.get('/api/garden')).status, 400);
  });
});

test('the main file listens and SIGTERM ends it', async (t) => {
  const file = fileURLToPath(new URL('server.mjs', import.meta.url));
  const child = spawn(process.execPath, [file], {
    env: { GITHUB_TOKEN: 'secret-token', PORT: '0', STATIC_DIR: dist },
  });
  t.after(() => child.kill('SIGKILL'));
  const [line] = await once(child.stdout, 'data');
  const port = Number(/:(\d+)/.exec(line)[1]);
  assert.equal((await get(port, '/')).text, home);
  child.kill('SIGTERM');
  assert.deepEqual(await once(child, 'exit'), [0, null]);
});
