# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v5.2 — 2026-12-24 14:34 PST

filing was renamed project-filing, on Ben's go (Dec 24); the line that names it follows.

## v5.1 — 2026-12-08 13:30 PST

preflight was renamed agent-ready (its v3.0), on Ben Shapiro's go; the description now points repo-wide checks there.


## v5.0 — 2026-12-01 10:30 PST

Code only again, plus two fixes from a review of v4.0. Directed by Ben Shapiro.

Decision: send work that isn't code to a new done-check skill instead of covering it here. Options: keep research checking in this skill's finish-line level, one combined skill, or a separate skill. Reason: this skill's tools (ready check, turn caps, start command) fit coding runs, and its description rarely loads for research or written work. The first number goes up because a v4.0 spec now fails the ready check until it adds two fields.

- Description points research, writing and other non-code work to done-check; the research finish-line example is gone.
- The template's agent rule now allows three tries before stopping, matching "Proof and the checker". It said stop at once, and an unattended run follows the template.
- Done when gains **Receipts** and **Checked by**, named to match preflight's PR template. The ready check requires both, for briefs too; three new test cases, each seen failing before the checker changed.

## v4.0 — 2026-11-30 19:55 PST

Folded in the per-task half of a research brief on verifying agent work, instead of adding a separate skill. Directed by Ben Shapiro.

Decision: merge into build-spec and preflight rather than ship a new verify-agent-work skill. Options: a separate skill, one merged skill, or each half where the work already happens. Reason: defining done before the work and judging a finished run were already this skill's job, so a third skill would overlap. The first number goes up because a one-request job now gets a finish line instead of nothing.

- One plain request now gets a finish line: one checkable sentence and the proof to bring back. New "Finish line" row in the sizing table.
- New section, **Proof and the checker**: receipts not a report, a different checker that gathers its own evidence and reads receipts before the summary, yes/no checks written before the build, a three-try cap, and a read-back for approvals passed between agents.
- The handover reply watches for a "done" with no receipts.
- Description now covers small jobs and points repo-wide checks to preflight.

## v3.0 — 2026-11-23 23:20 PST

Five changes from a trial that gave the same four jobs to this skill and four other toolsets. Directed by Ben Shapiro.

Decision: add a required spec section instead of leaving it to judgment. Options: a line of advice in SKILL.md, or a section the ready check enforces. Reason: on the largest job, three of five builds left an existing safety check pointed at the old data path, and advice alone gets skipped. The first number goes up because a spec written for v2.0 now fails the ready check until the section is added.

- New required section, **Rules that must still hold**: each check that works today and that the change could route around, the new path it must cover, and a test through the whole run. The ready check wants a filled row or "None found:" with what was searched. Four new test cases, each seen failing before the checker changed.
- The closing conversation asks which existing checks the change could route around, after looking in the code.
- A third pre-handover step for specs that change existing behavior: a bypass reader with one question.
- Two default agent rules in the template: write each piece's check before its code (it must still be seen failing against working code), and on a fix run reproduce the fault and name its cause first.
- The start command ends by listing every requirement that is not built, and the review compares requirements with the diff. In the trial no build said what it had left out.

## v2.1 — 2026-11-23 14:20 PST

The spec's place in a repository is named (`docs/work/<topic>/`, beside its PRD), matching the filing skill. On Ben's request.

## v2.0 — 2026-11-10 23:55 PST

Rewritten from scratch by an agent that never saw any earlier version, working only from a plain description of what the skill must do. Directed by Ben Shapiro.

Decision: rebuild instead of editing. Options: keep v1.1, or edit it. Reason: v1.1 was edited down from skills written at a former employer, so its text and design carried over; a rebuild makes the skill fully Ben's own.

- Shares no wording with any earlier version (0% of 8-word runs), and an independent comparison rated it clean against the former employer's copies.
- Tested blind on 12 invented scenarios against v1.1, the older launch-prep and no skill: 4.44 out of 5, against 4.27, 4.02 and 3.54. Replies are about 27% shorter than v1.1's.
- Smaller: five files and about 4,100 words, against about 9,800 in v1.1's 13 files. The readiness checker is now `scripts/ready_check.py`; it reads the actual start command and requires a cap the tool enforces.
- Known gaps: less help making checks pass-or-fail when output varies; the hand-over reply doesn't gather the assumptions it made into one list; no screen-states checklist; no pointer to code review before merge.
