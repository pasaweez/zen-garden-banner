import assert from 'node:assert';
import { createHash } from 'node:crypto';
import http from 'node:http';
import { readProfile, validName, toGarden } from './profile.mjs';
import { DEF, FH, FW, formatOptions, garden, gif, parseOptions, view } from './garden.js';
import { publish } from './publish.mjs';
for (const n of ['a', 'DrZIn-dev', 'constructor', 'a'.repeat(39)]) assert(validName(n), n);
for (const n of ['', '-a', 'a-', 'a--b', 'a b', 'ก', '../x', 'a'.repeat(40)]) assert(!validName(n), n);
const now = Date.parse('2026-01-11T00:00:00Z'), day = '2026-01-01T00:00:00Z';
const repo = (name, stars, commits) => ({ name, stargazerCount: stars, createdAt: day, pushedAt: day, primaryLanguage: null, defaultBranchRef: commits ? { target: { history: { totalCount: commits } } } : null });
const user = nodes => ({ login: 'x', createdAt: day, contributionsCollection: { contributionCalendar: { weeks: [{ contributionDays: [{ contributionCount: 0 }, { contributionCount: 3 }] }] } }, repositories: { nodes } });
const g = toGarden(user([repo('few', 0, 1), repo('empty', 9, 0), repo('many', 0, 50), repo('star', 5, 2)]), now);
assert.deepEqual(g.repos.map(r => r.name), ['star', 'many', 'few']);
assert.equal(g.active, 1); assert.equal(g.repos[0].push, 10);
assert.deepEqual(toGarden(user([]), now).repos, []);
assert.equal(toGarden(user([...Array(20)].map((_, i) => repo('r' + i, i, 1))), now).repos.length, 15);

// options
assert.deepEqual(parseOptions(''), DEF);
const o = parseOptions('season=autumn&river=true&size=130&rings=5');
assert.deepEqual([o.season, o.river, o.size], ['autumn', true, 130]);
assert.deepEqual(parseOptions(formatOptions(o)), o);
for (const bad of ['nope=1', '__proto__=1', 'season=x', 'river=yes', 'size=9999', 'size=', 'px=2.5']) assert.throws(() => parseOptions(bad), undefined, bad);

// GIF: right size, and the same input gives the same file
const a = await gif(g, DEF, 'dark'), b = await gif(g, DEF, 'dark');
assert.equal(Buffer.from(a.slice(0, 6)).toString(), 'GIF89a');
assert.deepEqual([a[6] | a[7] << 8, a[8] | a[9] << 8], [FW, FH]);
assert.deepEqual(a, b);
await gif(toGarden(user([]), now), DEF, 'light');

// The profiles that use the Action keep their picture: these hashes come from the version before picture sizes.
const full = { label: 'full', age: 7, active: 210, repos: [...Array(15)].map((_, i) => ({ name: 'repo-' + i, stars: 15 - i, commits: 3 ** (i % 7) + i, born: 2000 - i * 120, push: i * 9, lang: ['Go', 'C', 'TypeScript', 'Python', 'Rust', 'Zig'][i % 6] })) };
const ALL = 'cone=true&river=true&lantern=true&steps=true&checker=true&frame=true';
for (const [text, hash] of Object.entries({ '': 'be009628c5f06b1e', [ALL]: '0e5ef90c46e246cd', 'rake=check&season=winter': '7ba26f8a192f824e', 'px=2': '57c16e8d86965551', 'px=4': '695e4a23b0e0d4dc' })) {
  const sum = createHash('sha256');
  for (const theme of ['light', 'dark']) for (const frames of [120, 1]) sum.update(await gif(full, parseOptions(text), theme, null, frames));
  assert.equal(sum.digest('hex').slice(0, 16), hash, text);
}

assert.equal(createHash('sha256').update(await gif(full, DEF, 'dark', null, 3, { w: 1200, h: 630 }, 2)).digest('hex').slice(0, 16), '2719deca0fa0afe4');

// other sizes: exact pixels, and the same garden in the middle
for (const size of [{ w: 1400, h: 350 }, { w: 1200, h: 630 }]) for (const px of [2, 3, 4]) {
  for (const scale of [1, 2, 3]) {
    const file = await gif(full, { ...DEF, px }, 'light', null, 2, size, scale);
    assert.deepEqual([file[6] | file[7] << 8, file[8] | file[9] << 8], [size.w * scale, size.h * scale]);
  }
  for (const text of ['leaves=0', 'leaves=0&rake=check', 'leaves=0&river=true&lantern=true&cone=true&steps=true&checker=true']) {
    const o = { ...parseOptions(text), px }, small = garden(full, o), big = garden(full, o, size), { ox, oy } = view(o, size), p = small.frame(0, true), q = big.frame(0, true);
    // Shadows from outside reach a few pixels in at the top and the left.
    const edge = Math.ceil(36 / px);
    let wrong = 0;
    for (let y = edge; y < small.H; y++) for (let x = edge; x < small.W; x++) wrong += q[(y + oy) * big.W + x + ox] !== p[y * small.W + x];
    assert.equal(wrong, 0, `${size.w} px=${px} ${text}`);
  }
}

// a partial answer from GitHub is an error, not a wrong garden
const gql = http.createServer((q, s) => s.end(JSON.stringify({ data: { user: user([]) }, errors: [{ type: 'RESOURCE_LIMITS_EXCEEDED' }] }))).listen(0);
process.env.GITHUB_GRAPHQL_URL = `http://localhost:${gql.address().port}`;
await assert.rejects(readProfile('x', 't'), /RESOURCE_LIMITS/);
gql.close();

// publish: only replaces a branch that this action made
const calls = []; let old = null;
const api = http.createServer(async (q, s) => {
  let body = ''; for await (const c of q) body += c;
  const p = q.url.replace('/repos/me/me', ''); if (q.method !== 'GET') calls.push([q.method, p, JSON.parse(body)]);
  const out = q.method === 'POST' ? { sha: 'new' } : q.method === 'PATCH' ? {} : p === '' ? { default_branch: 'main' } : p.startsWith('/git/ref/') ? old && { object: { sha: 'old' } } : old;
  s.writeHead(out ? 200 : 404).end(JSON.stringify(out ?? {}));
}).listen(0);
const go = branch => publish({ repo: 'me/me', branch, token: 't', files: { 'light.gif': a, 'dark.gif': b }, api: `http://localhost:${api.address().port}` });
await assert.rejects(go('main'), /default branch/);
old = { parents: [{}], message: 'Draw the zen garden' }; await assert.rejects(go('zen-garden'), /not made by/);
old = { parents: [], message: 'My thesis' }; await assert.rejects(go('zen-garden'), /not made by/);
assert.equal(calls.length, 0);
old = null; await go('zen-garden'); assert.equal(calls.at(-1)[2].ref, 'refs/heads/zen-garden');
old = { parents: [], message: 'Draw the zen garden' }; await go('zen-garden'); assert.deepEqual(calls.at(-1), ['PATCH', '/git/refs/heads/zen-garden', { sha: 'new', force: true }]);
api.close();
console.log('ok');
