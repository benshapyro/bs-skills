#!/usr/bin/env node
// node verify-task.mjs start|check <repo> <state.json>
// node verify-task.mjs delivery <repo> <state.json> <approved-paths.json> <series.patch>
// Enumerates work. Run the actual project tests separately in an isolated environment.
import { checkGitReads } from './git-read-guard.mjs';
import { execFileSync, spawnSync } from 'node:child_process';
import { lstatSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';

function requireCheck(condition, message) {
  if (!condition) throw Error(message);
}
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
Object.assign(env, {
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_OPTIONAL_LOCKS: '0',
  GIT_NO_LAZY_FETCH: '1', GIT_TERMINAL_PROMPT: '0', GIT_ALLOW_PROTOCOL: '',
});
// Personal settings stay off, except the one path that says which files the person ignores.
// Without it their ignored files look like task changes. Reading a config value runs nothing.
let ignores = [];
function useOwnIgnoreFile(repo) {
  const own = { ...env };
  for (const k of ['GIT_CONFIG_GLOBAL', 'GIT_CONFIG_NOSYSTEM']) {
    if (process.env[k] === undefined) delete own[k]; else own[k] = process.env[k];
  }
  const found = spawnSync('git', ['-C', repo, 'config', '--type=path', '--get', 'core.excludesFile'], { env: own, encoding: 'utf8' });
  const path = found.status === 0 ? found.stdout.trimEnd() : '';
  if (path) ignores = ['-c', 'core.excludesFile=' + path];
}
function git(cwd, args, input, extra = {}) {
  try {
    return execFileSync('git', ['-c', 'core.fsmonitor=false', '-c', 'core.hooksPath=/dev/null', ...ignores, ...args],
      { cwd, input, env: { ...env, ...extra }, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024,
        stdio: ['pipe', 'pipe', 'pipe'] }).trimEnd();
  } catch {
    throw Error('Could not complete git ' + args[0] + '.');
  }
}

const list = text => text.split('\0').filter(Boolean);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Record index object IDs and local metadata, never the contents of private untracked files.
function localState(repo, run) {
  const status = list(run('status', '--porcelain=v1', '-z', '--no-renames', '-uall', '--ignore-submodules=none'));
  if (!status.length) return new Map();
  const index = new Map(list(run('ls-files', '-s', '-z')).map(entry => {
    const tab = entry.indexOf('\t');
    return [entry.slice(tab + 1), entry.slice(0, tab)];
  }));
  return new Map(status.map(entry => {
    const path = entry.slice(3);
    const st = lstatSync(join(repo, path), { bigint: true, throwIfNoEntry: false });
    requireCheck(!st?.isDirectory(), 'Nested repositories require a separate check.');
    return [path, [entry.slice(0, 2), index.get(path) ?? null, st ? [st.ino, st.mode, st.size, st.ctimeNs].map(String) : null]];
  }));
}

function replay(run, base, head, patch, approved) {
  const dir = mkdtempSync(join(tmpdir(), 'agent-ready-'));
  try {
    // An isolated Git index and object store. No checkout, repository scripts or live refs.
    const objects = run('rev-parse', '--path-format=absolute', '--git-path', 'objects');
    git(dir, ['init', '-q', '--template=', '--object-format=' + run('rev-parse', '--show-object-format')]);
    const scratch = (...args) => git(dir, args, undefined, { GIT_ALTERNATE_OBJECT_DIRECTORIES: objects });
    scratch('read-tree', base);
    const series = run('rev-list', '--reverse', base + '..' + head).split('\n');
    const count = Number(scratch('mailsplit', '--keep-cr', '-o' + dir, resolve(patch)));
    requireCheck(count > 0 && count === series.length, 'Expected one patch per task commit.');
    const patches = [];
    for (const [i, commit] of series.entries()) {
      const email = readFileSync(join(dir, String(i + 1).padStart(4, '0')));
      const part = join(dir, 'patch-' + i);
      git(dir, ['mailinfo', join(dir, 'message'), part], email);
      scratch('apply', '--cached', '--binary', part);
      requireCheck(scratch('write-tree') === run('rev-parse', commit + '^{tree}'), 'Patch did not reproduce the expected commit.');
      const paths = list(scratch('diff', '--cached', '--name-only', '--no-renames', '-z', base));
      requireCheck(paths.every(p => approved.includes(p)), 'Unapproved path in an intermediate patch.');
      patches.push(part);
    }
    for (const part of patches.reverse()) scratch('apply', '--cached', '--reverse', '--binary', part);
    requireCheck(scratch('write-tree') === run('rev-parse', base + '^{tree}'), 'Rollback did not restore the starting tree.');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function main() {
  const [mode, folder, state, manifest, patch] = process.argv.slice(2);
  requireCheck(state && ['start', 'check', 'delivery'].includes(mode), 'Expected start, check or delivery, repo and external state path.');
  const repo = realpathSync(folder);
  useOwnIgnoreFile(repo);
  const run = (...args) => git(repo, args);
  requireCheck(repo === realpathSync(run('rev-parse', '--show-toplevel')), 'Use the repository root.');
  requireCheck(!(realpathSync(dirname(state)) + sep).startsWith(repo + sep), 'State must be outside the project.');
  checkGitReads(run);
  requireCheck(!run('ls-files', '-u'), 'Resolve Git conflicts before checking.');
  const head = run('rev-parse', '--verify', 'HEAD');
  const local = localState(repo, run);
  if (mode === 'start') {
    writeFileSync(state, JSON.stringify({ repo, base: head, prior: [...local] }), { flag: 'wx', mode: 0o600 });
    return { snapshot: 'saved', base: head, preExisting: local.size };
  }
  const saved = JSON.parse(readFileSync(state, 'utf8'));
  const { base } = saved;
  requireCheck(saved.repo === repo && /^[a-f0-9]{40,64}$/.test(base) && Array.isArray(saved.prior), 'Invalid task baseline.');
  run('merge-base', '--is-ancestor', base, head);
  const committed = list(run('diff', '--name-only', '--no-renames', '-z', base, head));
  for (const [name, prior] of saved.prior) {
    requireCheck(!committed.includes(name) && same(prior, local.get(name)), 'Pre-existing work overlaps this task. Isolate it before proceeding.');
    local.delete(name);
  }
  const paths = [...new Set([...committed, ...local.keys()])].sort();
  requireCheck(paths.length, 'No task changes detected.');
  if (mode === 'check') return { inventory: 'passed', base, head, paths, uncommitted: [...local.keys()], projectTests: 'not run' };

  requireCheck(!local.size, 'Uncommitted task changes would be missing from the patch.');
  const approved = JSON.parse(readFileSync(manifest, 'utf8'));
  requireCheck(Array.isArray(approved) && same(paths, approved.sort()), 'Changed paths differ from approved list.');
  replay(run, base, head, patch, approved);
  return { delivery: 'passed', rollback: 'passed', base, head, paths };
}

try {
  console.log(JSON.stringify(main()));
} catch (error) {
  console.error(JSON.stringify({ status: 'failed', reason: error instanceof SyntaxError ? 'Invalid JSON input.' : error.message }));
  process.exitCode = 1;
}
