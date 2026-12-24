# Hook patterns

Worked hooks from the runs of this skill, made generic. They are examples to adapt to the repo's own language, paths and checks, not files to paste. Check the hook input format against the current Claude Code docs first.

Contents: wiring in settings; the shell tripwire; the push-to-default-branch check; check after each edit and the done-gate; cases to pin as tests; known limits.

The first two were smoke-tested in this generic form in a scratch repo in November 2026, with the cases listed at the end.

## Wiring in `.claude/settings.json`

```json
{
  "permissions": {
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  },
  "hooks": {
    "PreToolUse": [
      { "matcher": "Bash", "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR\"/scripts/guard-bash.mjs" }] }
    ],
    "PostToolUse": [
      { "matcher": "Edit|Write|MultiEdit", "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/hook-check.sh" }] }
    ],
    "Stop": [
      { "hooks": [{ "type": "command", "command": "\"$CLAUDE_PROJECT_DIR\"/scripts/hook-check.sh" }] }
    ]
  }
}
```

Apply `permissions.md` first. Map real commands, destinations and automatic effects. Never allow all pushes, tags, comments or workflow runs. A hook that returns 0 only expresses no objection. Test the effective decision separately.

## Shell tripwire: `scripts/guard-bash.mjs`

Change the blocked commands to the ones this repo's rules forbid, and point `readList` at the list the existing Edit and Write lock already uses.

```js
#!/usr/bin/env node
// PreToolUse hook for the Bash tool: a tripwire for shell commands the project's rules forbid.
// Reads the tool input JSON on stdin. Exit 2 blocks the command and stderr is shown to the agent.
// Exit 0 lets the normal permission flow continue.
//
// This matches the text of the command, so it catches honest mistakes, not a determined
// workaround (a script file, a renamed binary). The real limit is the sandbox.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const WRITE_RE = /(^|[\s;&|(])(sed\s+(-[A-Za-z]*i|--in-place)|perl\s+-[A-Za-z]*i|tee\b|mv\b|cp\b|rm\b|truncate\b|dd\b|git\s+(checkout|restore|rm|mv)\b)|>{1,2}/;

function readList(root, file) {
  try {
    return fs.readFileSync(path.join(root, file), 'utf8').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
  } catch {
    console.error("Protected list unreadable");
    process.exit(2);
  }
}

/** The branch checked out in dir (or the project), or null. Works in a repo with no commits. */
function currentBranch(dir) {
  try {
    return execFileSync('git', ['-C', dir || process.env.CLAUDE_PROJECT_DIR || '.', 'symbolic-ref', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

/** Returns a block reason, or null when the command may proceed. Tests can import it. */
export function check(command, { protectedFiles = [] } = {}) {
  const c = String(command || '');
  if (/\bgh\s+pr\s+merge\b/.test(c)) return 'Blocked: merge through the project merge script, not gh pr merge.';
  // Push to the default branch: use findPushToMain from the next section. A text match here
  // both misses real pushes and blocks harmless text such as `echo git push origin main`.
  const toMain = findPushToMain(c, currentBranch);
  if (toMain) return `Blocked: this push ${toMain}. Check the project policy.`;
  for (const seg of c.split(/&&|\|\||;|\n/)) {
    if (!/\bgit\b[^|]*\bpush\b/.test(seg)) continue;
    if (/(^|\s)(--force|-f)(\s|$)/.test(seg) && !/--force-with-lease/.test(seg)) {
      return 'Blocked: force push. Review branch policy.';
    }
  }
  if (/\bgit\b[^|;&]*\bcommit\b[^|;&]*(--no-verify|\s-[A-Za-mo-z]*n[A-Za-z]*(\s|$))/.test(c)) {
    return 'Blocked: git commit --no-verify skips the commit checks. Fix the problem and commit normally.';
  }
  // Redirects that write nothing to the repo (2>&1, >/dev/null) are not writes.
  const w = c.replace(/\d*>&\d/g, ' ').replace(/[0-9&]*>{1,2}\s*\/dev\/null/g, ' ');
  if (WRITE_RE.test(w)) {
    const p = protectedFiles.find((f) => c.includes(f));
    if (p) return `Blocked: this command writes near ${p}, a protected file. Use the Edit tool so the change is checked.`;
  }
  return null;
}

function main() {
  let input = {};
  try {
    input = JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    console.error('Malformed hook input');
    process.exit(2);
  }
  const command = input?.tool_input?.command;
  if (typeof command !== 'string' || !command) { console.error('Missing command'); process.exit(2); }
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  // One list: the same file the Edit/Write lock reads.
  const reason = check(command, { protectedFiles: readList(root, 'scripts/protected-files.txt') });
  if (reason) {
    console.error(reason);
    process.exit(2);
  }
  process.exit(0);
}

// Compare real paths: a project reached through a symlink would otherwise skip the check.
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
```

