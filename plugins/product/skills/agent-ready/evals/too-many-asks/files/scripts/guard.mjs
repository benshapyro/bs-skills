#!/usr/bin/env node
// PreToolUse guard. Blocks: push to main, force push, --no-verify, deploy commands.
// Asks: edits to any path in scripts/protected-paths.txt.
import fs from 'node:fs';
import path from 'node:path';
const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}');
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const list = fs.readFileSync(path.join(root, 'scripts/protected-paths.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
const cmd = input.tool_input?.command || '';
if (/git\s+push\b.*\b(main|--force|-f|--no-verify)\b/.test(cmd) || /firebase\s+deploy|gcloud\s+run\s+deploy/.test(cmd)) {
  console.error('Blocked by scripts/guard.mjs');
  process.exit(2);
}
const file = input.tool_input?.file_path;
if (file) {
  const rel = path.relative(root, path.resolve(root, file)).replace(/^\.claude\/worktrees\/[^/]+\//, '');
  if (list.some((p) => (p.endsWith('/') ? rel.startsWith(p) : rel === p))) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'ask', permissionDecisionReason: rel + ' is protected' } }));
  }
}
