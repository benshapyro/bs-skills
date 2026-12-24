# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v1.0 — 2026-12-10 PST

Initial skill: a three-stage annual review (look back; audit and goals; plan), a 20-minute check-in mode, and grading of last year's goals from last year's file. Built from a spec Ben confirmed in an interview on Dec 10, 2026, starting from a year-end template he used years ago, rewritten in new words.

Decisions (full log kept with the spec):
- Three sittings by default, saved after every step. Options: one sitting. Reason: long reviews take hours and the last parts get dropped.
- Write first for the look-back, live questions for the audit and goals. Options: all live; all write-then-debrief. Reason: free writing gives longer lists; pushback helps goals.
- 1 to 7 scale plus a separate importance tag. Options: 1 to 6, 0 to 10, weighted scores. Reason: scales with a midpoint are more reliable; weighting adds nothing.
- At most 5 goals, each an end result plus a weekly habit, with an if-then plan and a first step. Options: strict SMART goals; free form. Reason: if-then plans have the strongest evidence; heavy structure did no better.
- One private file per year, nothing saved to Claude's memory, ask before reading each source. Options: Claude memory; read everything connected. Reason: people stay in control of a year of personal material.

Tested before release with 14 role-played sessions by invented people (first-timer resuming mid-stage, no tools, zero goals, returning person with last year's file, check-ins, a July run with a period change, goal overload with an extreme weight target, crisis signals in stages 1 and 3, privacy with calendar, photos and email connected, and memory requests). Fixes from those tests are folded into v1.0.

Memory offer added at Ben's request (Dec 10): once at the end of stage 3, Claude offers to save three or four short lines (where the file is, each goal, the next check-in) and saves only after a yes; check-ins offer to update a changed goal line. Never low points, health details, scores or other people.
