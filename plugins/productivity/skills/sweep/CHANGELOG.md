# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v1.1 — 2026-12-10 16:20 PST

Fixes from the first real sweep, a read-only deep run over Ben Shapiro's mail, calendar, meeting notes, Linear, a personal task list, Slack public channels and agent tasks on Dec 10. On Ben's go ("Make v1.1").

- Owed by the user now includes their own promises and automated deadlines. The test nearly missed a write-up the user had promised by Monday.
- A "will do" reply or a reaction closes nothing; an item's own finish line (released, live) beats a merged PR; agent posts from the user's account aren't the user's replies.
- The merge step settles one reader's "Can't tell" against the other sources.
- Per-role windows replace one 30-day window; new rules for mail volume, meeting-note duplicates and date conflicts, calendar prep and clashes, overdue items, duplicates, and personal task lists.
- Trackers: assigned items by default (agent-filed items the user only created flooded the list); PR state comes from the code host, with a merge-commit comment as the fallback.
- Setup asks about channels shared with outside people and about agents that post as the user. Never copy a password or code; report that one was exposed.

## v1.0 — 2026-12-10 15:50 PST

New skill, on Ben Shapiro's go, from the design doc "Sweep skill: design draft" (Dec 3). It finds open loops across a person's tools, checks each at its source, drafts replies and lines up tracker clean-ups for one "go". Built for anyone, not one person's setup.

Research behind it: the GTD weekly review, Anthropic's productivity update skill, two open chief-of-staff skills, Superhuman's auto reminders and drafts, stale-bot criticism, and a paper on levels of agent autonomy. None checked an item's real state at its source before acting, across every system, with per-action permissions and a memory of what it already raised.

Decisions, all Ben's on Dec 10:
- What it does without asking: saves drafts unsent; every other change waits in one batch for "go". Options: report only; also make tracker changes itself when it has proof. Reason: Claude does reversible work, the user reviews.
- How often: a light daily pass plus a deep weekly pass, in one skill. Options: weekly only; on demand only. Reason: daily catches what's due soon and stays silent when nothing is new.
- Where its record lives: its own small file, placed at setup. Options: items in the user's task tool; no record. Reason: the record is what stops repeat nagging, and it shouldn't live in a tool the sweep is checking.
- Next to parking-lot: separate skills. The sweep owns owed items and out-of-sync records; ideas go to parking-lot. Options: the sweep also reviews ideas; merge both. Reason: each instruction in one place.

Checked before release by a fresh agent that hadn't written it. Fixes from that check: a blanket "go" never covers a send (each send needs its own yes with the text shown); the first sweep changes nothing but its own record; a loop asked about three times waits for the user instead of going silent; a commit message alone no longer counts as proof an item is done; setup allows "no tracker"; shared trackers change only the user's own items; the record lives somewhere private; rules that were stated twice now live in one place.
