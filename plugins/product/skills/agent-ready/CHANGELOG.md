# Changelog

A record of every change to this skill, most recent first.

## v7.0 — 2026-12-11 22:20 PST

At the owner's request, replace the single readiness grade with action-by-action findings for Claude Code and Codex. Quick review, full audit and approved local improvements have separate scopes. Adoption is optional and cannot authorize work. Load specialist references only for the requested topic. Keep instruction auditing available as a focused review and compare with Claude's optional built-in audit. This reduces routine reading without dropping the checks for serious risks.

Rebuilt on v6.0 on 2026-12-24, at Ben's request. It keeps v6.0's fixes: the inventory runs first, the done-gate example blocks, and lint, type and test commands may run in a temporary copy. The description keeps v6.0's trigger phrases, because the shorter one stopped loading the skill for "our CLAUDE.md is too big" and "set up Claude Code on this repo". In a comparison with v6.0 on the five test projects, three runs each, it met 74 of 84 checks against 81, at about the same cost.

### Historical observations moved from the previous guide

These observations describe the earlier trials only. Current recommendations are in the skill and its references.

Named preflight until v3.0. Built from one private trial in November 2026 on a server-rendered marketing site whose owner had worked with an agent for months, plus a research set of 236 saved setup tips, of which about seven in ten held up when checked against current docs. On that repo the instruction file, path rules, a page lock and a content gate already existed; the trial added ask-before-push, secret deny rules, a shell tripwire, a per-edit check and a done-gate, with 30 new tests. Second run, December 2026, on a payments app with an automatic Claude PR reviewer. A first pass wrongly reported that the reviewer read its rules from the PR; a second-model review traced the action's source and showed it already restores them from the base branch, and the added fix was itself unsafe. Hence the "read the reviewer's own code" line in Step 3. Items 6 to 8 of Step 5 came from that run and a research brief on verifying agent work. Not yet tested: the sandbox step, the settings changes inside a live interactive session, any repo with no prior agent setup, and any non-Claude agent. Third run, December 2026, on a large web app whose CLAUDE.md had grown to about 185,000 characters (some 98% of it detail about one subsystem or another). Splitting it into 17 path-scoped rule files cut the always-loaded part to under 20,000; four reviewers checking each line against the code found about 25 that were wrong, including one that said tests used test data by default when the helpers already did. A second model got around the first push tripwire six ways (a symlinked hook path, quoted `-C` folders, `git push origin :`, and false blocks on `echo` and tags-only pushes). A merge that turned out to deploy production and a changelog workflow failing on a retired model became the merge rule in Hard limits and the retired-model gap. That run became the instructions check and v3.0. Not yet tested: the instructions check on a repo with no CLAUDE.md, or on AGENTS.md alone. Fourth run, December 2026, on the same web app as the third run, which had thousands of old lint and type problems, many open branches, a linter that never ran and git hooks that were never installed. Freezing the old problems put lint, a type-error count that may only fall, an after-edit lint and commit checks live in four small pull requests. A second model found four serious holes the tests missed, the worst being that one syntax error made the type checker stop early, so the check passed. Reading the Dockerfile caught a hook installer that would have broken the deploy build while CI stayed green. A formatter would have changed about 90% of files, so it waited. Edits to newly protected files raised approval prompts that went unanswered for hours. That run became `references/code-checks.md`, item 9 of Step 5 and v4.0. Not yet tested: a language other than TypeScript, and a linter with no baseline feature. Fifth run, December 2026, on the same web app, after the owner found agents stopping for approval prompts and hours lost to unanswered ones. The blocks cost nothing; the asks did: every branch push, every GitHub API write, every workflow run and edits to a long protected list that included setup files. Trimming kept every block, let work-branch pushes and ordinary GitHub writes through, and cut the protected list to money, access rules, deploy files, baselines and the locks. A second model found that free pushes plus an unprotected CI folder would let an agent deploy without a merge, and that a CI path filter skipped files the build and tests read. Repo copies made by hand inside `.claude/` raised the tool's own prompt on nearly every edit (Claude's own worktrees there are exempt). That run became the cost-of-prompts idea, the "prompts nobody needs" gap, the new permission defaults and v5.0.

## v6.0 — 2026-12-11 22:16 PST

At the owner's request, establish permission boundaries before suggesting fewer interruptions. Review is read-only. Put behavioral tests in a separate environment with synthetic inputs. This prevents a check from exercising a real deployment or recommending unapproved external writes.

