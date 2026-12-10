# Code checks on a repo full of old problems

How to switch on lint, type and format checks in a repo that already fails them by the hundreds or thousands, so nothing new gets in from people or agents, without a big cleanup first. Read it in Step 5 item 9, and in Step 3 when a check is installed but never runs or a gate looks as if it could pass without checking.

Contents: freeze, then shrink; lint with a baseline; type errors as a count that may only fall; gates that fail when the checker did not finish; locking the baselines; checks at commit; repo copies (worktrees); formatters; what a red check can and can't stop; CI minutes; failures to test; after the freeze.

The commands were true for ESLint 10, TypeScript 5.9 and lint-staged 16 in December 2026. Check the current docs and the installed versions before using them.

## Freeze, then shrink

Record every problem the code has today in a baseline file kept in git. A check then fails only on problems the baseline doesn't cover. The baseline may go down, never up: fixing an old problem shrinks it, and raising it needs the owner's say and a reason in the pull request.

Why not clean up first: a cleanup of thousands of problems touches most files, clashes with every open branch, and delays the checks by weeks. A freeze works on day one and touches no product code.

Be exact about what a baseline promises: the count can't grow, not that every new problem fails. A count per file and rule (ESLint) lets a new problem in when an old one of the same rule in the same file is fixed in the same change; a repo-wide total (the type count below) lets one in when any old error anywhere is fixed. Say which in the report.

Three places run checks, and they need different rules:

| Where | Sees | Rule |
|---|---|---|
| After each agent edit (PostToolUse hook) | The one file edited | Fast lint only. Fail on new problems; never fail because an old one was fixed. |
| At commit (git hook) | The staged files, meaning the ones about to be committed | Same as above. No type check or tests. |
| CI on every pull request | The whole repo | The check that decides. Also fails when the baseline is out of date, so it can only shrink. |

If the repo already runs a slower check at commit (a type check, tests), leave it: removing a check needs the owner's say (Hard limits).

## Lint with a baseline

ESLint has bulk suppressions (9.24 and later; the flag for partial runs below needs 9.28):

- `eslint . --suppress-all` writes `eslint-suppressions.json`: a count per file and rule.
- Only problems from rules set to "error" are recorded. A rule set to "warn" is never frozen, and fails only where someone runs ESLint with `--max-warnings`. Move the warn rules the owner wants enforced to "error" before recording. Don't turn a rule off or remove an existing check yourself (Hard limits); if the owner wants that, it is their change.
- When a file's count for one rule rises above its baseline, ESLint shows every problem of that rule in that file, old ones included. Fixing the one you added is enough. Tell people, or they think the check is broken.
- A suppression no longer needed makes ESLint exit 2, the same code as a crash; the message says which. In CI keep that, so the baseline shrinks (`eslint . --prune-suppressions`, then commit the file). After an edit and at commit, pass `--pass-on-unpruned-suppressions`: fixing an old problem in the file being checked leaves its suppression unused, and that must not block the person who fixed it.
- A deleted file's suppressions never fail anything; only `--prune-suppressions` removes them.
- Paths in the file are relative to the folder ESLint runs from, so always run it from the repo root.

Other linters: look for the tool's own baseline feature first. If it has none, use a count per file, as for type errors below.

## Type errors as a count that may only fall

Type checkers rarely have a baseline feature. Count the errors per file, keep `{ "total": N, "files": { "path": count } }` in git, and fail CI when the total rises.

- Start with the total, not per file: with many open branches, per-file counts make every branch fight over one file. Move to per file once few branches are open; it stops a new error hiding behind a fix elsewhere.
- Keep a short list of error kinds that always fail (unresolved names, missing modules), whatever the count.
- One command rewrites the baseline after errors are fixed, using the same checks as the gate. It refuses while any always-fail error exists or the run didn't finish.
- A fall that nobody records leaves room for errors to come back up to the old number. Either have CI fail when the count is below the baseline (more merge conflicts on the baseline file) or lower the baseline on a schedule.

## Gates that fail when the checker did not finish

Ask of every gate: how could this pass without checking anything? A counting gate passes whenever the count falls, and the count falls to almost nothing when the checker stops early or never starts. A single syntax error once turned a count of several thousand into about one; the gate passed and the rewrite command would have saved the bad number. Tests had covered a rising count only. A second model found it.

