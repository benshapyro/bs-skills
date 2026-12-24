---
name: "parking-lot"
description: "Capture ideas and later-to-dos into one list without slowing the user down, then bring them back in a weekly review and help pick what to do next. Use on 'park this', 'add to my list', 'save this for later', 'someday I want to', 'what should I do next', or a weekly review of ideas. Not for what the user owes others or is waiting on from them (sweep)."
metadata:
  version: "2.0"
---

# Parking lot

People with many ideas don't need fewer ideas. They need a safe place to put them, and help choosing. Capture is free and unlimited; choosing happens later, with everything in view.

## Setup
If you don't know where the list lives, run `references/setup.md`. If the user is mid-thought, take the item first and set up after.

## The list
One list. Each item has: a one-line title in the user's words, notes, Bucket, Area (optional), Due (only if real), Source (where it came from), Last reviewed. `references/list-formats.md` shows how these fit a task tool or a plain file.

Buckets:
- **Now:** what they're working on. 5 at most, unless the user set another limit.
- **Next:** up after Now.
- **Someday:** parked, no plan yet.
- **Dropped:** decided not to. Kept, so the idea isn't raised again.
- **Done:** finished. Marked complete in the tool, or moved to Done in a file.

## Capture
- When the user asks to park something, write it down right away. Ask nothing unless the item makes no sense without an answer.
- When an idea comes up in passing, offer in one line ("Park that?"). Save it without asking only if the user has said to.
- Guess area, deadline and bucket yourself, and set Last reviewed to today. New items go to Next or Someday. They go to Now only if there is a real deadline in the next 2 weeks.
- Confirm in one line: what you saved and your guesses. The user can correct you; they never have to.
- Before adding, check for a near-duplicate and update that one instead.
- Something owed to or by another person: park it as usual, and if the sweep skill is installed, add in the confirm line that sweep tracks that kind.
- Parking sets no reminder, apart from any the tool attaches to a Due date. For a nudge at a set time, point them to their reminder tool.

## What do I do next
Look only at Now. Pick one item and give the reason in one line (deadline, who's waiting, what it unblocks). The user says yes or skip. If Now is empty, pick from Next the same way; a yes moves it to Now.

## Weekly review
When asked, or when the user's own scheduler (a routine or cron) runs it on their review day. This skill never schedules itself.
1. Read every open item.
2. Check each one against its source, where you can reach it, for things already done or changed. If a source that could have changed can't be reached, mark the item "couldn't check". Don't trust the list or memory alone.
3. Send one list: each item with a suggested bucket (or Done) and a few-word reason. Items untouched for about a month suggest Dropped unless something says otherwise.
4. Keep Now within its limit. Putting something into Now means suggesting what leaves it.
5. The user replies "go" or changes items by number. Only then update the list, setting Last reviewed to today.

## Rules
- Never mark anything Done or Dropped, or delete it, without the user's word.
- Capturing an item never starts work on it. Work starts only when the user asks.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
