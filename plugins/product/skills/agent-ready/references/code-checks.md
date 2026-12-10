# Code checks on a repo full of old problems

How to switch on lint, type and format checks in a repo that already fails them by the thousand, so that nothing new gets in from people or agents, without a big cleanup first. Read it in Step 5 item 9, and in Step 3 when a check is installed but never runs, or a gate looks as if it could pass without checking.

Contents: freeze, then shrink; lint with a baseline; type errors as a count that may only fall; gates that fail when the checker did not run; locking the baselines; checks at commit; repo copies (worktrees); formatters; when nothing can block a merge; cases to plant; after the freeze.

From the fourth run of this skill (December 2026, a large web app with about 2,000 lint problems, 2,850 type errors and 30 open pull requests). The commands below were true for ESLint 10 and TypeScript 5 then; check the current docs before using them.

## Freeze, then shrink

Record every problem the code has today in a baseline file that is committed. A check fails only on problems the baseline does not cover. The baseline may go down, never up: fixing an old problem shrinks it, and raising it needs a person's say and a reason in the pull request.

Why not clean up first: a cleanup of thousands of problems touches most files, clashes with every open branch, and delays the checks by weeks. A freeze works on day one and touches no product code.

Three places run checks, and they need different rules:

| Where | Sees | Rule |
|---|---|---|
| After each agent edit (PostToolUse hook) | One file | Fail on new problems in that file. Never fail because an old problem was fixed. |
| At commit (git hook) | Staged files | Same as above. Fast; no type check or tests. |
| CI on every pull request | The whole repo | The real judge. Also fails when the baseline is out of date, so it can only shrink. |

## Lint with a baseline

ESLint 9.24 and later has bulk suppressions:

- `eslint . --suppress-all` writes `eslint-suppressions.json`: a count per file and rule.
- Only rules set to "error" are suppressed. Set every rule to "error" or "off", never "warn"; warnings can't be frozen and only add noise.
- When a file's count for one rule rises above its baseline, ESLint shows every problem of that rule in that file, old ones included. Fixing the one you added is enough. Tell people this, or they think the check is broken.
- A suppression nobody needs any more makes ESLint exit 2, the same code as a crash. CI should keep that, so the baseline shrinks (`eslint . --prune-suppressions`, then commit the file). Partial runs (after an edit, at commit) only see some files, so they must pass `--pass-on-unpruned-suppressions`, or fixing an old problem would block the person who fixed it.
- Paths in the file are relative to the working folder, so always run from the repo root.

Other linters: look for the tool's own baseline feature first. If it has none, use a count per file, as for type errors below.

## Type errors as a count that may only fall

Type checkers rarely have a baseline feature. Count the errors per file, commit `{ "total": N, "files": { "path": count } }`, and fail CI when the total rises.

- Fail on a rise of the total, not per file, at first: with many open branches, per-file counts make every branch fight over one file. Tighten to per file once the open branches are few.
- Keep a short list of error kinds that must always fail (unresolved names, missing modules) whatever the count.
- One command rewrites the baseline after errors are fixed (for example `npm run typecheck:baseline`). It refuses while any always-fail error exists.

## Gates that fail when the checker did not run

The question for every gate: how could this pass without checking anything? A counting gate passes whenever the count falls, and a count falls to near zero when the checker stops early. On the fourth run, one syntax error made the TypeScript checker stop before its type pass. The count went from 2,850 to about 1, the gate passed, and the rewrite command would have saved 1 as the new baseline. Tests had covered a rising count only. A second model found it.

Fail closed on each of these:

- **The checker crashed or was killed.** Accept only the exit codes it documents (for `tsc`/`vue-tsc`: 0, 1, 2). A 137 from a killed process is not "no errors".
- **The checker stopped early.** Syntax (parser) errors stop TypeScript before type checking. Fail on them by an explicit list of parser codes (`TS1002`, `TS1003`, `TS1005`, `TS1109`, `TS1128` and so on), not a number range: ranges such as TS1000 to TS1999 also hold ordinary type rules (TS1064, TS1484).
- **The baseline is missing, empty or doesn't add up.** No file, `{}`, a total that isn't the sum of the per-file counts: fail, don't treat it as "no limit".
- **The count fell by a lot at once** (more than a quarter, say). Treat it as suspicious and fail, with a message saying how to update the baseline if the fall is real.
- **The checker's output was cut off.** Parse from a file or the full stream, never from a display that truncates. On the fourth run a count read from output cut to 30 KB said a code didn't exist; it did, twice.

