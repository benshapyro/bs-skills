import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Runs the hook-check.sh example exactly as references/hook-patterns.md prints it.
const text = readFileSync(new URL('../../references/hook-patterns.md', import.meta.url), 'utf8');
const example = text.split('\x60\x60\x60bash\n').slice(1).map(s => s.split('\x60\x60\x60')[0]).find(s => s.includes('stop_hook_active'));

test('the documented done-gate blocks failing work, never loops and leaves committed work to the final check', t => {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), 'hook-example-')));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  for (const d of ['scripts', 'src']) mkdirSync(join(dir, d));
  const put = (f, s) => writeFileSync(join(dir, f), s);
  const git = (...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'core.hooksPath=/dev/null', ...a]);
  put('scripts/hook-check.sh', example);
  put('scripts/fast-check.sh', '#!/usr/bin/env bash\n! grep -l BAD "$@"\n');
  chmodSync(join(dir, 'scripts/fast-check.sh'), 0o755);
  git('init', '-q');
  git('add', '-A');
  git('commit', '-qm', 'base');
  const hook = input => spawnSync('bash', [join(dir, 'scripts/hook-check.sh')],
    { cwd: dir, input: JSON.stringify(input), encoding: 'utf8', env: { ...process.env, CLAUDE_PROJECT_DIR: dir } });
  const stop = (extra = {}) => hook({ hook_event_name: 'Stop', ...extra }).status;
  const edited = f => hook({ hook_event_name: 'PostToolUse', tool_input: { file_path: join(dir, f) } });

  assert.equal(stop(), 0);
  put('src/a.js', 'BAD');
  put('notes.md', 'BAD');
  assert.equal(stop(), 2);
  assert.equal(edited('src/a.js').status, 2);
  assert.match(edited('src/a.js').stderr, /src\/a\.js/);
  assert.equal(edited('notes.md').status, 0);
  assert.equal(stop({ stop_hook_active: true }), 0);
  git('add', '-A');
  git('commit', '-qm', 'bad');
  assert.equal(stop(), 0);
  put('src/a.js', 'good');
  assert.equal(stop(), 0);
  rmSync(join(dir, 'scripts/fast-check.sh'));
  assert.equal(stop(), 2);
  assert.equal(stop({ stop_hook_active: true }), 0);
});
