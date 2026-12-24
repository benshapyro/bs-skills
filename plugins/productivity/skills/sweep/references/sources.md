# Reading and checking each source

Read the sources in the config, by role. A configured source that fails, or returns fewer results than exist, is named under "Couldn't read"; never treat it as empty. A role the user doesn't have is not a failure and isn't mentioned.

Light sweeps read activity since the last sweep. Deep sweeps use each role's window below, plus every loop still open in the record. Open the item itself, not a preview or snippet.

| Role | Deep window | Look for | Counts as done when |
|---|---|---|---|
| Mail | 30 days | Threads where a person asked the user and the last message is theirs; promises the user made in sent mail; the user's asks with no reply after 3 working days; automated deadlines (failed payments, receipt requests, approvals waiting on the user) | The thing asked or promised happened, not just a reply about it |
| Chat | 14 days | Human-written messages that mention or ask the user; the user's own asks with no reply after 3 working days | The user answered in that thread, or the ask was met. A reaction counts only if the tool shows it was theirs |
| Calendar | 7 days back, 7 ahead | Past: action items. Ahead: unanswered invites, overlapping events, guests who haven't answered the user's own events, reminders the user set, meetings that need prep (the user organizes it, outside guests attend, or a note points to it) | The action is done or tracked; the invite has an answer |
| Tracker | 30 days | Items assigned to the user: overdue, untouched 30+ days, duplicates, a title that disagrees with its due date, work that shows finished elsewhere | The item's own finish line is met (see below) |
| Personal task list | open items | Items with a due date or someone waiting. Read the notes field: who's waiting often sits there. Undated goals are not loops | Done somewhere the sweep can see |
| Docs | 30 days | Comments assigned to the user, review requests | Resolved, or the user replied |
| Meeting notes | 14 days | Action items with a deliverable or a date, for the user or that the user gave others | Done or tracked somewhere the sweep can see |
| Agent work | 14 days | Questions an agent left the user, PRs waiting for their review or merge, work done with no tracker item | Answered, merged or closed; or the matching item exists |
| Time (deep, optional) | 7 days | Hours by project against the user's stated goals | Not a loop: one or two sentences on the biggest gap |

## Mail in practice

Search for mail marked important and not from the user, plus all sent mail in the window; skip receipts, alerts and newsletters unless they set a deadline. Page through every result; if a search stops at a cap, say so. Invites and calendar handovers belong to the Calendar role, so count them once.

## Meeting notes in practice

Several bots may record one meeting. Group copies by calendar event, prefer the note the user wrote, and flag owner conflicts instead of picking one. A later meeting on the same project replaces the earlier one's items. When notes and the calendar disagree on a date, the calendar wins and the conflict is reported.

## Evidence for a tracker change

Propose each change with its receipt:

- A PR linked to the item is merged and the item has no other finish line: propose done. Read PR state from the code host. Without it, a comment citing the merge commit counts; a commit message alone does not.
- The item says done means released, live or checked: wait for that, and propose a new due date if it has passed.
- The mail, message or doc the item was for has been sent or published: propose done.
- Work happened in a mapped workspace with no item: propose creating one, linking that work.
- Two items describe the same work: propose marking one a duplicate.
- Overdue, or a title and due date that disagree: propose the date fix and say why.
- Untouched for 30+ days with nothing elsewhere: ask about dropping it; never close it on age alone.

In a shared tracker, change only items assigned to the user, or items in projects they marked as theirs. Items the user created but doesn't own (often filed by their agents) are not theirs to clear.
