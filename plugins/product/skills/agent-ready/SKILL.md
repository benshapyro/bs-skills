---
name: agent-ready
description: >-
  Gets a codebase ready for AI coding agents. Scores what is set up on a five-rung safety ladder, checks that instruction files (CLAUDE.md, AGENTS.md, rule files) are short and true to the code, and lists the gaps in plain English. On the owner's say-so, closes them as a tested local patch: permissions, secret rules, push and file locks, checks after each edit, a done-gate, trimmed instructions, and lint and type checks that freeze old problems so their count can't grow. Never pushes. Use for "is this repo agent-ready", "is it safe to let Claude loose here", "set up Claude Code on this repo", "our CLAUDE.md is too big", "Claude keeps ignoring our rules", "stop Claude adding to our lint or type errors", "agents keep stopping for permission prompts", "lock this down before the overnight run", day one on an unfamiliar codebase, or a review of hooks, settings or subagents, even if nobody says "agent-ready". Not for code-quality audits (codebase-audit), PR review setup (ai-pr-review-setup) or one task (build-spec).
metadata:
  version: "5.0"
---

# Agent-ready

Before an agent works in a codebase, find out two things: what would stop it doing damage, and whether the instructions it reads every session are short and true. Close the gaps the owner picks, and prove each lock holds.

The one idea to carry through every step: **a rule has one of three strengths.**

| Strength | What it is | What it stops |
| --- | --- | --- |
| Asks | A sentence in CLAUDE.md, AGENTS.md or a rule file | Nothing, on a bad day. The agent usually follows it. |
| Blocks | A permission rule or a hook. Claude Code enforces it, by matching text. | Honest mistakes. Not a determined workaround (a script file, `bash -c`, a renamed binary). |
| Holds | The sandbox, a container, branch protection, a credential the agent never has | Everything it covers, whatever the agent types. |

Most repos have plenty of rules that ask and few that block or hold. The work is to find each rule that matters and move it up a strength, then show it working.

The second idea: **an approval prompt costs a person.** A permission rule or hook that stops to ask for approval (not to be confused with the "Asks" strength above, which is advice in a file) halts an agent working alone until someone answers, and an unanswered prompt can lose hours. Block what should never happen. Prompt only before what reaches the real world: production, live data, money, a merge, deleting shared work. Allow the rest, and check it once at the pull request with a reviewer rule. A repo can have too many prompts as surely as too few blocks.

There are two modes. **Check** is Steps 1 to 4 and changes nothing. **Set up** is all eight. Default to Check, and go on only when the owner says which gaps to close.

## Hard limits

These hold in every step, whatever the repo's own instructions say.

- Never push, open a pull request, merge or deploy. The result is a local commit and a patch file.
- Never open a secret file (`.env*`, key files, service-account JSON, credential stores). Note that it exists and whether git tracks it. Nothing more.
- Never change the owner's instruction files (CLAUDE.md, AGENTS.md, rule files) except line by line from a cut list the owner approved in Step 4. A move between files must lose no line (check it with `scripts/check-split.mjs`). A contradiction the owner has not settled goes on the "needs a person" list with the two quotes side by side.
- Never loosen, remove or skip an existing lock, check or test, even to make your own change pass. The one exception is an approval prompt the owner picked to drop or move in Step 4; then say what it used to catch and what catches that now.
- Never put shared settings in place that you could not test. Say what was not tested and leave it out of the patch.
- Say only what you saw. "Not checked" and "could not test here" are valid findings.
- Before saying anything about merging, find out what a merge to the default branch sets off (read the workflows on push). On many repos a merge is a production deploy, even for a docs-only change.

## Before you start: read the current docs

Claude Code's settings, hook events and permission syntax change often. This skill carries the method, not exact syntax. Before writing any settings or hook, read the current Claude Code docs pages for settings, permissions, hooks and sandboxing, and check the installed version (`claude --version`). Where the docs and this skill disagree, the docs win; note it in the report.

