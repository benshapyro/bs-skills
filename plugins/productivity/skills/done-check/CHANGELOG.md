# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v1.1 — 2026-12-08 13:30 PST

preflight was renamed agent-ready (its v3.0), on Ben Shapiro's go; the description now points whole-repo checks there.


## v1.0 — 2026-12-01 10:20 PST

New skill, built from the claim-check draft of Nov 30 on Ben Shapiro's go. Ben chose the name done-check.

Decision: one skill for work that isn't code, separate from build-spec. Options: fold research checking into build-spec's light mode, one combined skill, or a separate non-code skill. Reason: build-spec's tools (ready-check script, turn caps, start command) are for coding runs and its description won't load for research or written work, which is where checking is needed most. Name: kept build-spec (other skills reference it); not "verify", which clashes with Claude Code's built-in /verify.

- New "Before the work" step: a finish line and the receipts to bring back, written before the work starts, and a named checker who isn't the maker.
- Checking half carried over from claim-check: split into claims, five fixed yes/no questions, five verdicts, count per claim, handoff check (did every finding reach the report?).
- Tested before release (as claim-check) on one section of the research doc "Verifying agents' work" (16 claims, 5 sources) by an agent that hadn't written it: 1 contradicted and 4 partly supported claims, all real; the doc was fixed. That test added the exact-wording, same-people and refetch checks.
- Built on four research findings: check receipts not reports; ask small fixed yes/no questions instead of "is this good?"; keep maker and checker separate; compare a checker with a person's verdicts before trusting it.
