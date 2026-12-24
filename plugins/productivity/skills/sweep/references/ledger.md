# The record

One plain-text file the sweep owns, next to its config. It remembers what was raised and what the user decided. Read it at the start of every sweep; write it at the end.

## Format

```markdown
# Sweep record
Last light sweep: 2026-12-10 08:30 (read: mail, chat, calendar, Linear)
Last deep sweep: 2026-12-04 15:00 (couldn't read: Slack)

## venue-reply
- Loop: Reply to Dana about the venue
- Kind: owed by user
- Sources: mail thread (link)
- Owner: user | Next step: send the reply | Date: 2026-12-12
- Done means: Dana has an answer
- State: open | Last checked: 2026-12-10
- First seen: 2026-12-08 | Last raised: 2026-12-09 | Raised: 1 | Next raise: 2026-12-12
- Snoozed until: none | Decision: none
```

- **id:** short and stable; it stays when the title changes.
- **State:** open, waiting on the user's decision, snoozed, done or dropped. The sweep marks a loop done itself when its source shows it done (the receipt goes in Sources). Dropped needs the user's word.
- **Decision:** the user's words and the date ("drop, not needed", Dec 10).

## When to raise a loop again

Raise it when any of these is true; otherwise leave it out of the report:

- its source changed since the last raise;
- its date or deadline is within 48 hours;
- today is on or after its next raise date.

After each raise, set the next raise further out: 1, 3, 7, then 14 days. After the third raise with no action, ask once: do it, wait, or drop? Until the user answers, the loop is "waiting on your decision": it leaves the daily list but stays in each deep sweep's count, and it is never dropped without their word.

## Keeping it small

Remove done loops 30 days after they closed. Keep dropped loops 90 days so they aren't raised again, unless their source changes. If the file passes about 200 loops, say so in the report.
