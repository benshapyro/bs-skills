# Reading and checking each source

Read the sources in the config, by role. A configured source that fails is named under "Couldn't read"; never treat it as empty. A role the user doesn't have is not a failure and isn't mentioned.

Light sweeps read activity since the last sweep. Deep sweeps read the last 30 days plus every loop still open in the record. Open the item itself, not a preview or snippet.

| Role | Look for | Counts as done when |
|---|---|---|
| Mail | Threads where someone asked the user and the last message is theirs; threads where the user asked and nobody replied after 3 working days | Someone replied (check sent mail and the whole thread) |
| Chat | Mentions and direct questions with no reply or reaction from the user | The user answered or reacted in that thread |
| Calendar | Past 7 days: action items from meetings. Next 7 days: unanswered invites, meetings that need prep | The action is done or tracked somewhere the sweep can see; the invite has an answer |
| Tracker | Items assigned to or created by the user; in the user's own projects, items with no owner or no activity in 30+ days; items whose work shows as finished elsewhere | The item's state agrees with the evidence below |
| Docs | Comments assigned to the user, review requests | Resolved, or the user replied |
| Meeting notes | Action items for the user, or that the user gave others | Done or tracked somewhere the sweep can see |
| Agent work | Questions an agent left the user, PRs waiting for their review or merge, work done with no tracker item | Answered, merged or closed; or the matching item exists |
| Time (deep, optional) | Hours by project against the user's stated goals | Not a loop: one or two sentences on the biggest gap |

## Evidence for a tracker change

Propose each change with its receipt:

- A PR linked to the item is merged: propose done. A commit message alone is not enough.
- The mail, message or doc the item was for has been sent or published: propose done.
- Work happened in a mapped workspace with no item: propose creating one, linking that work.
- An item in the user's own project has no owner: propose the likeliest owner, with the reason.
- An item untouched for 30+ days with nothing elsewhere: ask about dropping it; never close it on age alone.

In a shared tracker, change only items the user owns or created, or items in projects they marked as theirs.
