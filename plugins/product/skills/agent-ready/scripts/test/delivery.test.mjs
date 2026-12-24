import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const scripts = dirname(dirname(fileURLToPath(import.meta.url)));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
Object.assign(env, { GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1' });

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'delivery-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const repo = join(dir, 'repo');
  mkdirSync(repo);
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', env });
  const write = (name, text) => {
    const path = join(repo, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  };
  const run = (name, ...args) => spawnSync(process.execPath, [join(scripts, name + '.mjs'), ...args], { encoding: 'utf8', env });
  const state = join(dir, 'state.json');
  const task = (mode, ...args) => run('verify-task', mode, repo, state, ...args);
  const plan = join(dir, 'plan.json');
  const file = '.claude/rules/pay.md';
  const split = (root = 'CLAUDE.md', base = 'HEAD') => run('check-split', repo, base, root, '--plan', plan);
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'test@example.invalid');
  git('config', 'user.name', 'Test');
  for (const f of ['CLAUDE.md', 'AGENTS.md']) write(f, 'Project\nPay rule\n');
  for (const f of ['server/pay.js', 'blog/post.js', 'unrelated']) write(f, 'original');
  git('add', '.');
  git('commit', '-qm', 'base');
  writeFileSync(plan, JSON.stringify([{ file, lines: [2], paths: ['server/**'] }]));
  return { dir, repo, file, git, write, split, task, plan, state };
}

test('new rules must actually be staged and unstaged content cannot hide missing lines', t => {
  const { git, write, file, split } = fixture(t);
  write('CLAUDE.md', 'Project\n');
  git('add', 'CLAUDE.md');
  write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
  assert.equal(split().status, 1);
  git('add', file);
  assert.equal(split().status, 0);
  write(file, 'Pay rule\n');
  assert.equal(split().status, 1);
});

test('another real path does not establish the intended scope', t => {
  const { git, write, file, split } = fixture(t);
  write('CLAUDE.md', 'Project\n');
  write(file, '---\npaths: ["blog/**"]\n---\nPay rule\n');
  git('add', '.');
  assert.equal(split().status, 1);
});

test('Claude rules cannot replace Codex instructions', t => {
  const { git, write, file, split } = fixture(t);
  write('AGENTS.md', 'Project\n');
  write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
  git('add', '.');
  assert.equal(split('AGENTS.md').status, 1);
});

test('task scan includes committed, staged, unstaged and new paths, isolates earlier work', t => {
  const { git, write, task } = fixture(t);
  write('unrelated', 'earlier local edit');
  write('prior', 'prior untracked file');
  assert.equal(task('start').status, 0);
  assert.notEqual(task('check').status, 0);
  write('CLAUDE.md', 'changed');
  git('commit', '-qm', 'test', '--', 'CLAUDE.md');
  write('server/pay.js', 'staged');
  git('add', 'server/pay.js');
  write('blog/post.js', 'unstaged');
  write('new file', 'new');
  const scan = task('check');
  assert.equal(scan.status, 0, scan.stderr);
  assert.deepEqual(JSON.parse(scan.stdout).paths, ['CLAUDE.md', 'blog/post.js', 'new file', 'server/pay.js']);
  write('unrelated', 'touched');
  assert.notEqual(task('check').status, 0);
});

test('complete series applies and rolls back while unrelated changes stay intact', t => {
  const { dir, repo, git, write, task, plan } = fixture(t);
  write('unrelated', 'local work');
  assert.equal(task('start').status, 0);
  write('first', 'first');
  git('add', 'first');
  git('commit', '-qm', 'one');
  write('second', Buffer.from([0, 1, 2]));
  git('add', 'second');
  git('commit', '-qm', 'two');
  const patch = join(dir, 'series.patch');
  const deliver = () => task('delivery', plan, patch);
  writeFileSync(plan, '["first","second"]');
  writeFileSync(patch, git('format-patch', '--stdout', 'HEAD~2..HEAD~1'));
  assert.notEqual(deliver().status, 0);
  writeFileSync(patch, git('format-patch', '--stdout', 'HEAD~2'));
  const good = deliver();
  assert.equal(good.status, 0, good.stderr);
  assert.equal(JSON.parse(good.stdout).rollback, 'passed');
  assert.equal(readFileSync(join(repo, 'unrelated'), 'utf8'), 'local work');
  writeFileSync(plan, '["first"]');
  assert.notEqual(deliver().status, 0);
  writeFileSync(plan, '["first","second"]');
  write('third', 'forgotten');
  assert.notEqual(deliver().status, 0);
});

test('ignored targets, ambiguous rule metadata and duplicate source lines fail closed', t => {
  const { git, write, file, split, plan } = fixture(t);
  write('CLAUDE.md', 'Project\n');
  write('.gitignore', '.claude/rules/\n');
  write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
  git('add', '.');
  assert.equal(split().status, 1);
  write(file, '---\npaths: ["server/**"]\npaths: ["blog/**"]\n---\nPay rule\n');
  git('add', '-f', file);
  assert.equal(split().status, 1);
  write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
  git('add', '-f', file);
  writeFileSync(plan, JSON.stringify([{ file, paths: ['server/**'], lines: [2, 2] }]));
  assert.equal(split().status, 1);
});

test('same-length series with altered content fails even if paths are approved', t => {
  const { dir, git, write, task, plan } = fixture(t);
  assert.equal(task('start').status, 0);
  assert.notEqual(task('start').status, 0);
  write('first', 'expected\n');
  git('add', 'first');
  git('commit', '-qm', 'one');
  const patch = join(dir, 'series.patch');
  writeFileSync(plan, '["first"]');
  writeFileSync(patch, git('format-patch', '--stdout', 'HEAD~1').replace('+expected', '+tampered'));
  const result = task('delivery', plan, patch);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /did not reproduce/);
});