- List all workflows, follow local calls, expose unresolved triggers, measure descriptions consistently, query Git ignore rules and separate estimated Claude and Codex startup files.
- Check approved moves against the delivered files and scope. Track the whole task across commits. Replay each patch and reverse it in a temporary Git index.
- Add negative tests, revisit the overnight prompt scenario and include the licensed offline YAML parser. Run `node --test scripts/test/*.test.mjs`. A passing structural check cannot certify live enforcement.
- After a review on 2026-12-23: the delivery check accepts files with Windows line endings and leaves out files the person ignores in their own Git settings; the done-gate example blocks again and is tested from the text as printed; the inventory is run first, directly on the checkout, and names the actions and commands to open by hand; linked instruction files are read; lint, type and test commands may run in a temporary copy. The overnight-prompts graders name specific findings again.

## v5.0 — 2026-12-10 14:00 PST

The cost of approval prompts, from a fifth run, on Ben Shapiro's go after agents on that repo kept stopping for approval prompts.

- **New idea next to the three strengths:** every approval prompt needs a person on call (named apart from the "Asks" strength, which is advice in a file). Block what should never happen, prompt only before what reaches the real world, allow the rest and review it at the pull request.
- **New default permissions (Step 5 item 1):** pushing a work branch is allowed (the tripwire still blocks the default branch and force pushes); merge asks; deploys are blocked. A short protected-file list (money, access rules, deploy files, baselines, the locks), with all CI config, and whatever a secret-bearing CI job runs from the branch, on it once pushes are free; other setup files go to a reviewer rule. Tag pushes checked first.
- **Unattended runs:** mentions the user-level `permissions.denyInsteadOfPrompting` setting as a safety net for prompts nobody will answer.
- **GitHub CLI patterns (Step 5 item 2, hook-patterns cases):** a safe list for API writes to this repo (comments, labels, issue and PR edits; not approvals) and check-only workflows while CI config is protected; prompts for other writes, other workflows, `-R`, and remote branch deletes. The worked settings no longer put `git push` on ask.
- **New gap "Prompts nobody needs" (Step 3)**, a prompt count in Step 1 that includes Claude Code's protected folders, a Sizing line, and an exception in Hard limits and Step 6 for prompts the owner chose to drop.
- **Step 6** tests what loosened rules allow together (free pushes plus editable CI config lets an agent deploy without a merge).
- **Repo copies:** use Claude Code's own worktrees (exempt from its `.claude/` protection) or keep hand-made copies outside `.claude/`.
- **New "CI minutes" section in `references/code-checks.md`:** cancel superseded runs, filter the slowest check (whole-workflow `paths` versus a job condition), search for reads before skipping a file type, nightly runs, required checks and filters.
- **New test case** `too-many-asks`. Old and new versions, run once each per round: first round (before review) 7 of 7 each; after the review the graders were tightened (the push check must be fixed before pushes are freed; the worktree finding matches the docs) and the case re-run: new 7 of 7, old 6 of 7 (it kept `package.json` locked and moved only tests). The case barely separates the versions: the old one reached most of the same advice from first principles. Reviewed by Codex (3 high, 5 medium, 1 low, all addressed); Claude Code's permission-modes page checked for the `.claude/` worktree exemption.

## v4.0 — 2026-12-10 11:45 PST

Lint and type checks for repos full of old problems, from a fourth run, on Ben Shapiro's go after a retro of that run. Reviewed by a second Claude model and by Codex before merge.

- **New item 9 in Step 5, "Freeze old problems":** record today's lint and type problems in a baseline kept in git so only new ones fail; the baseline may only go down; lint after each edit and at commit, the full check in CI.
- **New reference, `references/code-checks.md`:** ESLint bulk suppressions and the flag partial runs need; a type-error count that may only fall, and what it does and doesn't promise; checks that fail when the checker didn't finish (no config, a bad exit, syntax or setup errors, a missing baseline, a sudden drop); protecting the baselines; commit checks that report rather than rewrite and install scripts that don't break the deploy build; which hooks folder git really uses; repo copies (worktrees); measuring a formatter against open branches; telling merge-blocking apart from deploy-blocking; failures to test.
- **Five new gaps in Step 3:** checks switched off because the old code fails them; a check that passes without checking; install scripts the deploy build can't run; repo copies that confuse the tools; nothing can block a merge.
- **Step 1** counts today's problems without changing the repo, checks that each check runs somewhere, reads what the deploy build runs on install, and checks which hooks folder git uses. **Step 2** says a plan without required checks can't meet L1. **Step 5** adds new protected paths last and says which edits will ask. **Step 6** tests the ways a counting check could pass without checking. **Step 7**'s README lists the edits that now ask.
- **Description** shortened from 1,233 to about 1,000 characters, with a trigger for lint and type errors.
- **New test case** `old-problems-no-checks`. First round, old and new versions on all four cases: new 22 of 22 statements, old 19 of 22, all three misses on the new case (the install script breaking the Docker build, the type check passing when its checker failed, and reformatting the whole repo). After the reviews the test repo and graders were corrected (a seventh grader added) and the case re-run: new 6 of 7, old 5 of 7. The new version's miss: it didn't say clearly that fixing an old problem must not block an edit or a commit. The test repo was given real type errors after that re-run, which has not been run again.

