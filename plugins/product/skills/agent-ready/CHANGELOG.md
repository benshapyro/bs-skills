# Changelog

A record of every change to this skill, most recent first.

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