## Push-to-default-branch check

Matching `git push origin main` as text is not enough: a second model got past the first version of this check six ways on a real repo. This version, from the third run, reads the command the way a shell would. Add it to the shell tripwire (call `findPushToMain(command, currentBranch)` and exit 2 with a message when it returns a reason), and change `main` to the repo's default branch. `currentBranch(dir)` runs `git -C <dir> symbolic-ref --short HEAD` (it still works in a repo with no commits) and returns null on error.

When the hook script compares `import.meta.url` with `process.argv[1]` to decide whether it is the entry point, compare real paths (`pathToFileURL(realpathSync(process.argv[1])).href`). Node resolves symlinks in `import.meta.url` but not in `argv[1]`, so a project reached through a symlink silently skips the whole check.

```js
const OPTS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);
const WRAPPERS = new Set(['command', 'sudo', 'env', 'time', 'nohup', 'exec']);
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);

/** Splits a shell command into segments of tokens, honouring quotes. */
export function shellSegments(command) {
  const segments = [];
  let tokens = [];
  let cur = '';
  let has = false;
  let quote = null;
  const endToken = () => { if (has) tokens.push(cur); cur = ''; has = false; };
  const endSegment = () => { endToken(); if (tokens.length) segments.push(tokens); tokens = []; };
  const s = String(command);
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quote) {
      if (c === quote) quote = null;
      else if (c === '\\' && quote === '"' && i + 1 < s.length) { cur += s[++i]; }
      else cur += c;
      continue;
    }
    if (c === "'" || c === '"') { quote = c; has = true; continue; }
    if (c === '\\' && i + 1 < s.length) { cur += s[++i]; has = true; continue; }
    if (c === ' ' || c === '\t') { endToken(); continue; }
    if (c === '\n' || c === ';' || c === '&' || c === '|' || c === '(' || c === ')' || c === '`') { endSegment(); continue; }
    if (c === '$' && s[i + 1] === '(') { endSegment(); i++; continue; }
    cur += c; has = true;
  }
  endSegment();
  return segments;
}

