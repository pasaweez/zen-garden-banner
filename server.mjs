// Sends the built site and GET /api/garden?u=<name>. The GitHub token stays here.
// GITHUB_TOKEN=$(gh auth token) node server.mjs
import http from 'node:http';
import { readdirSync, readFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { createCache } from './cache.mjs';
import { createLimits, visitorKey } from './limits.mjs';
import { NotFound, readProfile, Stopped, validName } from './profile.mjs';

const HOUR = 3_600_000;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};
const TEXT = /^(text|application)\/|svg/;
const SECURITY = {
  'content-security-policy':
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
    "img-src 'self' blob:; connect-src 'self'; font-src 'self'; base-uri 'none'; " +
    "form-action 'self'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'strict-transport-security': 'max-age=31536000',
};

// Request paths are only ever looked up in this Map, never on the disk.
function readSite(dist) {
  const files = new Map();
  let entries;
  try {
    entries = readdirSync(dist, { recursive: true, withFileTypes: true });
  } catch (e) {
    if (e.code === 'ENOENT') return files;
    throw e;
  }
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const file = join(entry.parentPath, entry.name);
    let path = '/' + relative(dist, file).split(sep).join('/');
    const type = TYPES[extname(path)] ?? 'application/octet-stream';
    const body = readFileSync(file);
    const asset = path.startsWith('/assets/');
    if (entry.name === 'index.html') path = path.slice(0, -'index.html'.length);
    files.set(path, {
      body,
      gzip: TEXT.test(type) ? gzipSync(body) : null,
      type,
      cache: asset
        ? 'public, max-age=31536000, immutable'
        : 'no-cache, no-transform',
    });
  }
  return files;
}

const acceptsGzip = (header = '') =>
  header.split(',').some((part) => {
    const [name, q] = part.trim().split(';');
    return name === 'gzip' && Number(q?.split('=')[1] ?? 1) > 0;
  });

