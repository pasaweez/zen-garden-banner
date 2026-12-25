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

// GitHub asks us to make no calls for this many seconds.
export class Stopped extends Error {
  constructor(message, seconds) {
    super(message);
    this.seconds = seconds;
  }
}

function stopSeconds(r, j, now) {
  const retryAfter = r.headers.get('retry-after');
  const empty = r.headers.get('x-ratelimit-remaining') === '0';
  // GitHub names its limit in more than one way, also with status 200.
  const limited = /rate limit/i.test(j.message)
    || j.errors?.some(e => /^RATE_LIMIT(ED)?$/.test(e.type) || /rate limit/i.test(e.message));
  // A 403 is also how GitHub refuses a bad token, so it needs a sign of a limit.
  const stop = r.status === 429
    || (r.status === 200 && limited)
    || (r.status === 403 && (retryAfter !== null || empty || limited));
  if (!stop) return 0;
  if (Number(retryAfter) > 0) return Math.ceil(Number(retryAfter));
  const reset = Math.ceil(Number(r.headers.get('x-ratelimit-reset')) - now / 1000);
  return empty && reset > 0 ? reset : 60;
}

export async function readProfile(u, token, { timeout = 20000, now = Date.now } = {}) {
  const r = await fetch(process.env.GITHUB_GRAPHQL_URL || 'https://api.github.com/graphql', { method: 'POST', signal: AbortSignal.timeout(timeout),
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'zen-garden-banner' }, body: JSON.stringify({ query: QUERY, variables: { u } }) });
  const j = (await r.json().catch(() => null)) ?? {};
  if (j.errors?.some(e => e.type === 'NOT_FOUND')) throw new NotFound(`No GitHub user named "${u}". Organizations do not work yet.`);
  if (j.data?.user && !j.errors?.length) return toGarden(j.data.user); // with errors the answer may be partial
  const message = `GitHub answered ${r.status}: ${JSON.stringify(j.errors ?? j.message ?? '')}`;
  const seconds = stopSeconds(r, j, now());
  if (seconds) throw new Stopped(message, seconds);
  throw Error(message);
}
