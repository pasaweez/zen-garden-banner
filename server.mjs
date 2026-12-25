// Local web page and /api/garden?u=<username>. The GitHub token stays here.
// GITHUB_TOKEN=$(gh auth token) node server.mjs
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { NotFound, readProfile, validName } from './profile.mjs';

const ask = async u => {
  try { return [200, await readProfile(u, process.env.GITHUB_TOKEN)]; }
  catch (e) { if (e instanceof NotFound) return [404, { error: e.message }]; console.error(e.message); return [502, { error: 'GitHub did not answer. Try again.' }]; }
};

// ponytail: memory cache, one process. Add a rate limit per visitor before this goes public.
const HOUR = 36e5, cache = new Map();
function lookup(name) {
  const key = name.toLowerCase(), hit = cache.get(key);
  if (hit && Date.now() - hit.at < HOUR) return hit.answer;
  const answer = ask(name);
  cache.delete(key); cache.set(key, { at: Date.now(), answer });
  if (cache.size > 1000) cache.delete(cache.keys().next().value);
  answer.then(([s]) => { if (s >= 500) cache.delete(key); });
  return answer;
}

const server = http.createServer(async (req, res) => {
  if (!URL.canParse(req.url, 'http://x')) return res.writeHead(400).end();
  const url = new URL(req.url, 'http://x'), send = (s, type, body) => res.writeHead(s, { 'content-type': type, 'x-content-type-options': 'nosniff' }).end(body);
  if (req.method !== 'GET') return send(405, 'text/plain', 'GET only');
  if (url.pathname === '/') return send(200, 'text/html; charset=utf-8', readFileSync(new URL('index.html', import.meta.url)));
  if (url.pathname === '/garden.js') return send(200, 'text/javascript; charset=utf-8', readFileSync(new URL('garden.js', import.meta.url)));
  if (url.pathname !== '/api/garden') return send(404, 'text/plain', 'Not found');
  const u = url.searchParams.get('u') ?? '';
  const [status, body] = validName(u) ? await lookup(u) : [400, { error: 'A username has only letters, numbers and single hyphens, up to 39.' }];
  send(status, 'application/json; charset=utf-8', JSON.stringify(body));
});

if (!process.env.GITHUB_TOKEN) { console.error('Set GITHUB_TOKEN first.'); process.exit(1); }
const port = +(process.env.PORT ?? 4810);
server.listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
