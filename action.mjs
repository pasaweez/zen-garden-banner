// Entry point of the GitHub Action.
import { gif, parseOptions } from './garden.js';
import { readProfile, validName } from './profile.mjs';
import { publish } from './publish.mjs';

async function main() {
  const input = k => (process.env[`INPUT_${k.toUpperCase()}`] ?? '').trim();
  const user = input('github_user_name'), branch = input('branch'), token = input('token'), repo = process.env.GITHUB_REPOSITORY;
  if (!validName(user)) throw Error(`"${user}" is not a GitHub username.`);
  if (!/^[\w-][\w.-]*(\/[\w-][\w.-]*)*$/.test(branch) || branch.includes('..')) throw Error(`"${branch}" is not a branch name we can use.`);
  const options = parseOptions(input('options')), profile = await readProfile(user, token);
  const files = { 'light.gif': await gif(profile, options, 'light'), 'dark.gif': await gif(profile, options, 'dark'),
    'light-still.gif': await gif(profile, options, 'light', null, 1), 'dark-still.gif': await gif(profile, options, 'dark', null, 1) };
  await publish({ repo, branch, token, files });
  console.log(`Drew ${profile.repos.length} stones for ${profile.label}. Saved on branch "${branch}" of ${repo}.`);
}

main().catch(e => { console.log(`::error::${e.message.replaceAll('%', '%25').replaceAll('\r', '%0D').replaceAll('\n', '%0A')}`); process.exitCode = 1; });
