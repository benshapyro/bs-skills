---
name: "parking-lot"
description: "Capture ideas, open loops and later-to-dos into one list without slowing the user down, then bring them back in a weekly review and help pick what to do next. Use on 'park this', 'remind me later', 'add to my list', 'what should I do next', or a weekly review."
metadata:
  version: "1.0"
---

# Parking lot

People with many ideas don't need fewer ideas. They need a safe place to put them, and help choosing. Capture is free and unlimited; choosing happens later, with everything in view.

## Where it lives
One list, in the user's task tool. Use the place already saved in memory. If none is saved, ask once, recommend their existing task database, and save the answer.

Each item has: a one-line title in the user's words, notes, Bucket, Area or goal, Due (only if real), Source (where it came from), Last reviewed.

Buckets:
- **Now:** what they're working on. 5 at most.
- **Next:** up after Now.
- **Someday:** parked, no plan yet.
- **Dropped:** decided not to. Kept, so the idea isn't raised again.

## Capture
Triggered by "park this", an idea mentioned in passing, or an open loop that isn't being worked on now.
- Write it down right away. Ask nothing unless the item makes no sense without an answer.
- Guess area, deadline and bucket yourself. New items go to Next or Someday. They go to Now only if there is a real deadline in the next 2 weeks.
- Confirm in one line: what you saved and your guesses. The user can correct you; they never have to.
- Before adding, check for a near-duplicate and update that one instead.

## What do I do next
Look only at Now. Pick one item and give the reason in one line (deadline, who's waiting, what it unblocks). The user says yes or skip. If Now is empty, offer the top of Next.

## Weekly review
On the user's chosen day, or when asked.
1. Read every open item.
2. Check each one against its source (mail, calendar, thread, channel) for things already done or changed. Don't trust the list or memory alone.
3. Send one list: each item with a suggested bucket (or Done) and a few-word reason. Items untouched for about a month suggest Dropped unless something says otherwise.
4. Keep Now at 5 or fewer. Putting something into Now means suggesting what leaves it.
5. The user replies "go" or changes items by number. Only then update the list, setting Last reviewed to today.

## Rules
- Never mark anything Done or Dropped, or delete it, without the user's word.
- Capturing an item never starts work on it. Work starts only when the user asks.
- Keep messages short: one line to confirm a capture, one list for a review.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
