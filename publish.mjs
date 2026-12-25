// Saves files on their own branch of a GitHub repository.
const MESSAGE = 'Draw the zen garden';

// Replaces `branch` with one commit that holds only our two files.
export async function publish({ repo, branch, token, files, api = process.env.GITHUB_API_URL || 'https://api.github.com' }) {
  const call = async (method, path, body, ok404) => {
    const r = await fetch(`${api}/repos/${repo}${path}`, { method, signal: AbortSignal.timeout(30000), body: body && JSON.stringify(body),
      headers: { authorization: `bearer ${token}`, accept: 'application/vnd.github+json', 'user-agent': 'zen-garden-banner' } });
    if (r.status === 404 && ok404) return null;
    if (!r.ok) throw Error(`${method} ${path} answered ${r.status}: ${(await r.text()).slice(0, 300)}${r.status === 403 ? '\nDoes the workflow have "permissions: contents: write"?' : ''}`);
    return r.json();
  };
  if ((await call('GET', '')).default_branch === branch) throw Error(`"${branch}" is the default branch. Pick another branch.`);
  const ref = await call('GET', `/git/ref/heads/${branch}`, null, true);
  if (ref) {
    // Only replace a branch that we made: one commit, no parents, our message.
    const old = await call('GET', `/git/commits/${ref.object.sha}`);
    if (old.parents.length || old.message !== MESSAGE) throw Error(`Branch "${branch}" was not made by this action. Pick another branch.`);
  }
  const tree = [];
  for (const [path, data] of Object.entries(files)) {
    const blob = await call('POST', '/git/blobs', { content: Buffer.from(data).toString('base64'), encoding: 'base64' });
    tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha });
  }
  const commit = await call('POST', '/git/commits', { message: MESSAGE, parents: [], tree: (await call('POST', '/git/trees', { tree })).sha });
  if (ref) await call('PATCH', `/git/refs/heads/${branch}`, { sha: commit.sha, force: true });
  else await call('POST', '/git/refs', { ref: `refs/heads/${branch}`, sha: commit.sha });
}
