// git status and working-tree diffs may start filter programs even with hooks off.
// Read only configuration names. Include conditional and worktree configuration.
export function checkGitReads(run) {
  const names = run('config', '--includes', '--list', '--name-only', '-z').split('\0');
  if (names.some(key => /^filter\..*\.(clean|process)$/is.test(key))) {
    throw Error('Git filter configured. Verify in an isolated copy without executable filters.');
  }
  const entries = run('ls-files', '-s', '-z').split('\0').filter(Boolean);
  // Git may run a separate status in a submodule using its own unchecked configuration.
  if (entries.some(entry => entry.startsWith('160000 '))) {
    throw Error('Submodules require separate verification in isolation.');
  }
  return entries;
}