export function createApp({
  token,
  dist = fileURLToPath(new URL('apps/web/dist', import.meta.url)),
  now = Date.now,
  githubTimeout = 12_000,
  log = console.log,
  blocked = [],
  noindex = false,
} = {}) {
  const files = readSite(dist);
  const notFoundPage = files.get('/404.html');
  files.delete('/404.html');
  const blockedNames = new Set(blocked.map((n) => n.trim().toLowerCase()));
  const limits = createLimits();
  const cache = createCache({ size: 1000, ttl: HOUR });
  const running = new Map();
  let stoppedUntil = 0;

  const record = (status, code) =>
    log(`${new Date(now()).toISOString()} ${status}${code ? ` ${code}` : ''}`);

  const failure = (status, code, retryAfter) => ({
    status,
    body: { code, retryAfter },
  });

  async function fetchGarden(name, key) {
    try {
      const profile = await readProfile(name, token, {
        timeout: githubTimeout,
        now,
      });
      const answer = { status: 200, body: profile };
      cache.set(key, answer, now());
      return answer;
    } catch (e) {
      if (e instanceof NotFound) {
        const answer = failure(404, 'not_found');
        cache.set(key, answer, now());
        return answer;
      }
      if (e instanceof Stopped) {
        stoppedUntil = Math.max(stoppedUntil, now() + e.seconds * 1000);
        return failure(503, 'busy', e.seconds);
      }
      return failure(502, 'github_down');
    }
  }

  async function garden(query, visitor) {
    const name = new URLSearchParams(query).get('u') ?? '';
    const key = name.toLowerCase();
    const hit = cache.get(key, now());
    const tooMany = limits.request(visitor, now());
    // A flood of new visitors must not stop names that cost nothing.
    if (tooMany?.code === 'busy' && hit && !blockedNames.has(key)) return hit;
    if (tooMany) {
      const status = tooMany.code === 'busy' ? 503 : 429;
      return failure(status, tooMany.code, tooMany.retryAfter);
    }
    if (!validName(name)) return failure(400, 'bad_name');
    if (blockedNames.has(key)) return failure(404, 'not_found');
    if (hit) return hit;
    if (running.has(key)) return running.get(key);
    if (now() < stoppedUntil) {
      return failure(503, 'busy', Math.ceil((stoppedUntil - now()) / 1000));
    }
    const slot = limits.lookup(visitor, now());
    if (slot.code) {
      const status = slot.code === 'busy' ? 503 : 429;
      return failure(status, slot.code, slot.retryAfter);
    }
    const answer = fetchGarden(name, key).finally(() => {
      running.delete(key);
      slot.done();
    });
    running.set(key, answer);
    return answer;
  }

  function send(req, res, status, headers, body = '') {
    res.writeHead(status, {
      ...headers,
      'content-length': Buffer.byteLength(body),
    });
    res.end(req.method === 'HEAD' ? undefined : body);
  }

  function plain(req, res, status, text, headers) {
    const type = { 'content-type': 'text/plain; charset=utf-8' };
    send(req, res, status, { ...type, ...headers }, text);
    record(status);
  }

  async function handle(req, res) {
    for (const [name, value] of Object.entries(SECURITY)) {
      res.setHeader(name, value);
    }
    if (noindex) res.setHeader('x-robots-tag', 'noindex');
    // Set here so that a redirect, a 405 or a 500 from the API has it too.
    if (/^\/api\/garden(\?|$)/.test(req.url)) {
      res.setHeader('cache-control', 'no-store');
    }
    // The path is matched as sent: parsing it as a URL would read //x as a host.
    if (!req.url.startsWith('/')) return plain(req, res, 400, 'Bad request');
    if (req.headers['x-forwarded-proto'] === 'http') {
      const host = req.headers.host ?? '';
      if (!/^[a-z\d.-]+(:\d+)?$/i.test(host)) {
        return plain(req, res, 400, 'Bad request');
      }
      const location = `https://${host}${req.url}`;
      return plain(req, res, 301, '', { location });
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return plain(req, res, 405, 'GET and HEAD only', { allow: 'GET, HEAD' });
    }
    const [, path, query = ''] = req.url.match(/^([^?]*)(\?.*)?$/);
    if (path === '/health') return plain(req, res, 200, 'ok');

    if (path === '/api/garden') {
      const visitor = visitorKey(
        req.headers['cf-connecting-ip'],
        req.socket.remoteAddress,
      );
      const { status, body } = await garden(query, visitor);
      const headers = {
        'content-type': 'application/json; charset=utf-8',
      };
      if (body.retryAfter) headers['retry-after'] = body.retryAfter;
      send(req, res, status, headers, JSON.stringify(body));
      return record(status, body.code);
    }

    const sendFile = (status, file) => {
      const headers = {
        'content-type': file.type,
        'cache-control': file.cache,
      };
      let { body } = file;
      if (file.gzip) {
        headers.vary = 'Accept-Encoding';
        if (acceptsGzip(req.headers['accept-encoding'])) {
          headers['content-encoding'] = 'gzip';
          body = file.gzip;
        }
      }
      send(req, res, status, headers, body);
      record(status);
    };
    const file = files.get(path);
    if (file) return sendFile(200, file);
    // Only a page that exists, so this cannot send anyone to another site.
    if (files.has(`${path}/`)) {
      return plain(req, res, 301, '', { location: `${path}/${query}` });
    }
    if (notFoundPage && !/^\/(assets|api)\//.test(path)) {
      return sendFile(404, notFoundPage);
    }
    plain(req, res, 404, 'Not found');
  }

  const server = http.createServer(
    { connectionsCheckingInterval: 1000 },
    (req, res) => {
      handle(req, res).catch(() => {
        if (!res.headersSent) res.writeHead(500);
        res.end();
        try {
          record(500, 'error');
        } catch {
          // The log or the clock failed. The process must still go on.
        }
      });
    },
  );
  server.requestTimeout = 10_000;
  server.headersTimeout = 10_000;

  const sweep = setInterval(() => {
    limits.sweep(now());
    cache.sweep(now());
  }, 60_000).unref();
  server.on('close', () => clearInterval(sweep));
  return server;
}

if (import.meta.main) {
  const env = process.env;
  if (!env.GITHUB_TOKEN) {
    console.error('Set GITHUB_TOKEN first.');
    process.exit(1);
  }
  const server = createApp({
    token: env.GITHUB_TOKEN,
    dist: env.STATIC_DIR || undefined,
    blocked: (env.BLOCKED_NAMES ?? '').split(/[\s,]+/).filter(Boolean),
    noindex: env.NOINDEX === '1',
  });
  const host = env.HOST || '127.0.0.1';
  server.listen(Number(env.PORT ?? 4810), host, () =>
    console.log(`Listening on ${host}:${server.address().port}`),
  );
  process.on('SIGTERM', () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
