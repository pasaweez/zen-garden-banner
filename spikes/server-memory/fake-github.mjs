// Worst case GitHub answer: 100 repos with 100-char names. Slow on purpose: 150 ms.
import http from 'node:http';
const d = (n) => new Date(Date.now() - n * 864e5).toISOString();
const nodes = (i) =>
  Array.from({ length: 100 }, (_, k) => ({
    name: (i + '-' + k + '-').padEnd(100, 'x'),
    stargazerCount: k,
    createdAt: d(900),
    pushedAt: d(k),
    primaryLanguage: { name: 'TypeScript' },
    defaultBranchRef: { target: { history: { totalCount: k * 9 + 1 } } },
  }));
http
  .createServer(async (q, r) => {
    let b = '';
    for await (const c of q) b += c;
    const u = JSON.parse(b).variables.u;
    setTimeout(() => {
      r.setHeader('content-type', 'application/json');
      r.end(
        JSON.stringify({
          data: {
            user: {
              login: u,
              createdAt: d(2000),
              contributionsCollection: {
                contributionCalendar: {
                  weeks: [
                    {
                      contributionDays: Array.from({ length: 365 }, (_, i) => ({
                        contributionCount: i % 2,
                      })),
                    },
                  ],
                },
              },
              repositories: { nodes: nodes(u) },
            },
          },
        }),
      );
    }, 150);
  })
  .listen(4199, '0.0.0.0');
