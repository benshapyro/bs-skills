# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v2.0 — 2026-12-10 16:05 PST

Made it work for anyone, not only Ben's setup, on Ben's ask ("parking lot should be built for everyone too").
- First-run setup (`references/setup.md`): two questions, where the list lives and the review day. A plain `parking-lot.md` file is offered when there is no task tool.
- Settings go in memory if it exists, otherwise at the top of the list itself.
- `references/list-formats.md`: how the fields fit a tool with custom fields, one without, or a plain file.
- The weekly review checks only sources it can reach and marks the rest "couldn't check". "Thread" and "channel" (Claude Duet words) are gone.
- Added a Done bucket, which the review already suggested. Capture sets Last reviewed, so "untouched for a month" has a date to count from.
- Area is optional. Ideas mentioned in passing get a one-line "Park that?" unless the user says to save them.
- Narrowed to ideas and later-to-dos: open loops with other people belong to the new sweep skill. "Remind me later" is no longer a trigger; parking sets no reminder.

Decision: sweep and parking-lot reuse the same wording for the few setup lines they share, with no shared file. Options: one shared file in the plugin; a copy in each with a test that they match. Reason: only about 5 lines overlap, and a shared file meant changing the sweep PR and reading across skill folders, untested. Ben's pick, Dec 10.

Checked by a fresh agent that hadn't written it. Fixes from that check: Done bucket; Last reviewed set at capture; "what next" picks from Next when Now is empty; a file defaults to `~/parking-lot.md`, not a code repo; what to do with nowhere to write.

## v1.0 — 2026-11-30 20:40 PST

Initial skill for capturing ideas and open loops into one list with buckets (Now, Next, Someday, Dropped), a weekly review that checks each item against its source, and a one-pick answer to "what should I do next". Saved to Ben's claude.ai skills on Nov 30 and added here on Ben's request.

Decision: no cap on the list, but Now holds 5 at most. Options: cap the list; no limits at all. Reason: Ben didn't want to stop anyone dumping ideas, but said it is hard to pick what to do next, so the limit sits on Now instead.
