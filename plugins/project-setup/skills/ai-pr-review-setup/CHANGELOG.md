# Changelog

A record of every change to this skill, most recent first.

## 1.1 — 2026-12-13

Step 3 now asks for one written severity scale in the repo that every reviewer reads (the Claude reviewer through the house rules, any second reviewer through its prompt), with what High, Medium and Low mean, real examples per level, and what blocks in each review round. From a review of a client project whose scale lived only in an agent's chat instructions: its High required "reachable in normal use", so a missing permission check could pass as Medium; Medium had no examples, so ratings drifted; and a scheduled job that could exhaust the server's memory was rated Medium. The fix rule (round 1 fixes every High and Medium the PR introduced, later rounds block only on Highs, existing problems are filed) assumes agents do the fixing, so fixes are cheap but every round costs a review.
On Ben's request.

## 1.0 — 2026-11-13

Built from the automatic PR review set up, tuned and tested on one of Ben's repos on 2026-11-12, so the method can be reused on any project. It carries the method and the tests rather than fixed settings, because the Claude GitHub Action changes often: read current docs, survey the project, tune what the installer left, add a diff-only review for later pushes, merge before testing, and prove it with a three-push planted-fault test. Includes the tested push-review instruction, planted faults by stack, the tuned workflows as an example with versions removed, a script that checks workflow files against the checklist, and three test cases. Dry-run on three unlike cases with and without the skill: every check passed with it, 63% without. A 20-query trigger test found no false triggers but only about one in three should-trigger queries fired, and five rounds of rewriting the description didn't improve that, so the original description was kept. Not yet run end to end on a second real repo.
On Ben's request.
