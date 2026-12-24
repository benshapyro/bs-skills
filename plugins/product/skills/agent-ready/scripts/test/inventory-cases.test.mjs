import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { chmodSync, existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runsOnPushTo, safeRead } from '../inventory.mjs';

function fixture(t, files) {
  const dir = mkdtempSync(join(tmpdir(), 'inv-synthetic-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const [file, data] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), data);
  }
  execFileSync('git', ['init', '-q', '-b', 'topic', dir]);
  execFileSync('git', ['-C', dir, 'add', '-Af']);
  const script = fileURLToPath(new URL('../inventory.mjs', import.meta.url));
  return { dir, run: (...args) => execFileSync(process.execPath, [script, dir, ...args], { encoding: 'utf8' }) };
}

test('push filters handle YAML, ordered negatives, slash boundaries and conditional runs', () => {
  const match = (filter, branch = 'release/2026') =>
    runsOnPushTo('"on": { push: { ' + filter + ' } }\njobs: {}', branch);
  assert.equal(match('branches: ["release/**", "!release/2026"]'), false);
  assert.equal(match('branches: ["release/**", "!release/2026", "release/2026"]'), true);
  assert.equal(match('branches: ["*"]'), false);
  assert.equal(match('branches-ignore: ["release/*"]'), false);
  assert.equal(match('tags: ["v*"]'), false);
  assert.equal(match('paths: ["app/**"]'), null);
  assert.equal(match('branches: ["release/[0-9]+"]'), true);
  assert.equal(runsOnPushTo('on: [push', 'main'), null);
  assert.equal(runsOnPushTo('name: push\non: workflow_dispatch # push', 'main'), false);
});

test('all workflows visible including release, automatic, indirect and unresolved paths', t => {
  const { run } = fixture(t, {
    '.github/workflows/release.yml': 'on:\n  release:\n    types: [published]\njobs:\n  ship:\n    steps:\n      - run: npm publish',
    '.github/workflows/caller.yaml': 'on: push\njobs:\n  deploy:\n    uses: ./.github/workflows/called.yml',
    '.github/workflows/called.yml': 'on: workflow_call\njobs:\n  d:\n    steps:\n      - run: vercel deploy',
    '.github/workflows/chained.yml': 'on: { workflow_run: { workflows: [build], types: [completed] } }\njobs:\n  ship:\n    uses: org/other/.github/workflows/c.yml@v1',
    '.github/workflows/broken.yml': 'on: [push',
    'vercel.json': '{}',
  });
  const out = run();
  assert.match(out, /default branch unknown/);
  assert.match(out, /release\.yml.*release.*automatic/);
  assert.match(out, /caller\.yaml.*called\.yml.*indirect/);
  assert.match(out, /called\.yml.*workflow_call/);
  assert.match(out, /chained\.yml.*workflow_run.*unresolved/);
  assert.match(out, /broken\.yml.*unknown/);
  assert.match(out, /vercel\.json.*unverified/);
});

test('client settings remain private and Git evaluates exclusions even for tracked files', t => {
  const { run } = fixture(t, {
    '.gitignore': '# CLAUDE.local.md\n*.local.*\n!CLAUDE.local.md\n',
    '.claude/settings.local.json': '{}',
    '.claude/settings.json': JSON.stringify({permissions: {allow:['Bash(push PRIVATE)'], deny:['Read(PRIVATE)']}}),
    '.mcp.json': '{"mcpServers":{"PRIVATE":{}}}',
    '.claude/agents/helper.md': '---\r\ndescription: >-\r\n  Hello\r\n  world.\r\n---\r\nBody',
  });
  const out = run();
  assert.doesNotMatch(out, /PRIVATE/);
  assert.match(out, /CLAUDE\.local\.md.*ignored.*no/);
  assert.match(out, /settings\.local\.json.*ignored.*yes.*TRACKED/);
  assert.match(out, /helper \| 12 \|/);
});

test('Claude imports, implicit fallback, Codex overrides and nested starting directories', t => {
  const { dir, run } = fixture(t, {
    'AGENTS.md': 'Root',
    'AGENTS.override.md': 'Codex',
    'app/TEAM.md': 'Nested',
    '.claude/rules/all.md': 'Always',
    '.claude/rules/api.md': '---\npaths: [api/**]\n---\nConditional',
  });
  const first = run('--cwd', 'app', '--fallback', 'TEAM.md');
  assert.match(first, /Claude expected.*AGENTS\.md.*all\.md/);
  assert.doesNotMatch(first, /Claude expected.*(?:override|api\.md)/);
  assert.match(first, /Codex expected.*AGENTS\.override\.md.*app\/TEAM\.md/);
  writeFileSync(join(dir, 'CLAUDE.local.md'), 'private');
  assert.doesNotMatch(run(), /Claude expected.*AGENTS\.md/);
  writeFileSync(join(dir, 'CLAUDE.md'), '@AGENTS.md\n@missing.md');
  assert.match(run(), /Claude expected.*AGENTS\.md/);
  assert.match(run(), /unresolved.*missing\.md/);
  symlinkSync(dir, join(dir, 'outside'));
  assert.equal(safeRead(dir, 'outside/AGENTS.md'), null);
});

test('reports possible downstream deployments from named workflow runs', t => {
  const { run } = fixture(t, {
    '.github/workflows/build.yml': 'name: Build\non: push\njobs: {}',
    '.github/workflows/publish.yml': 'on:\n  workflow_run:\n    workflows: [Build]\n    types: [completed]\njobs:\n  ship:\n    steps:\n      - run: npm publish',
    '.github/workflows/unknown.yml': 'on: { workflow_run: { workflows: [Missing] } }\njobs: {}',
  });
  const out = run();
  assert.match(out, /build\.yml.*publish\.yml.*indirect/);
  assert.match(out, /unknown\.yml.*unresolved/);
});

test('managed instructions, both mode, byte limits, imports in examples and circular imports', t => {
  const { run } = fixture(t, {
    'AGENTS.md': 'four',
    'CLAUDE.md': '@note.md\n' + '\x60@AGENTS.md\x60\n',
    'note.md': '@CLAUDE.md',
    'sub/AGENTS.md': 'more',
  });
  assert.doesNotMatch(run(), /Claude expected.*AGENTS\.md/);
  assert.match(run('--claude-mode', 'managed-only'), /Claude expected.*none identified/);
  assert.match(run('--claude-mode', 'claude-md-and-agents-md'), /Claude expected.*CLAUDE\.md.*note\.md.*AGENTS\.md/);
  assert.match(run('--cwd', 'sub', '--max-bytes', '4'), /byte limit may truncate or omit sub\/AGENTS\.md/);
});

test('malformed run values cannot suppress subsequent deployment findings', t => {
  const { run } = fixture(t, {
    '.github/workflows/a.yml': 'on: push\njobs:\n  job:\n    steps:\n      - run: { toString: true }',
    '.github/workflows/b.yml': 'on: push\njobs:\n  job:\n    steps:\n      - run: npm publish',
  });
  const out = run();
  assert.match(out, /a\.yml.*unresolved/);
  assert.match(out, /b\.yml.*mentions a deploy tool/);
});

test('inventory uses the requested repository even with inherited Git overrides', t => {
  const { dir } = fixture(t, { 'AGENTS.md': 'expected' });
  const alternate = fixture(t, { 'CLAUDE.md': 'wrong' });
  const script = fileURLToPath(new URL('../inventory.mjs', import.meta.url));
  const out = execFileSync(process.execPath, [script, dir], {
    encoding: 'utf8', env: { ...process.env, GIT_DIR: join(alternate.dir, '.git'), GIT_INDEX_FILE: join(alternate.dir, '.git/index') },
  });
  assert.match(out, /Codex expected.*AGENTS\.md(?! \(local only\))/);
  assert.doesNotMatch(out, /CLAUDE\.md/);
});

test('inventory does not execute Git clean, smudge or filesystem monitor commands', t => {
  const { dir, run } = fixture(t, {
    'AGENTS.md': 'example',
    '.gitattributes': '*.md filter=probe',
  });
  const git = (...args) => execFileSync('git', ['-C', dir, ...args]);
  git('config', 'filter.probe.clean', 'echo invoked >> clean-marker; cat');
  git('config', 'filter.probe.smudge', 'echo invoked >> smudge-marker; cat');
  git('config', 'core.fsmonitor', 'echo invoked >> monitor-marker; :');
  assert.match(run(), /Codex expected.*AGENTS\.md/);
  for (const kind of ['clean', 'smudge', 'monitor']) assert.equal(existsSync(join(dir, kind + '-marker')), false);
  // Positive control in the temporary fixture only.
  git('-c', 'core.fsmonitor=false', 'hash-object', '--path=AGENTS.md', 'AGENTS.md');
  assert.ok(existsSync(join(dir, 'clean-marker')));
});

test('unresolved names what to open, stays quiet on plain steps and never prints inline values', t => {
  const step = s => 'on: push\njobs:\n  j:\n    steps:\n' + s;
  const { run } = fixture(t, {
    '.github/workflows/plain.yml': step('      - uses: actions/checkout@v4\n      - run: echo hi\n'),
    '.github/workflows/third.yml': step('      - uses: org/ship-it@v1\n      - run: npm test\n'),
    '.github/workflows/hidden.yml': step('      - run: echo $(./ship.sh)\n'),
    '.github/workflows/inline.yml': step('      - run: TOKEN=PRIVATE ./x\n'),
    '.github/workflows/called.yml': 'on: push\njobs:\n  j:\n    uses: org/other/.github/workflows/c.yml@v1\n',
  });
  const out = run();
  assert.doesNotMatch(out, /plain\.yml.*unresolved/);
  assert.match(out, /third\.yml.*unresolved.*org\/ship-it@v1, npm/);
  assert.match(out, /hidden\.yml.*unresolved.*shell script/);
  assert.match(out, /inline\.yml.*unresolved.*a command or script/);
  assert.match(out, /called\.yml.*unresolved.*another repository/);
  assert.doesNotMatch(out, /PRIVATE/);
});

test('linked instruction files are read once and links to private or outside files are not', t => {
  const { dir, run } = fixture(t, { 'AGENTS.md': 'Rules', '.env': 'PRIVATE' });
  symlinkSync('AGENTS.md', join(dir, 'CLAUDE.md'));
  const out = run('--claude-mode', 'claude-md-and-agents-md');
  assert.match(out, /Claude expected[^\n]*: CLAUDE\.md \(local only\) · 5 chars/);
  assert.match(out, /\x60CLAUDE\.md\x60 \| 1 \| 5/);
  assert.doesNotMatch(out, /unresolved import or file/);
  symlinkSync('.env', join(dir, 'CLAUDE.local.md'));
  assert.equal(safeRead(dir, 'CLAUDE.local.md'), null);
  symlinkSync('/etc/hosts', join(dir, 'GEMINI.md'));
  assert.equal(safeRead(dir, 'GEMINI.md'), null);
  symlinkSync('../outside.md', join(dir, 'AGENTS.override.md'));
  assert.equal(safeRead(dir, 'AGENTS.override.md'), null);
});

test('safeguards follow the hooks path Git uses, and need an executable file', t => {
  const { dir, run } = fixture(t, { 'hooks/pre-commit': '#!/bin/sh\n', 'hooks/pre-push': '#!/bin/sh\n', '.husky/pre-push': 'npm test' });
  chmodSync(join(dir, 'hooks/pre-commit'), 0o755);
  chmodSync(join(dir, 'hooks/pre-push'), 0o644);
  // Set it both times: this machine may have a global hooks path.
  execFileSync('git', ['-C', dir, 'config', 'core.hooksPath', join(dir, 'none')]);
  assert.match(run(), /- pre-commit: absent/);
  execFileSync('git', ['-C', dir, 'config', 'core.hooksPath', join(dir, 'hooks')]);
  const out = run();
  assert.match(out, /- pre-commit: executable/);
  assert.match(out, /- commit-msg: absent/);
  assert.match(out, /- pre-push: absent or not executable\n  A Husky file exists/);
});
