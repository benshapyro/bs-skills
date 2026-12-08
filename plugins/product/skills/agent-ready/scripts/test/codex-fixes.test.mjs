import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { safeRead, runsOnPushTo, loadsAtStartup } from '../inventory.mjs';
import { lostLines, pathsOf } from '../check-split.mjs';

test('safeRead never opens secret-looking files or symlinks', () => {
  const d = mkdtempSync(join(tmpdir(), 'ar-'));
  mkdirSync(join(d, 'config'));
  writeFileSync(join(d, 'config/secrets.yaml'), 'token: claude-opus-9-9');
  writeFileSync(join(d, 'notes.md'), 'hello');
  symlinkSync(join(d, 'config/secrets.yaml'), join(d, 'link.md'));
  assert.equal(safeRead(d, 'config/secrets.yaml'), null);
  assert.equal(safeRead(d, 'link.md'), null);
  assert.equal(safeRead(d, 'missing.md'), null);
  assert.equal(safeRead(d, 'notes.md'), 'hello');
});

test('runsOnPushTo reads push triggers and branch filters', () => {
  assert.equal(runsOnPushTo('on: [push]\njobs:\n', 'main'), true);
  assert.equal(runsOnPushTo('on: push\njobs:\n', 'main'), true);
  assert.equal(runsOnPushTo('on:\n  push:\n    branches: [main]\njobs:\n', 'main'), true);
  assert.equal(runsOnPushTo('on:\n  push:\n    branches: [release]\njobs:\n', 'main'), false);
  assert.equal(runsOnPushTo('on:\n  push:\n    branches:\n      - main\njobs:\n', null), null);
  assert.equal(runsOnPushTo('on:\n  pull_request:\njobs:\n', 'main'), false);
});

test('only root files and unscoped rules count as loaded at startup', () => {
  assert.equal(loadsAtStartup('CLAUDE.md', ''), true);
  assert.equal(loadsAtStartup('src/CLAUDE.md', ''), false);
  assert.equal(loadsAtStartup('GEMINI.md', ''), false);
  assert.equal(loadsAtStartup('.claude/rules/a.md', '---\npaths: ["x/**"]\n---\n'), false);
  assert.equal(loadsAtStartup('.claude/rules/a.md', '# always'), true);
});

test('lostLines compares whole lines and counts copies', () => {
  const lost = lostLines('Run tests\nRun tests\n', ['Never Run tests here\n']);
  assert.deepEqual(lost.map((l) => l.line), [1, 2]);
  assert.deepEqual(lostLines('Run tests\nRun tests\n', ['Run tests\n']).map((l) => l.line), [2]);
});

test('pathsOf reads single-value and quoted paths', () => {
  assert.deepEqual(pathsOf('---\npaths: [missing/**]\n---\n'), ['missing/**']);
  assert.deepEqual(pathsOf('---\npaths: "src/**"\n---\n'), ['src/**']);
});