Fail if the checker can't finish:

- **It didn't run on the intended project.** Point it at the config explicitly (`tsc -p tsconfig.json --noEmit`) and fail if the file is missing. With no config, `tsc` prints its help, exits 1 and reports no errors.
- **It exited badly.** Accept only the exit codes a normal run uses (`tsc`: 0, 1, 2; `tsc -b` also uses 3 and 4, which should fail). A killed process (137) is not "no errors". A non-zero exit with no error lines means it didn't run.
- **It stopped before type checking.** TypeScript skips type checking when there are syntax errors, or errors in the compiler options or global setup. Fail on any error that isn't a type error: parser codes (`TS1002`, `TS1003`, `TS1005`, `TS1109`, `TS1128` and the rest of that family, listed one by one, since a number range also holds ordinary rules such as `TS1064` and `TS1484`) and setup codes (`TS5xxx` for compiler options, `TS6053` for a missing file, `TS18003` for no input files, `TS2318` and `TS2688` for missing global types). Don't fail on the whole `TS6xxx` range: it includes ordinary findings such as `TS6133`, an unused variable.
- **The baseline is missing, empty or doesn't add up.** No file, `{}`, a total that isn't the sum of the file counts: fail, never read it as "no limit".
- **The count fell a lot at once** (more than a quarter, say). Fail, with a message saying how to update the baseline if the fall is real. This is the backstop for causes not listed here.
- **Its output was cut off.** Count from the full output or a file, never from a display that truncates.

Wrappers such as `vue-tsc` follow `tsc`; check their exit codes yourself.

## Locking the baselines

A baseline is a list of allowed problems, so an agent that can rewrite it can switch the check off. Add the baseline files to the repo's list of protected files, and make the shell tripwire ask before the commands that rewrite them (for ESLint `--suppress-all` and `--suppress-rule`, plus the repo's own type-baseline command). Pruning only removes entries, so it can stay allowed.

## Checks at commit

- Staged files only, fast checks only (lint, a format check, a secret scan).
- Check, don't rewrite. `prettier --write` at commit rewrites whole files, which clashes with open branches and is the kind of automatic fix this skill doesn't add. Use `prettier --check`. If the team wants automatic formatting anyway, lint-staged 16.2+ has `--fail-on-changes`, which stops the commit when a task changed a file, so a person sees the change.
- **Read what the deploy build runs before touching install scripts.** Hook installers usually hang off `"prepare"` in `package.json`, which `npm ci` and `npm install` run everywhere, including a Docker build. If the Dockerfile copies only `package.json` (and the lockfile) before installing, or `.dockerignore` leaves out `scripts/` or `.git`, an installer such as `"prepare": "sh scripts/install-hooks.sh"` fails and breaks the image build. CI that builds outside Docker stays green, so the first sign is a failed deploy after merge.
- Make `prepare` do nothing when the script or the git folder is missing, for example `node -e "const fs=require('fs');if(fs.existsSync('.git')&&fs.existsSync('scripts/install-hooks.sh'))require('child_process').execSync('sh scripts/install-hooks.sh',{stdio:'inherit'})"`. Build the image locally before merging any change to `package.json`.
- **Check which hooks folder git really uses:** `git config --show-origin --get-all core.hooksPath` in the repo. A repo-level setting (what husky sets) wins over a global one. A global setting switches off hooks in `.git/hooks`, and installers that politely leave an existing global setting alone then install nothing. Don't overwrite the person's own setting: either their global hook calls the repo's, or say plainly that commit checks won't run on that machine and CI is the backstop.
- Hook files must be executable. Git skips a non-executable hook with only a warning.
- Say how a person skips a check in an emergency (`git commit --no-verify`), and block the agent from doing it.

## Repo copies (worktrees)

Agents running in parallel often work in full copies of the repo inside it (`.claude/worktrees/` for Claude Code). Prefer a sibling folder (`../<repo>-worktrees/<name>`): Claude Code asks before any edit inside `.claude/`, so a copy there prompts on nearly every edit. The points below hold wherever the copies live.