function stripRefsHeads(ref) {
  return ref.replace(/^refs\/heads\//, '');
}

function checkPush(args, branch) {
  if (args.includes('--all') || args.includes('--branches') || args.includes('--mirror')) return 'pushes every branch, including main';
  const positional = [];
  for (let j = 0; j < args.length; j++) {
    if (args[j].startsWith('-')) { if (OPTS_WITH_VALUE.has(args[j])) j += 1; continue; }
    positional.push(args[j]);
  }
  const refspecs = [];
  let sawTag = false;
  for (let j = 1; j < positional.length; j++) {
    if (positional[j] === 'tag') { j += 1; sawTag = true; continue; } // "tag <name>" pushes a tag
    refspecs.push(positional[j]);
  }
  if (refspecs.length === 0) {
    if (args.includes('--tags') || sawTag) return null; // tags only
    return branch() === 'main' ? 'runs while main is checked out' : null;
  }
  for (const r of refspecs) {
    const spec = r.replace(/^\+/, '');
    if (spec === ':') return 'pushes matching branches, which include main';
    const dst = spec.includes(':') ? spec.slice(spec.lastIndexOf(':') + 1) : spec;
    if (stripRefsHeads(dst) === 'main') return 'targets main';
    if (!spec.includes(':') && spec === 'HEAD' && branch() === 'main') return 'pushes HEAD while main is checked out';
  }
  return null;
}

/**
 * Returns why the command pushes to main, or null.
 * currentBranch(dir) gives the checked-out branch of dir (null = working directory).
 */
export function findPushToMain(command, currentBranch) {
  let switchedTo; // branch an earlier part of the same command checked out
  for (let toks of shellSegments(command)) {
    let k = 0;
    while (k < toks.length && (/^[A-Za-z_][A-Za-z0-9_]*=/.test(toks[k]) || WRAPPERS.has(toks[k]))) k += 1;
    toks = toks.slice(k);
    if (!toks.length) continue;
    const exe = toks[0].split('/').pop();
    if (SHELLS.has(exe)) {
      const ci = toks.findIndex((t, idx) => idx > 0 && /^-[a-z]*c[a-z]*$/.test(t));
      if (ci > 0 && toks[ci + 1]) {
        const inner = findPushToMain(toks[ci + 1], currentBranch);
        if (inner) return inner;
      }
      continue;
    }
    if (exe !== 'git') continue;
    let i = 1;
    let dir = null;
    while (i < toks.length && toks[i].startsWith('-')) {
      if (toks[i] === '-C') { dir = toks[i + 1]; i += 2; } else if (toks[i] === '-c') { i += 2; } else { i += 1; }
    }
    const sub = toks[i];
    const rest = toks.slice(i + 1);
    if (sub === 'checkout' || sub === 'switch') {
      const target = rest.filter((a) => !a.startsWith('-'));
      if (target.length === 1 && !rest.some((a) => ['-b', '-B', '-c', '-C', '--', '--orphan'].includes(a))) switchedTo = target[0];
      continue;
    }
    if (sub !== 'push') continue;
    const branch = () => (switchedTo !== undefined && dir === null ? switchedTo : currentBranch(dir));
    const reason = checkPush(rest, branch);
    if (reason) return reason;
  }
  return null;
}
```

Cases it was pinned with (35 tests, through the real hook process as well as the function):

The examples below test only the main-branch matcher. “Allow” means this one matcher did not object. A separate permission check still applies to every operation.

| Command | Expected |
|---|---|
| `git push origin main`, `git push origin +main`, `git push origin HEAD:main`, `git push origin refs/heads/main` | block |
| `git push origin :` (matching branches), `git push --all`, `git push --mirror` | block |
| `npm test && git push origin main`, `bash -c 'git push origin main'`, `FOO=1 git push origin main` | block |
| `git -C "../other repo" push origin main` (quoted folder) | block |
| `git switch main && git push` (branch changed earlier in the same command) | block |
| `git push` or `git push origin` while main is checked out | block |
| the hook reached through a symlinked path | block |
| `git push -u origin feat/x`, `git push origin main:feat/x`, `git push origin maintenance` | allow |
| `git push origin tag main`, `git push --tags origin` on main | allow |
| `echo git push origin main`, `git commit -m "never git push origin main"` | allow |
| `gh pr merge 12` | allow (merging a reviewed PR is a person's call, not this check's) |

What it will not catch: git config that routes a plain push to main (`remote.origin.push=HEAD:refs/heads/main`), aliases, or a script file that pushes. Say so in the file header; only branch protection on the server closes those.

## Check after each edit, and done-gate: `scripts/hook-check.sh`

One script serves both events. Set `CHECK` to the repo's own fast check and `SCOPE_RE` to the folders it applies to. The done-gate sends the agent back once when a changed or new file fails. It cannot certify the whole task: it does not see work already committed, so finish with the comparison in `delivery.md` as well.

```bash
#!/usr/bin/env bash
# PostToolUse (Edit|Write): runs the project's fast check on the one file just edited.
# Stop: runs it on every changed or new file, so the agent is sent back when one fails.
# It does not see work already committed. Check the whole task separately at the end.
# Exit 2 with the findings on stderr. Exit 0 means nothing to report.
set -u
INPUT=$(cat)

field() { printf '%s' "$INPUT" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{try{const j=JSON.parse(s);const v=process.argv[1].split(".").reduce((o,k)=>o&&o[k],j);process.stdout.write(v==null?"":String(v))}catch{}})' "$1"; }

EVENT=$(field hook_event_name)
# Already continued once because of this hook: let the agent stop and report instead of looping.
# This comes before the setup checks, or a missing script would block every attempt to stop.
[ "$EVENT" = "Stop" ] && [ "$(field stop_hook_active)" = "true" ] && exit 0

ROOT="${CLAUDE_PROJECT_DIR:-$PWD}"
cd "$ROOT" || { echo "Missing project root" >&2; exit 2; }
CHECK="scripts/fast-check.sh"          # the project's own check: takes file paths, exits non-zero on a failure
SCOPE_RE='^(src|content|pages)/'       # the folders the check applies to
[ -x "$CHECK" ] || { echo "Missing check" >&2; exit 2; }

if [ "$EVENT" = "Stop" ]; then
  FILES=$( { git diff --name-only --diff-filter=d HEAD 2>/dev/null; git ls-files --others --exclude-standard 2>/dev/null; } | sort -u | grep -E "$SCOPE_RE")
else
  FILE=$(field tool_input.file_path)
  [ -z "$FILE" ] && { echo "Missing file path" >&2; exit 2; }
  REAL_ROOT=$(pwd -P)
  FILES=$(printf '%s\n' "${FILE#"$REAL_ROOT"/}" | grep -E "$SCOPE_RE")
fi
[ -z "$FILES" ] && exit 0

OUT=$(printf '%s\n' "$FILES" | tr '\n' '\0' | xargs -0 "$CHECK" 2>&1)
if [ $? -ne 0 ]; then
  { echo "Check failed. Fix these before finishing:"; printf '%s\n' "$OUT" | tail -25; } >&2
  exit 2
fi
exit 0
```

## Cases to pin as tests

Write these in the repo's own test runner, driving the real hook process with JSON on stdin.

Tripwire, must block (exit 2)

- Input that is not JSON or lacks the expected command

- `gh pr merge 3`
- `git push origin main` and `git push origin HEAD:main`
- `git push -f origin x` and `git push --force origin x`
- `git commit -nm x` and `git commit -m x --no-verify`
- `echo a > <protected file>` and `sed -i s/a/b/ <protected file>`

Tripwire, must pass (exit 0). These matter as much as the blocked ones:

- Work-branch pushes only when explicitly permitted and safe from automatic releases. Test force-with-lease separately against policy.
- `git commit -am fix` and `git commit -m "note on main branch"`
- `cat <protected file> 2>/dev/null` and `sed -n 1,20p <protected file>`
- `git log main -3` and `git fetch origin main && git diff main...HEAD`
- A build with output thrown away, followed by a read of a protected file
- Harmless command with quoted punctuation
- Test comments and workflow runs separately. They require their own authority. Never infer that a permitted branch push covers either action.

Separate app-level tests where the project requires approval. This sample hook cannot prompt by itself.

- External writes, settings, approvals, cross-project operations and workflows, unless a stricter policy blocks them
- `gh workflow run deploy.yml` and `gh workflow run lint.yml -R other/repo`
- `git push --delete origin old` and `git push origin :old`
- `rm -rf .github`: a folder that holds a protected file

Check hook:

- PostToolUse on a failing file in scope: exit 2, findings on stderr
- PostToolUse on a clean file, and on a file out of scope: exit 0
- Stop with a failing new file: exit 2. After the fix: exit 0
- Stop with `stop_hook_active` true: exit 0, with a failing file and with the check script missing
- Stop with a failing file already committed: exit 0, which is why the whole task is checked separately

## Known limits

- The tripwire reads text. A script file, `bash -c "..."`, or a variable holding the path gets past it.
- The write test is broad on purpose. A command that both writes somewhere harmless and mentions a protected path is blocked. That is the safe side to err on, and why the message tells the agent to use the Edit tool.
- The done-gate only sees files git reports as changed or new. It misses committed work, so verify against the saved starting point separately (`delivery.md`). A check that depends on the whole project (a type check, a build) needs its own gate and a time budget.