## Locking the baselines

A baseline is a list of exceptions, so an agent that can rewrite it can switch the check off. Put the baseline files on the fragile-files list, and have the shell tripwire ask before the commands that rewrite them (for ESLint: `--suppress-all`, `--suppress-rule`; plus the repo's own type-baseline command). Pruning (`--prune-suppressions`) only removes entries, so it can stay allowed.

## Checks at commit

- Staged files only, fast checks only (lint, format, a secret scan). Type check and tests stay in CI.
- With lint-staged, `--fail-on-changes` stops a commit that would include a file an editor saved partway through.
- **Read what the deploy build runs before touching install scripts.** Hook installers usually hang off `"prepare"` in `package.json`, which `npm ci` runs everywhere, including a Docker build. If the Dockerfile copies only `package.json` and the lockfile before `npm ci`, or `.dockerignore` excludes `scripts/`, then `"prepare": "sh scripts/install-hooks.sh"` fails and breaks the image build. CI that builds outside Docker stays green, so the first sign is a failed deploy after merge. Make `prepare` a no-op when the script is missing (`node -e "fs.existsSync('scripts/install-hooks.sh') && ..."`), and build the image locally before merging any change to `package.json`.
- **Check the person's own git setup.** A global `core.hooksPath` (`git config --global core.hooksPath`) makes git ignore the repo's hooks entirely. Don't overwrite it. Either their global hook calls the repo's, or say plainly that commit checks won't run on that machine and CI is the backstop.
- Say how to skip a check in an emergency (`git commit --no-verify` for a person), and block the agent from doing it.

## Repo copies (worktrees)

Agents running in parallel often work in full copies of the repo inside it (`.claude/worktrees/` for Claude Code).

- Linters don't read `.gitignore` (ESLint 9 and later doesn't), so a lint of `.` also lints every copy. Ignore the copies' folder in the linter's own config.
- Copies usually have no installed packages. Hooks should look for tools in the copy, then in the main checkout (found with `git rev-parse --git-common-dir`), then exit 0.
- Work out which checkout to use from the session's working folder (`CLAUDE_PROJECT_DIR` or the hook input's `cwd`), not from the edited file's path. Otherwise an edit in one copy runs another copy's config. Skip files outside the checkout.
- A hook that runs ESLint without `--cache` deletes the shared `.eslintcache`; give the hook its own `--cache-location` in a temp folder.

## Formatters

Measure before choosing. Run `prettier --check` (or the tool's equivalent) with two or three candidate settings close to the current style and count the files each would change.

- About 15% of files or fewer: format everything once in its own commit, and add that commit to `.git-blame-ignore-revs` so `git blame` skips it.
- More: don't format now. A one-off reformat buries every line's history and clashes with every open branch. Format later, when few branches are open, or only the files each change touches.
- On the fourth run the best setting would have changed 1,674 of 1,851 files (90%), with 30 branches open, so the formatter waited. "No formatter yet" is a valid result; say it in the instruction file so agents don't add one.

## When nothing can block a merge

Some hosting plans can't require checks before a merge (GitHub's free plan for private repos in an organisation, December 2026). Then every check is advice. Say so in the report and in the instruction file ("a red check doesn't block a merge; treat it as blocking"), and agree with the owner what would make them revisit it (for example, a bad merge getting through). Don't describe CI as a gate it isn't.

## Cases to plant

See each one fail before trusting the gate, and keep them as tests:

- Lint: a new unused variable fails; an old suppressed problem in the same file passes; fixing an old problem passes after an edit and at commit, and fails CI until the baseline is pruned.
- Type count: a rise fails; a syntax error fails; a crash or a strange exit code fails; a missing or `{}` baseline fails; a fall of more than a quarter fails; an ordinary error whose code sits near the parser codes is counted, not failed.
- Rewrite command: refuses while an always-fail error exists.
- Commit hook: a staged file with a new lint error is refused; the image build still succeeds.
- After-edit hook: an edit in one copy of the repo uses that copy's config; a crash or missing linter exits 0, not 2.

## After the freeze

The baselines are a to-do list. Before fixing them in bulk:

- Triage them for real bugs first. On the fourth run, research agents found 7 to 9 real user-facing bugs among about 4,900 problems (a banner that never showed, a save that looked successful when it failed). Fix those one at a time, each with a failing test.
- Remove dead files before fixing problems in them.
- List the open pull requests that touch the same files, and agree an order with their owners. Changing a baseline or a rule forces every open branch to re-merge.
