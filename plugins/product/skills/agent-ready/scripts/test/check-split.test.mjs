import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { globToRegExp, lostLines, pathsOf } from '../check-split.mjs';

const script = join(dirname(fileURLToPath(import.meta.url)), '..', 'check-split.mjs');

test('glob patterns', () => {
  assert.ok(globToRegExp('server/**').test('server/api/a.ts'));
  assert.ok(globToRegExp('pages/org/*/admin/**').test('pages/org/[code]/admin/x.vue'));
  assert.ok(!globToRegExp('pages/org/[code]/admin/**').test('pages/org/x/admin/a.vue'));
  assert.ok(globToRegExp('**/*.test.ts').test('a/b/c.test.ts'));
  assert.ok(globToRegExp('**/*.test.ts').test('c.test.ts'));
  assert.ok(globToRegExp('lib/{a,b}/*.ts').test('lib/b/x.ts'));
  assert.ok(!globToRegExp('lib/*.ts').test('lib/sub/x.ts'));
});

test('reads paths from frontmatter', () => {
  assert.deepEqual(pathsOf('---\npaths:\n  - "a/**"\n  - b/*.ts\n---\n# T'), ['a/**', 'b/*.ts']);
  assert.deepEqual(pathsOf('# no frontmatter'), []);
});

test('lost lines ignore whitespace changes and blank lines', () => {
  assert.deepEqual(lostLines('- one\n\n- two  words\n- three', ['- one', '  - two words', 'x - three y']).map((l) => l.line), [4]);
});

function run(dir) {
  return spawnSync('node', [script, dir, 'HEAD'], { encoding: 'utf8' });
}

test('end to end: passes a clean move, fails a lost line and a dead pattern', () => {
  const dir = mkdtempSync(join(tmpdir(), 'split-'));
  const w = (p, s) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), s); };
  try {
    w('CLAUDE.md', '# Project\n- Always run tests.\n\n## Payments\n- Never trust client prices.\n- Refunds are cumulative.\n');
    w('server/pay.ts', '');
    execFileSync('git', ['init', '-q', '-b', 'main', dir]);
    execFileSync('git', ['-C', dir, 'add', '-A']);
    execFileSync('git', ['-C', dir, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'before']);
    w('CLAUDE.md', '# Project\n- Always run tests.\n');
    w('.claude/rules/payments.md', '---\npaths:\n  - "server/**"\n---\n## Payments\n- Never trust client prices.\n- Refunds are cumulative.\n');
    execFileSync('git', ['-C', dir, 'add', '-A']);
    assert.equal(run(dir).status, 0);

    w('.claude/rules/payments.md', '---\npaths:\n  - "server/**"\n  - "billing/**"\n---\n## Payments\n- Never trust client prices.\n');
    execFileSync('git', ['-C', dir, 'add', '-A']);
    const bad = run(dir);
    assert.equal(bad.status, 1);
    assert.match(bad.stdout, /missing now: 1\n {2}- line 6\n/);
    assert.doesNotMatch(bad.stdout, /Refunds/);
    assert.match(spawnSync('node', [script, dir, 'HEAD', '--show'], { encoding: 'utf8' }).stdout, /line 6: - Refunds are cumulative\./);
    assert.match(bad.stdout, /payments\.md: billing\/\*\*/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
