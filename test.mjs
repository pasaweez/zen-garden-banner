import assert from 'node:assert';
import http from 'node:http';
import { readProfile, validName, toGarden } from './profile.mjs';
import { DEF, FH, FW, formatOptions, gif, parseOptions } from './garden.js';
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