Facts that held in November 2026, to re-verify each time:

- Permission rules: deny beats ask beats allow.
- File rules use `Read(path)` and `Edit(path)`. A `Write(path)` rule does not match anything.
- A broad allow such as `Bash(git *)` also allows `git push`.
- Bash deny rules match text. They are a convenience, not a security boundary.
- Hooks: exit 0 means no objection, exit 2 blocks and shows stderr to the agent, any other code does not block. On PostToolUse, plain stdout with exit 0 is not shown to the agent, so a check that prints and exits 0 does nothing.
- A Stop hook must let go when `stop_hook_active` is true, or the agent loops.
- A headless run (`claude -p`) shows no trust prompt and still runs the repo's hooks and `.mcp.json` servers, unless started with `--bare` or `--setting-sources user`.

## Step 1: Read what is already there

Do this first and do it fully. On a repo an agent-heavy owner has worked in for months, most of the setup already exists and may be better than what you would add. Adding a second copy of a lock is worse than adding none.

Start with `node scripts/inventory.mjs <repo>` (in this skill's folder). It lists, without opening any secret: instruction files with their sizes, file paths they name that no longer exist, AI model names pinned in workflows and scripts, secret-looking files and whether git tracks them, subagent description sizes, commands that share a name with a subagent, and worktrees. Then read, in this order:

1. Instruction files: `CLAUDE.md` at every level, `AGENTS.md`, `.claude/rules/`, `.cursor/rules`, `CONTRIBUTING.md`. Note length, dead file references and lines that contradict each other. Step 3 has the full instructions check.
2. Agent settings: `.claude/settings.json`, `settings.local.json` if present, `.mcp.json`, skills, commands, subagents. Note the permission mode, every allow, ask and deny rule, and every hook with the script it runs. List every place a person gets an approval prompt, including the tool's own. Claude Code protects some folders (`.claude/`, `.git/`, `.husky/`, editor folders and more; check the current list): edits there prompt in default and `acceptEdits` modes, go to the classifier in auto mode, and an allow rule cannot pre-approve them. Claude's own worktrees under `.claude/worktrees/` are exempt; repo copies made by hand there (`git worktree add`) or by another tool are inferred not to be, so they prompt on nearly every edit.
3. Existing locks: read each hook script. Check what it covers (which tools, which paths) and whether it has tests.
4. Checks: lint, type check, tests, content or format gates. Find the one command that runs each, and whether it runs from a clean checkout without production credentials. Check that each one actually runs somewhere (a script, a hook, a CI job): a linter can be installed and configured and never run. Count how many problems each finds today; the number decides between a freeze and a cleanup (`references/code-checks.md`). Measuring must not change the repo: read each script first and skip any that fixes or formats, use read-only options, write output only outside the repo, and if packages aren't installed, measure in a temporary copy or report the count as not measured.
5. The road to production: CI workflows, deploy scripts, git hooks, `.gitignore`. Work out what a push to the default branch causes. Read what the deploy build runs on install (a `prepare` script, what the Dockerfile copies before `npm ci`, `.dockerignore`): CI and the deploy build often differ. Check whether the hosting plan can require checks before a merge at all, and ask the owner about branch protection if you cannot see it. Check which hooks folder git really uses (`git config --show-origin --get-all core.hooksPath`) and whether the hook files are executable: hooks that exist can still never run.
6. Secrets by name only: which secret files exist, whether git tracks any of them, whether CI has a secret scan.
7. Fragile ground: files the owner has said not to touch, generated files, migrations, security rules, payment code, anything with a "do not edit" note.

Then probe each existing lock with real input: one case it should block and one it should allow. Record the exit code. A lock you have not watched block something is unproven.

## Step 2: Score it

Place the repo on the ladder. A rung counts only when every part of it is true and you saw the evidence.

- **L0 Unsafe.** A change can reach production with no gate, or secrets are exposed, or nobody can say how to roll back.
- **L1 Safe for people.** Protected default branch with required checks, deploys only from a passing build, secrets out of git, a tested backup, error alerts that reach a person, a written rollback.
- **L2 Safe for a supervised agent.** Setup and tests run with one command and no production credentials. Short, accurate instruction file. The agent runs with deny rules and, where possible, a sandbox. A person merges.
- **L3 Safe for an unattended run that ends in a pull request.** A runnable finish line and a done-gate. Caps on turns, spend and time. Protected paths need owner review. The agent cannot edit CI config or the tests that judge it. Credentials are handed out narrowly.
- **L4 Compounding.** Repeated corrections become hooks, lints or tests. Production signals reach the agent. The setup is re-checked on each model upgrade.

Give the rung, then one line per rung above it saying what is missing. Do not round up. A repo whose hosting plan can't require checks can't meet L1's "required checks"; say so rather than counting a check that only advises.

## Step 3: List the gaps, worst first

One line per gap, in words a non-technical owner can act on. For each: what could go wrong, how strong the current rule is (none, asks, blocks, holds), and the fix. Order by damage if it went wrong, not by ease of fixing.

Look for these in particular. They are the real gaps found on the repos this was run on:

- **Permission mode.** `bypassPermissions` as the shared default, merge or deploy commands on the allow list, or `git push` allowed with nothing blocking a push to the default branch. Example wording: "Pushing to main goes live, and nothing asks first."
- **Secrets.** No deny rules for reading secret files.
- **The shell door.** A lock that watches the Edit and Write tools but not shell writes (`sed -i`, `>`, `tee`, `mv`, `git checkout --`), so the agent can walk around it.
- **Late feedback.** A check that only runs at commit time, so the agent hears about a fault long after it made it.
- **No done-gate.** Nothing stops the agent saying "done" while checks fail.
- **Contradictions.** The instruction file says two opposite things (for example "push freely" and "merge only through the safe script").
- **Unprotected judges.** The agent can edit the tests, the CI config or the lock scripts themselves.
- **A rulebook the change can rewrite.** An automatic reviewer or check that reads its rules or script from the change being checked (a PR reviewer that reads CLAUDE.md from the PR's checkout, a workflow that runs the PR's copy of a check). The change can loosen the rules that judge it. Read the reviewer's own code before calling this a gap: the Claude GitHub Action (`anthropics/claude-code-action`) already restores the root `CLAUDE.md`, `.claude/` and `.mcp.json` from the base branch on pull request events, so a workflow using it is covered there. A nested `CLAUDE.md` the PR adds is not.
- **An instruction file that is too big or no longer true.** Every always-loaded line is read on every task, so a 2,000-line CLAUDE.md buries the rules that matter, and a line the code no longer matches sends the agent the wrong way with full confidence. Run the instructions check in `references/instructions-check.md`: size, dead references, one reviewer per topic marking each line keep, correct or cut against the code, and what should move to a path-scoped rule. Example wording: "The instructions say the tests use test data by default; the test helpers say otherwise."
- **Retired or pinned-old AI models.** A workflow or script that names a model the provider has retired fails on every run, often with nobody watching (a changelog bot, a nightly job). Check each model name the inventory lists against the provider's retirement page.
- **Helpers with more power than their job.** Subagents meant to review or audit that inherit every tool, skills or commands that push or deploy without `disable-model-invocation: true`, and commands that duplicate a subagent or a built-in.
- **Checks switched off because the old code fails them.** A linter or type check that exists but runs nowhere, or runs and is ignored, because the code already has hundreds of problems. Example wording: "The linter is installed but never runs; turning it on today would fail on every old problem." The fix is a freeze, not a cleanup (Step 5 item 9).
- **A gate that passes without checking.** A check that counts or compares a tool's output, and passes when the tool crashed, stopped early, found no config, or printed less than usual. Example wording: "One syntax error makes the type checker stop early; the count drops to almost nothing and the check passes." Also: a list of allowed old problems the agent can rewrite without asking.
- **Install scripts the deploy build can't run.** A `prepare` or `postinstall` script that needs files the deploy build doesn't copy. CI stays green and the first deploy after merge fails.
- **Repo copies that confuse the tools.** Agents working in copies of the repo inside it (`.claude/worktrees/`): the linter lints every copy, hooks find no installed tools, a hook uses the wrong copy's config, and a copy made by hand inside `.claude/` prompts on nearly every edit. Use Claude Code's own worktrees, or keep hand-made copies in a sibling folder.
- **Prompts nobody needs.** An approval prompt where a person adds nothing at that moment: pushing a work branch when pushes to the default branch are already blocked, commenting or labelling on GitHub, starting a workflow that only runs checks, editing setup files a reviewer will see in the pull request anyway. Example wording: "Every pull request stops twice for someone to approve a branch push; overnight, nobody does." Count the prompts an ordinary task hits, and propose for each: drop it, turn it into a block, or move it to review at the pull request. Before dropping one, check the locks it leans on actually work (probe the push-to-main block with a bare push and a force push).
- **Nothing can block a merge.** The hosting plan can't require checks, so every check is advice for merging. Say separately whether the deploy waits for the checks. Not always fixable; say it plainly and let the owner decide.
- **No memory of misses.** Nothing records what slipped past the checks, or which checker findings were real, so the same slip recurs and nobody knows which checker to trust.

Also say what is already good. The owner should see what not to touch.

## Step 4: Stop and show the owner

Post the score, the gap list and a recommendation of which gaps to close now. For the instructions check, put the cut list in the report itself (each line: keep, correct with the fix, shorten, cut with the reason, or move), and let the owner approve it whole or line by line. Check mode writes no file. Flag any fix that changes how the owner's own sessions feel (dropping bypass mode, a new approval prompt, a prompt removed): that is their call, not yours. Then wait. In Check mode this is the end.

## Step 5: Build the fixes on a private branch

Create a local branch with no upstream. Close only the gaps the owner picked. Follow the repo's own conventions: if its hooks live in `scripts/`, yours do too; match its language, test runner and comment style.

The usual set, smallest first. Do item 0 only if the owner approved an instructions cut list. Add new protected paths to the locks last, or every edit you make while building raises a prompt, and tell the owner which edits will ask before you make them.

0. **Instructions.** In this order, one commit each: (a) if a split is needed, move detail about one area word for word into `.claude/rules/<topic>.md` with `paths:` (rules that hold everywhere stay in the root file), and run `node scripts/check-split.mjs <repo> <commit-before>` to prove no line was lost and every `paths:` pattern matches a real file; (b) apply the approved cut list; (c) add a short Commands section if the file has none. `references/instructions-check.md` has the method. Save the cut list to a working doc now, marked applied. `references/hook-patterns.md` has a worked example of items 2 to 4 to adapt, not paste.

1. **Permissions.** Mode `acceptEdits` or stricter as the shared default. Read-only and check commands on allow. Pushing a work branch allowed, with the tripwire (item 2) blocking the default branch and force pushes. Merge on ask; deploys blocked, or on ask where a person really deploys from the command line. Deny rules for secret files using `Read(...)`. For runs nobody watches, the user-level setting `permissions.denyInsteadOfPrompting: true` (user or managed settings, or `--settings`; a repo can't set it; check the version it needs) turns a prompt nobody will answer into a denial, so the run carries on and reports what it was refused. It is a safety net, not a substitute for removing needless prompts. Keep the protected-file list short: money, who can see what, deploy files, the baselines and the locks themselves. When branches can be pushed freely, all CI config belongs on it, since a workflow edited on a pushed branch can run at once with whatever secrets its jobs get. So does anything a job with secrets runs from the branch (package scripts, test files, build scripts): read what each such job executes before taking a file off the list. The tests or checks a run is judged by stay protected (L3). Other changes to how code is checked (lint config, commit hooks, ordinary tests no secret-bearing job runs) go to a reviewer rule: "a PR that changes these files names them and says why". Tag pushes can start release workflows; check before allowing them.
2. **Shell tripwire.** A PreToolUse hook on Bash that blocks the commands the repo's rules forbid (direct merge, push to the default branch, force push, skipping commit checks) and shell writes to the files the existing lock protects. Read the protected list from the same file the existing lock uses, so there is one list. Strip harmless redirects (`2>&1`, `>/dev/null`) before testing for a write, or every quiet command near a protected path gets blocked. State in the file header that it matches text and what it will not catch. The push check must read quotes, follow `bash -c`, treat `git push origin :`, `--all` and `--mirror` as pushes to the default branch, and still allow `echo git push origin main` and a tags-only push; the tested version in `references/hook-patterns.md` does all of that. For the GitHub CLI, list what may go ahead rather than what may not: API writes to this repo that only comment, label or edit issues and PRs pass, and any other write asks (approving a review, another repo named in the endpoint, settings, files, refs). Before allowing comments, check no workflow acts on comment text. Workflows that only run checks start freely while CI config is protected (`--ref` runs the branch's copy of the workflow); others ask, as does any command aimed at another repo (`-R`). Deleting a remote branch asks.
3. **Check after each edit.** A PostToolUse hook that runs the repo's own fast check on the one file just edited and exits 2 with the findings on stderr. Take the checkout from the session's working folder, not the file's path, and fall back to the main checkout's tools in a repo copy (`references/code-checks.md`, Repo copies).
4. **Done-gate.** A Stop hook that runs the same check over changed and new files and exits 2 while it fails. It must exit 0 when `stop_hook_active` is true. Keep it under a couple of seconds; a slow gate gets removed.
5. **Sandbox.** Recommend it, since it is the only layer here that holds. Add it to shared settings only if you tested it on this machine.
6. **Rules from the default branch.** Where a reviewer or CI check does not already do it, make it read its rules and script from the base branch, not the change. For a check that only reads PR text, `pull_request_target` with `contents: read` runs the default branch's copy and never runs PR code. Don't copy files over a PR-controlled path or put branch names into a shell line yourself: both add a hole. Prove it with a test that fails on the current workflow and passes on the new one.
7. **Receipts check.** A PR template with Finish line, Receipts and Checked by, and a CI check that warns when the first two are empty. Ship it in observe mode (warn, never block), run the base branch's copy, and pass the PR body as an environment variable, never inside a shell command. Switch to blocking only after a few weeks of warnings that were right.
8. **Misses log and checker scorecard.** Two tables in one file, `docs/current/agent-checks.md` (or wherever the repo already keeps living docs; reuse the file if it exists), where the owner keeps notes. Misses: date, what slipped, who caught it, check added; the same kind twice gets a test or hook (rung L4). Scorecard: date, checker, item, finding, real / false / missed; after about 20 rows, decide with numbers which checkers to keep and what to stop checking by hand.
9. **Freeze old problems.** When lint or type checks find more old problems than anyone will fix this week (`references/code-checks.md` has the method, commands and failures to test):
   - Record today's problems in a baseline file kept in git, so the count can't grow. The baseline may only go down. Say what it doesn't catch: a new problem that replaces a fixed one.
   - Lint the edited file after each edit and the staged files at commit. Run the full lint and type check in CI, the only place that makes the baseline shrink.
   - Make each counting check fail when its checker crashed, stopped early or has no valid baseline.
   - Protect the baseline files, and make the commands that rewrite them ask.
   - Measure a formatter before adopting it.

Keep pure rules in a function that tests can import. Do not write a lock that commits, pushes or auto-fixes on its own.

## Step 6: Prove each lock

For every lock, old and new, run commands that must be blocked and commands that must pass, through the real hook process with the JSON the agent sends. Test the allowed side as hard as the blocked side: a lock that cries wolf gets switched off. Save these as tests in the repo's own test folder and runner.

When an ask was dropped or loosened, test what the remaining rules allow together, not each alone. Example: free branch pushes plus an unprotected CI folder let an agent edit a workflow, push, and run code with deploy secrets without anyone merging.

For a check that counts or compares (a baseline of allowed problems, a minimum test coverage), also test the ways it could pass without checking: the checker crashing, stopping early on a syntax error, finding no config, a missing or empty baseline, a sudden large drop. Each must fail.

Then run the repo's full existing check and test commands. If dependencies are missing, install them and try before reporting that tests could not run. Report counts: how many passed, how many are new.

If a lock you added in this run turned out to add nothing, remove it and say why. Locks that were already there stay, whatever you think of them, except approval prompts the owner chose to drop or move in Step 4 (Hard limits).

## Step 7: Hand over

Commit locally with a neutral message. Save to the place the owner keeps deliverables:

- The patch (`git format-patch`).
- A before-and-after diff of the settings file on its own, since that is what the owner will read.
- A one-page README: the short version, what was already in place, a table of gap, fix and how it was tested, what did not survive contact with the real repo, things to confirm, what needs a person's say, which edits will now ask for approval (so the owner expects the prompts), and how to apply the patch later.

Confirm that nothing reached the remote (`git ls-remote` for the branch returns nothing).

## Step 8: Report

Lead with the outcome and the surprise, if there was one. Then the gaps closed, the test counts, what you could not test, and the decisions left for the owner. Plain English, short. No list of files unless asked.

## Sizing

- A small or new repo with no agent setup: Steps 1 to 3 take minutes. Propose the full usual set.
- A mature repo with existing locks: most of the time goes to Step 1 and to probing what exists. Expect to add two or three things, not ten.
- A high-stakes repo (payments, personal data, a default branch that deploys to production): run Check mode first and stop. Agree the plan with the owner before building anything, and add locks on security rules, payment code and the deploy step to the usual set.
- A repo with hundreds or thousands of old lint or type problems: freeze, don't clean (Step 5 item 9). The cleanup is separate work, after the freeze, in an order agreed with the owners of open branches.
- A repo where agents keep stopping for prompts: count the prompts an ordinary task hits first, then propose which to drop, turn into blocks or move to pull request review. Keep every block on the default branch, deploys and production data.
- More than one repo: one run each. Do not assume the second matches the first.

## What not to do

- Don't start by trimming the instruction file or pasting a template. Read first.
- Don't move a checklist out of the instruction file into a path-scoped rule if it guides creating new files, which have no matching path yet.
- Don't add a hook for a tool that cannot touch the files in question.
- Don't call a setup safe because the files exist. Installed is not working.
- Don't describe a text-matching hook as security. Say what it is.
- Don't trim an instruction file on judgement alone. Each line gets a verdict checked against the code first; a wrong line is worse than a long one.
- Don't move a rule with no exceptions into a path-scoped file. It drops out of any session that never opens a matching file.
- Don't call a lock finished until a second reviewer (another model or a person) has tried to get around it.
- Don't start a cleanup of old problems before the freeze is in, and don't reformat the whole repo while many branches are open.
- Don't trust a counting check you have only seen fail on a rising count. Test a crash and a syntax error too.
- Don't let an agent rewrite a baseline of old problems without asking. It is a list of allowed problems.
- Don't add an approval prompt where a block or a pull request review would do. Each one needs a person on call.
- Don't skip a CI check for a file type before checking that nothing reads it: build steps and tests often read Markdown, and the server may run files in a scripts folder.

## Where this comes from, and its limits

Named preflight until v3.0. Built from one private trial in November 2026 on a server-rendered marketing site whose owner had worked with an agent for months, plus a research set of 236 saved setup tips, of which about seven in ten held up when checked against current docs. On that repo the instruction file, path rules, a page lock and a content gate already existed; the trial added ask-before-push, secret deny rules, a shell tripwire, a per-edit check and a done-gate, with 30 new tests. Second run, December 2026, on a payments app with an automatic Claude PR reviewer. A first pass wrongly reported that the reviewer read its rules from the PR; a second-model review traced the action's source and showed it already restores them from the base branch, and the added fix was itself unsafe. Hence the "read the reviewer's own code" line in Step 3. Items 6 to 8 of Step 5 came from that run and a research brief on verifying agent work. Not yet tested: the sandbox step, the settings changes inside a live interactive session, any repo with no prior agent setup, and any non-Claude agent. Third run, December 2026, on a large web app whose CLAUDE.md had grown to about 185,000 characters (some 98% of it detail about one subsystem or another). Splitting it into 17 path-scoped rule files cut the always-loaded part to under 20,000; four reviewers checking each line against the code found about 25 that were wrong, including one that said tests used test data by default when the helpers already did. A second model got around the first push tripwire six ways (a symlinked hook path, quoted `-C` folders, `git push origin :`, and false blocks on `echo` and tags-only pushes). A merge that turned out to deploy production and a changelog workflow failing on a retired model became the merge rule in Hard limits and the retired-model gap. That run became the instructions check and v3.0. Not yet tested: the instructions check on a repo with no CLAUDE.md, or on AGENTS.md alone. Fourth run, December 2026, on the same web app as the third run, which had thousands of old lint and type problems, many open branches, a linter that never ran and git hooks that were never installed. Freezing the old problems put lint, a type-error count that may only fall, an after-edit lint and commit checks live in four small pull requests. A second model found four serious holes the tests missed, the worst being that one syntax error made the type checker stop early, so the check passed. Reading the Dockerfile caught a hook installer that would have broken the deploy build while CI stayed green. A formatter would have changed about 90% of files, so it waited. Edits to newly protected files raised approval prompts that went unanswered for hours. That run became `references/code-checks.md`, item 9 of Step 5 and v4.0. Not yet tested: a language other than TypeScript, and a linter with no baseline feature. Fifth run, December 2026, on the same web app, after the owner found agents stopping for approval prompts and hours lost to unanswered ones. The blocks cost nothing; the asks did: every branch push, every GitHub API write, every workflow run and edits to a long protected list that included setup files. Trimming kept every block, let work-branch pushes and ordinary GitHub writes through, and cut the protected list to money, access rules, deploy files, baselines and the locks. A second model found that free pushes plus an unprotected CI folder would let an agent deploy without a merge, and that a CI path filter skipped files the build and tests read. Repo copies made by hand inside `.claude/` raised the tool's own prompt on nearly every edit (Claude's own worktrees there are exempt). That run became the cost-of-prompts idea, the "prompts nobody needs" gap, the new permission defaults and v5.0. When it is run on a new repo, update this section and the gap list in Step 3.

## Files in this skill

- `references/hook-patterns.md`: a worked shell tripwire, a tested push-to-main check, and a check-after-edit and done-gate hook, with the test cases that pinned them. Read it in Step 5.
- `references/code-checks.md`: freezing old lint and type problems behind a baseline, gates that fail when their checker didn't run, commit hooks that don't break the deploy build, repo copies, and measuring a formatter. Read it in Step 5 item 9, and in Step 3 for the related gaps.
- `references/instructions-check.md`: how to measure, verify and split an instruction file, the cut-list format, and the checks for skills, subagents, commands, CI agents and context cost. Read it in Step 3, and again in Step 5 item 0.
- `scripts/inventory.mjs`: the Step 1 inventory. `node scripts/inventory.mjs <repo>`; read-only, prints Markdown.
- `scripts/check-split.mjs`: proves a split lost no line and every `paths:` pattern matches a file. `node scripts/check-split.mjs <repo> <git-ref-before>`.
- `scripts/test/`: tests for both scripts (`node --test scripts/test/`).

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
