// Reads the public numbers of one GitHub user.
const QUERY = `query($u:String!){user(login:$u){login createdAt
 contributionsCollection{contributionCalendar{weeks{contributionDays{contributionCount}}}}
 repositories(ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,first:50,orderBy:{field:STARGAZERS,direction:DESC}){
  nodes{name stargazerCount createdAt pushedAt primaryLanguage{name} defaultBranchRef{target{... on Commit{history{totalCount}}}}}}}}`;

export const validName = u => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(u);

export function toGarden(user, now = Date.now()) {
  const days = iso => Math.round((now - Date.parse(iso)) / 8.64e6) / 10;
  const repos = user.repositories.nodes
    .map(n => ({ name: n.name, stars: n.stargazerCount, commits: n.defaultBranchRef?.target?.history?.totalCount ?? 0, born: days(n.createdAt), push: days(n.pushedAt ?? n.createdAt), lang: n.primaryLanguage?.name ?? 'no language' }))
    .filter(r => r.commits > 0).sort((a, b) => b.stars - a.stars || b.commits - a.commits).slice(0, 15);
  const active = user.contributionsCollection.contributionCalendar.weeks.flatMap(w => w.contributionDays).filter(d => d.contributionCount > 0).length;
  return { label: user.login, age: days(user.createdAt) / 365, active, repos };
}

export class NotFound extends Error {}

export async function readProfile(u, token) {
  const r = await fetch(process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql', { method: 'POST', signal: AbortSignal.timeout(20000),
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'zen-garden-banner' }, body: JSON.stringify({ query: QUERY, variables: { u } }) });
  const j = await r.json().catch(() => ({}));
  if (j.errors?.some(e => e.type === 'NOT_FOUND')) throw new NotFound(`No GitHub user named "${u}". Organizations do not work yet.`);
  if (j.data?.user && !j.errors?.length) return toGarden(j.data.user); // with errors the answer may be partial
  throw Error(`GitHub answered ${r.status}: ${JSON.stringify(j.errors ?? j.message ?? '')}`);
}