## v3.0 — 2026-12-08 13:30 PST

Renamed from preflight, and given an instructions check, on Ben Shapiro's go after a third run on a large web app.

- **New name.** "agent-ready" says the result in plain words ("is this repo agent-ready?"); "preflight" was a metaphor and nobody else used the skill yet. build-spec and done-check now point here.
- **Instructions check** (`references/instructions-check.md`): measure the always-loaded files, have one read-only reviewer per topic mark every line keep, correct, shorten, cut or move against the code, let the owner approve the cut list, then split what remains into path-scoped rules. On the third run the root file went from about 185,000 characters to under 20,000 and about 25 wrong lines were corrected.
- **Hard limit changed:** instruction files may now be changed, but only from a cut list the owner approved, and a move must lose no line.
- **New hard limit:** find out what a merge to the default branch sets off before saying anything about merging. On the third run, three docs-only merges each deployed production.
- **New gaps in Step 3:** an instruction file too big or no longer true; retired or old pinned AI models in workflows and scripts; helpers with more power than their job.
- **Scripts:** `scripts/inventory.mjs` (the Step 1 inventory: instruction file sizes and dead references, model names, secret-looking files by name, subagent tools, what a push to the default branch runs, worktrees) and `scripts/check-split.mjs` (no line lost, every `paths:` pattern matches), with 7 tests, each seen failing once with the script broken on purpose. On the third repo the inventory found a second retired model name and three tracked env files the hand audit had missed.
- **Push check:** `references/hook-patterns.md` gains the push-to-default-branch check that survived a second model's attempts to get around it, with its 35 cases.
- **What not to do:** don't trim on judgement alone; don't move a rule with no exceptions into a path-scoped file; don't call a lock finished until a second reviewer has tried to get around it.


## v2.2 — 2026-12-01 10:50 PST

Two small fixes from a review of v2.1, on Ben Shapiro's go.

- The misses log and checker scorecard now have one named home, `docs/current/agent-checks.md`, matching the filing skill's place for living documents. Without it, separate runs could start separate files and split the history the scorecard needs.
- The testing note now says to update it after a third repo; the second run is already recorded.

## v2.1 — 2026-11-30 22:05 PST

Correction to v2.0, on Ben Shapiro's request for a Codex review of the app change it described.

- v2.0 said the second repo's PR reviewer read its rules from the PR. It did not: the Claude GitHub Action already restores the root CLAUDE.md and .claude/ from the base branch on pull request events. The gap entry now says to read the reviewer's own code first and names the action's built-in restore; the one real leftover is a nested CLAUDE.md a PR adds.
- Fix item 6 now warns against copying files over PR-controlled paths or putting branch names into shell lines, and points to `pull_request_target` with read-only contents for checks that only read PR text.

## v2.0 — 2026-11-30 19:55 PST

Folded in the repo-wide half of a research brief on verifying agent work, instead of adding a separate skill. Directed by Ben Shapiro.

Decision: the per-task checks went to build-spec, the once-per-repo setup came here. The first number goes up because the gap list and the usual fix set now find and propose new things.

- Two new gaps: a reviewer or check that reads its rules from the change it judges, and no record of misses or of which checker findings were real.
- Three new items in the usual set: rules and scripts from the default branch, a receipts check shipped in observe mode, and a misses log plus checker scorecard.
- Second real run noted: a payments app whose PR reviewer read its rules from the PR.

## v1.0 — 2026-11-24 09:25 PST

New skill. It checks a codebase before an AI coding agent works in it and, on the owner's say-so, closes the gaps as a tested local patch. Two modes: Check (read what exists, score it on a five-rung ladder, list gaps worst first, stop) and Set up (also build the fixes on a private branch, prove each lock, hand over a patch and a one-page before and after). It never pushes, never opens secret files and never rewrites the owner's instruction files.

Built from one private trial on a marketing site on 2026-11-18, where most of the usual setup already existed and the real gaps were the permission mode, the shell route around an existing file lock, feedback that arrived only at commit time, and no gate on "done". That is why Step 1 is "read what is already there". Includes a worked tripwire and check hook as a reference. Not yet run on a second repo; the sandbox step is untested. No test cases for the skill itself yet.
On Ben's request.