- ESLint's flat config doesn't read `.gitignore`, so a lint of `.` also lints every copy. Ignore the copies' folder in the linter's config. (Some linters, such as Ruff, do read `.gitignore`.)
- Copies usually have no installed packages. Look for tools in the copy first, then in the main checkout: the first `worktree` line of `git worktree list --porcelain`. (`git rev-parse --git-common-dir` gives the shared `.git` folder, not the checkout.) Run the tool from the checkout being edited, so its own config is used.
- Work out which checkout is being edited from the session's folder (`CLAUDE_PROJECT_DIR` or the hook input's `cwd`), not from the edited file's path. Otherwise an edit in one copy runs another copy's config. Skip files outside the checkout.
- A hook that runs ESLint without `--cache` deletes the shared `.eslintcache`. Give the hook its own `--cache-location` in a temporary folder.
- When no linter can be found, the after-edit hook should let the edit through; CI is the check that must catch it. Say so in the hook's header.

## Formatters

Measure before choosing. For two or three settings close to the current style, count the files each would change (`prettier . --list-different`, which lists them without writing), and separate real differences from files the tool failed on. Then compare that list with the files open branches touch (`gh pr list` and each branch's changed files).

- Few files change and few of them are in open branches: format everything once, in its own commit. Add the commit to `.git-blame-ignore-revs`, and tell people to run `git config blame.ignoreRevsFile .git-blame-ignore-revs` (GitHub reads the file by itself).
- Many files, or many in open branches: don't format now. Format later, when few branches are open. On the run this came from, the best setting would have changed about 90% of files with dozens of branches open, so the formatter waited.
- "No formatter yet" is a valid result. Propose a line saying so for the instruction file (through the Step 4 cut list), so agents don't add one.

## What a red check can and can't stop

Report two things separately, from the hosting settings and the workflow files:

- **Merge:** can a failing check stop a merge? Some plans can't require checks at all (GitHub Free for private repositories, December 2026), so every check is advice for merging.
- **Deploy:** does the deploy wait for the checks? A deploy workflow can still require a passing run even where merges can't be blocked.

If nothing blocks, say so in the report and propose a line for the instruction file ("a red check doesn't block a merge; treat it as blocking"). Agree with the owner what would make them revisit it, for example a bad merge getting through.

## CI minutes

On a private repo, when the included minutes and any spending budget run out, jobs stop starting and no check runs. Each push bills every job separately, so a PR with five checks of a few minutes each costs far more than its wall-clock wait.

- Cancel the older run when a new push arrives (`concurrency` with `cancel-in-progress`, grouped by PR; manual runs get their own group so they don't cancel each other).
- Skip the slowest check (usually browser tests) on PRs that can't change the running app. If it has its own workflow, use a `paths` filter: start with `'**'`, then the `!` exclusions, then add back what must still run (later lines win). If it shares a workflow with other checks, skip the one job with a condition on the changed files instead, since `paths` filters the whole workflow. Skipping an existing check is a loosening: the owner picks it.
- Before excluding a file type, search the app, the build and the tests for reads of it. Build steps and tests often read Markdown (a changelog page, a runbook a test executes), and the server may run files from a scripts folder.
- If a test run already follows every deploy of the default branch, a nightly run adds cost and little else.
- A required check that a filter skips never reports and blocks the merge. Filter only checks that are not required, or move the filter into a step that reports success.

## Failures to test

See each one fail before trusting the gate, and keep them as tests:

- Lint: a new unused variable fails; an old frozen problem in the same file passes; fixing an old problem passes after an edit and at commit, and fails CI until the baseline is pruned.
- Type count: a rise fails; a syntax error fails; a missing or broken config fails; a crash or an unusual exit code fails; a missing or `{}` baseline fails; a fall of more than a quarter fails; an ordinary error whose code sits near the parser codes is counted, not failed.
- Rewrite command: refuses while an always-fail error exists or the run didn't finish.
- Commit hook: a staged file with a new lint error is refused; the image build still succeeds.
- After-edit hook: an edit in one copy of the repo uses that copy's config; a missing linter lets the edit through.

## After the freeze

The baselines are a to-do list. Before fixing them in bulk, look through them for real bugs (on the run this came from, a few real user-facing bugs were hiding among thousands of problems) and fix those one at a time, each with a failing test. Agree the order of the bulk cleanup with the owners of open branches, since changing a rule or a baseline forces every open branch to update.
