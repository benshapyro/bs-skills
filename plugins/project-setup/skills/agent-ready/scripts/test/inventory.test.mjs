import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deadReferences, isInstructionFile } from '../inventory.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'inventory.mjs');

function repoWith(files) {
  const dir = mkdtempSync(join(tmpdir(), 'inv-'));
  for (const [p, body] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, p)), { recursive: true });
    writeFileSync(join(dir, p), body);
  }
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  execFileSync('git', ['-C', dir, 'add', '-A']);
  return dir;
}

test('recognises instruction files', () => {
  for (const f of ['CLAUDE.md', 'app/CLAUDE.md', 'AGENTS.md', '.claude/rules/x.md', 'CLAUDE.local.md']) assert.ok(isInstructionFile(f), f);
  for (const f of ['README.md', 'docs/CLAUDE-notes.md', '.claude/agents/a.md']) assert.ok(!isInstructionFile(f), f);
});

test('reports dead references and skips urls, globs and existing files', () => {
  const dir = repoWith({ 'src/real.ts': '' });
  try {
    const text = 'See `src/real.ts`, `src/gone.ts`, `https://x.dev/a.js`, `src/*.ts`, `app.example.com/a.html`, `src/gone.ts:12`.';
    assert.deepEqual(deadReferences(dir, 'CLAUDE.md', text), ['src/gone.ts']);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('end to end: flags retired-looking models, tracked env files, deploy on push, tool-less agents', () => {
  const dir = repoWith({
    'CLAUDE.md': '# Rules\nRun `scripts/missing.sh` first.\n',
    '.env.production': 'X=1\n',
    '.github/workflows/deploy.yml': 'on:\n  push:\n    branches: [main]\njobs:\n  d:\n    steps:\n      - run: gcloud run deploy app\n',
    '.github/workflows/notes.yml': 'jobs:\n  n:\n    env:\n      MODEL: claude-sonnet-4-5-20250929\n',
    '.claude/agents/code-reviewer.md': '---\nname: code-reviewer\ndescription: Reviews code.\n---\nBody',
    'scripts/run.sh': 'echo /tmp/claude-501/x\n',
  });
  try {
    const out = execFileSync('node', [script, dir], { encoding: 'utf8' });
    assert.match(out, /scripts\/missing\.sh/);
    assert.match(out, /\.env\.production`: TRACKED by git/);
    assert.match(out, /claude-sonnet-4-5-20250929`: \.github\/workflows\/notes\.yml:4/);
    assert.doesNotMatch(out, /claude-501/);
    assert.match(out, /deploy\.yml`: mentions a deploy tool/);
    assert.match(out, /code-reviewer \| \d+ \| none \(inherits every tool\)/);
    assert.doesNotMatch(out, /X=1/, 'never prints secret file contents');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