test('approved instruction move survives a full commit, patch replay and reversal', t => {
  const { dir, git, write, file, split, task, plan } = fixture(t);
  const snapshot = JSON.parse(task('start').stdout);
  write('CLAUDE.md', 'Project\n');
  write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
  git('add', '.');
  git('commit', '-qm', 'scope pay rule');
  assert.equal(split('CLAUDE.md', snapshot.base).status, 0);
  const patch = join(dir, 'series.patch');
  writeFileSync(patch, git('format-patch', '--stdout', snapshot.base));
  writeFileSync(plan, JSON.stringify(['CLAUDE.md', file]));
  const result = task('delivery', plan, patch);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).rollback, 'passed');
  assert.equal(git('status', '--porcelain'), '');
});

test('relative imports cannot be relocated by a word-for-word split', t => {
  const { git, write, file, split } = fixture(t);
  write('CLAUDE.md', 'Project\n@AGENTS.md\n');
  git('commit', '-qm', 'import shared rules', '--', 'CLAUDE.md');
  write('CLAUDE.md', 'Project\n');
  write(file, '---\npaths: ["server/**"]\n---\n@AGENTS.md\n');
  git('add', '.');
  const result = split();
  assert.equal(result.status, 1);
  assert.match(result.stderr, /import/i);
});

for (const type of ['clean', 'process']) {
  test('task and split checks stop before an included Git ' + type + ' filter runs', t => {
    const { dir, git, write, file, split, task } = fixture(t);
    write('CLAUDE.md', 'Project\n');
    write(file, '---\npaths: ["server/**"]\n---\nPay rule\n');
    git('add', '.');
    write('server/pay.js', 'modified');
    write('.gitattributes', 'server/pay.js filter=fixture\n');
    const config = join(dir, 'local.gitconfig');
    const marker = join(dir, 'filter-ran');
    // Use a harmless filter confined to the fixture. A process filter must never be started.
    const command = "echo probe > ../filter-ran" + (type === 'clean' ? ' && cat' : ' && exit 1');
    git('config', '--file', config, 'filter.fixture.' + type, command);
    git('config', 'include.path', config);
    const results = [task('start'), split()];
    assert.throws(() => readFileSync(marker), { code: 'ENOENT' });
    for (const result of results) {
      assert.equal(result.status, 1);
      assert.match(result.stderr, /filter/i);
      assert.doesNotMatch(result.stderr, /filter-ran/);
    }
  });
}

test('nested Git indexes need separate verification', t => {
  const { git, split, task } = fixture(t);
  const id = git('rev-parse', 'HEAD').trim();
  git('update-index', '--add', '--cacheinfo', '160000,' + id + ',nested');
  for (const result of [task('start'), split()]) {
    assert.equal(result.status, 1);
    assert.match(result.stderr, /submodule/i);
  }
});

test('Windows line endings survive replay and rollback', t => {
  const { dir, git, write, task, plan } = fixture(t);
  write('run.bat', 'one\r\ntwo\r\n');
  git('add', 'run.bat');
  git('commit', '-qm', 'windows file');
  assert.equal(task('start').status, 0);
  write('run.bat', 'one\r\ntwo\r\nthree\r\n');
  write('new.ps1', 'new\r\n');
  git('add', '.');
  git('commit', '-qm', 'edit');
  const patch = join(dir, 'series.patch');
  writeFileSync(patch, git('format-patch', '--stdout', '--binary', 'HEAD~1'));
  writeFileSync(plan, '["new.ps1","run.bat"]');
  const good = task('delivery', plan, patch);
  assert.equal(good.status, 0, good.stderr);
});

test('files the person ignores in their own Git settings are not task changes', t => {
  const { dir, repo, write, state } = fixture(t);
  writeFileSync(join(dir, 'ignore'), 'scratch-notes/\n');
  writeFileSync(join(dir, 'config'), '[core]\n\texcludesFile = ' + join(dir, 'ignore') + '\n');
  const own = { ...env, GIT_CONFIG_GLOBAL: join(dir, 'config') };
  const run = mode => spawnSync(process.execPath, [join(scripts, 'verify-task.mjs'), mode, repo, state], { encoding: 'utf8', env: own });
  write('scratch-notes/a', 'one');
  const start = run('start');
  assert.equal(JSON.parse(start.stdout).preExisting, 0);
  write('scratch-notes/a', 'changed');
  write('blog/post.js', 'task');
  const scan = run('check');
  assert.equal(scan.status, 0, scan.stderr);
  assert.deepEqual(JSON.parse(scan.stdout).paths, ['blog/post.js']);
});
