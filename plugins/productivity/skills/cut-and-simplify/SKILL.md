---
name: "cut-and-simplify"
description: "Runs Elon Musk's five-step algorithm (question, delete, simplify, speed up, automate last) on a plan, process, setup or proposed addition, and ends with a Keep / Cut / Simplify table and a verdict. Use when the user asks whether to add, build, buy or automate something (a tool, app, subscription, routine, channel, process, report or skill), asks to cut or simplify a process, setup or plan, or says elon, Elon's algorithm or what would Elon do. Not for capturing an idea (parking-lot), a task or issue the user asked for (their tracker's skill), open loops (sweep), editing text (say-less-but-more), or deciding whether a product is worth building (prd)."
metadata:
  version: "1.1"
---

# Cut and simplify

Clutter costs focus, so every part has to earn its place. The steps are Elon Musk's five-step algorithm. This skill recommends; it never removes anything itself. What may be done without asking is the host's rules, not this skill's.

## The 5 steps, in this order

1. **Question every requirement.** Name who wants each part and why, not "the business" or "best practice". Ask whether that reason is still true. When the user is the only owner, ask what they would lose if it went. A requirement from a smart person still gets the question.
2. **Delete.** Mark every part, step, tool or approval that can go. Prefer extending something that already exists over adding something new. If you cut nothing, say why each part stays.
3. **Simplify.** Only now make what's left simpler. Don't polish a part that should have been cut.
4. **Speed up.** Shorten each remaining step, only after steps 1 to 3.
5. **Automate last.** Automate only what has been questioned, cut and simplified.

Never recommend dropping a safety check, approval, test or legal step just to make things simpler. If one looks unneeded, flag it for the user to decide.

## Before adding something new

Check first whether something that already exists can do the job: a scheduled task, tool, channel, project, list or skill. It usually can. A new notification is worth it only for real emergencies or things due within hours.

## How to show it

A short table: Part | Who wants it, and why | Keep / Cut / Simplify | Change.

Then one line: the verdict (**Do it**, **Fold into something existing**, or **Don't**) and the reason. Mark anything the user needs to decide. Plain words, short lines.

## Common mistakes

- Automating or speeding up a step that should have been cut, such as building a new scheduled task when an existing one could do the job.
- Adding a new place to check instead of using one that already exists.
- Skipping step 1 because the user asked for it: still ask who it's for and whether that's still true.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
