// Answers like GitHub's GraphQL API, with one invented profile for every name.
import http from 'node:http';

const daysAgo = (days) =>
  new Date(Date.now() - days * 86_400_000).toISOString();
const repo = (name, stargazerCount, totalCount, born, pushed, language) => ({
  name,
  stargazerCount,
  createdAt: daysAgo(born),
  pushedAt: daysAgo(pushed),
  primaryLanguage: { name: language },
  defaultBranchRef: { target: { history: { totalCount } } },
});
const nodes = [
  repo('stone-path-'.repeat(9) + 'end', 12, 420, 1500, 3, 'TypeScript'),
  repo('moss', 4, 90, 700, 40, 'TypeScript'),
  repo('lantern', 1, 1300, 2400, 200, 'Go'),
  repo('rake', 0, 25, 90, 1, 'Python'),
];
const contributionDays = Array.from({ length: 365 }, (_, day) => ({
  contributionCount: day % 3 ? 0 : 2,
}));

http
  .createServer(async (request, response) => {
    let body = '';
    for await (const chunk of request) body += chunk;
    const user = {
      login: body ? JSON.parse(body).variables.u : '',
      createdAt: daysAgo(6 * 365),
      contributionsCollection: {
        contributionCalendar: { weeks: [{ contributionDays }] },
      },
      repositories: { nodes },
    };
    response.setHeader('content-type', 'application/json');
    response.end(JSON.stringify({ data: { user } }));
  })
  .listen(4174, '127.0.0.1');
