# Decision record template

Use the project's decision folder or `docs/decisions/YYYY-MM-DD-topic.md`. Leave approval waiting until the owner reviews and approves the exact text. For a reversal, link the predecessor in the proposal. Keep the old rule active until the replacement is approved and active, then update only the old status and replacement link.

Copy the block below. Keep each part to a few lines.

```markdown
---
status: proposed
parent: none
---

# <Decision, as a short statement>

Date: YYYY-MM-DD · Decided by: <who> · Approved: waiting

## Problem
<What forced a choice, in two or three sentences.>

## Decision
<What was chosen and why. Link prior records and supporting evidence if relevant.>

## Options turned down
- <Which option and why it was declined, or "Unknown" if undocumented>

## What it changes
- Easier: <...>
- Harder: <...>

## How to check
<An existing check, a suggested automated test, or what a person should review.>
```

## Example (made up)

```markdown
---
status: active
parent: docs/work/booking-page/PRD.md
---

# Store all booking times in UTC

Date: 2026-11-12 · Decided by: the site owner · Approved: site owner, 2026-11-12

## Problem
Bookings made near midnight showed on the wrong day for customers in other time zones, and the database held a mix of local and UTC times.

## Decision
Every time is stored in UTC and converted to the customer's time zone only when shown.

## Options turned down
- Store local time plus a zone name: every report would need converting, and two old reports already got it wrong.
- Leave it and fix the display only: the mixed data would keep causing the same bug.

## What it changes
- Easier: reports, reminders and comparing times across zones.
- Harder: anyone reading the database directly sees UTC, not local time.

## How to check
Suggested test — save the same instant from two time zones and confirm both database values match.
```

## Amendment example (made up)

Added at the end of the record above, months later:

```markdown
## Amendment, 2027-02-03: recurring bookings

*Status: proposed. Approved: waiting.*

**Problem.** Weekly classes repeat at the same local time, which moves in UTC when clocks change.
**Decision.** A recurring booking also stores its zone name, and each repeat is worked out from local time. One-off bookings stay as they are.
**What it changes.** Harder: the reminder job must read the zone for repeats.
```
