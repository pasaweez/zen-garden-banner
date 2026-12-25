import http from 'node:http';
import { execSync } from 'node:child_process';
const agent = new http.Agent({ keepAlive: true, maxSockets: 200 });
const get = (path, ip, h = {}) =>
  new Promise((ok) => {
    const t = performance.now();
    http
      .get(
        { port: 4198, path, agent, headers: { 'cf-connecting-ip': ip, ...h } },
        (r) => {
          r.resume();
          r.on('end', () => ok([r.statusCode, performance.now() - t]));
        },
      )
      .on('error', (e) => ok([e.code, 0]));
  });
const ip = (i) => `10.${(i >> 16) & 255}.${(i >> 8) & 255}.${i & 255}`;
const C = 'zen-load';
const mem = () =>
  execSync(
    `docker exec ${C} sh -c 'cat /sys/fs/cgroup/memory.current /sys/fs/cgroup/memory.peak; grep oom_kill /sys/fs/cgroup/memory.events'`,
  )
    .toString()
    .trim()
    .split('\n')
    .map((x, i) => (i < 2 ? (x / 1048576).toFixed(1) + 'MiB' : x))
    .join(' ');
const run = async (name, n, par, f) => {
  const s = {},
    ms = [];
  let i = 0;
  const t = performance.now();
  await Promise.all(
    Array.from({ length: par }, async () => {
      while (i < n) {
        const k = i++;
        const [c, m] = await f(k);
        s[c] = (s[c] ?? 0) + 1;
        ms.push(m);
      }
    }),
  );
  ms.sort((a, b) => a - b);
  console.log(
    name,
    JSON.stringify(s),
    `${Math.round((n / (performance.now() - t)) * 1000)} req/s p95 ${ms[Math.floor(ms.length * 0.95)].toFixed(0)}ms | now+peak`,
    mem(),
  );
};
console.log('start', mem());
await run('fill cache: 1100 new names, 5 at a time', 1100, 5, (k) =>
  get('/api/garden?u=user' + k, ip(k)),
);
await run('9000 more visitors, cached name', 9000, 100, (k) =>
  get('/api/garden?u=user1099', ip(5000 + k)),
);
await run('pages, 200 at once, 20000 loads', 20000, 200, (k) =>
  get(
    ['/', '/th/', '/ja/', '/privacy/'][k % 4],
    ip(k),
    k % 2 ? { 'accept-encoding': 'gzip' } : {},
  ),
);
await run('flood: 20000 visitors over the table limit', 20000, 200, (k) =>
  get('/api/garden?u=user1099', ip(100000 + k)),
);
await run('new names at 100 at once', 2000, 100, (k) =>
  get('/api/garden?u=late' + k, ip(1200 + k)),
);
agent.destroy();
await new Promise((r) => setTimeout(r, 5000));
console.log('5 s later', mem());
