---
name: "lessons-log"
description: "Keeps a log of lessons and insights learned while researching, designing, building and testing, in a Claude Doc. Use when asked to log a lesson, start, tidy or harvest a lessons log or build log, or when a piece of work finishes and something worth telling happened, even if nobody says 'log'."
metadata:
  version: "2.1"
---

# Lessons log

Keeps one living log of what the work taught, so it can become posts, talks, demos and portfolio pieces later. The owner reads it to find material, so a few strong entries beat a complete record.

It works at two speeds. **Capture** writes a lesson down as it happens, while the numbers and reasons are fresh. **Curate** later merges, promotes and summarizes.

Put a captured lesson in the log's Inbox right away, not only in a chat reply. Lessons that were only offered in chat got lost. The owner keeps or cuts them in the log.

## The bar

**Would it change what someone does on a different project, and would it surprise them?** It also needs evidence.

- *Different project* rules out facts that only matter here.
- *Surprise* rules out advice that's true but obvious. Judge it for at least one audience the owner writes for, such as students, practitioners or executives. What's obvious to one can be news to another, so note who it's for.
- *Evidence* rules out opinions. A promising idea with nothing measured yet can go in, marked "Idea".

Two examples:

- **In:** an AI grader can score well overall while every mistake leans the same way. The average hides it, and anyone who uses AI to grade things could be caught by it.
- **Out:** a tool was signed in to the wrong account. It mattered that day, but "check your account" surprises no one.

Good places to look: a result that overturned a guess, a surprise, the owner overruling Claude, Claude catching its own stale assumption, or the same fix working across many cases. These are places to look, not reasons to log. The bar still decides, and most work produces nothing to log.

A project's handover notes record lessons for fixing how the work is done. This log keeps the ones worth telling. One lesson can be both.

## Find the bigger lesson

For each candidate, work out:

1. What looked true?
2. What was really going on, and why?
3. What fixed it, and has the fix been tested?
4. Where else would this happen?
5. What is this an example of?

The answers usually hold the lesson. The event itself is only the example. If question 4 has no answer, it's probably a local fix and doesn't belong here.

Use question 5 to connect entries. When a new one is an example of something already in the log, say so and strengthen that lesson. When two or more point the same way, write the bigger lesson above them, with the entries as its evidence. Suggest it to the owner as soon as you see it, because one well-supported idea makes a better piece than several small ones. Say so when the bigger idea is already well known; then the examples are what's new.

Don't force it. An entry can stand alone.

## When to run

- **Asked:** "log this", "anything here for the log?", a doc comment pointing at a passage, "start a lessons log" (or "build log"), "tidy the log", "harvest".
- **A piece of work finishes:** a PR merges, a test run reports, a research question is answered, a design is signed off. Look back over it.
- **Mid-work:** something clears the bar. Capture it and mention it in one line.

## Find the log

Look for its link where the project keeps standing facts: project memory, the project instructions, or a `Lessons log:` line in CLAUDE.md or AGENTS.md. Older projects may call it a build log (`Build log:`); use that one and leave its name alone. If there's none, ask once whether to start one. In a one-off chat, offer to keep the rows in the reply instead.

## Capture

1. Read the log as it stands. The owner edits it too.
2. Look for the same point in other words. If it's there, add the new evidence to that entry, because one deep entry is worth more than two thin ones.
3. Otherwise add it at the top of the Inbox.
4. Tell the owner in one line what you added or strengthened.

If you can't reach the log, say so and put the full entry in the reply, so it isn't lost silently.

**One writer per log.** When several threads or workers share a project, one of them writes, normally the coordinator. Otherwise edits overwrite each other and the same lesson lands twice. The others send what happened and the evidence.

## Entry format

| Column | What goes in it |
| --- | --- |
| Date | The day it happened |
| Lesson | The point as one short claim |
| What happened | What looked true, what was really going on, why, and the fix. Short enough to skim, complete enough for someone who wasn't there. Use real numbers and explain any jargon |
| Where else it applies | Other situations where this would happen |
| Who it's for | The audiences who would find it useful and new |
| Evidence | Links to the source: a PR, a run, a doc, a conversation |
| Strength | Strong (carries a piece alone), Supporting (evidence inside a stronger piece) or Idea (nothing measured yet). Claude suggests, the owner decides |
| Used | "Not yet", or where it was used. The owner fills this in |

If a fix hasn't been tested, say it's still open, and update the entry when the result is in. A lesson built on an unproven fix can turn out to be wrong.

## Curate

Run when asked. Suggest it when the Inbox is getting hard to skim.

- Go through the Inbox with the owner: keep, merge or cut. Kept entries move to Lessons. Cutting is their call.
- Look across all the entries for bigger lessons that weren't visible one at a time.
- Check entries marked open and update the ones with results.
- Update Content ideas: what each piece could be, who it's for, and the entries behind it.
- Close with what changed and which one or two entries are ready to use.

## Start

Create the log as a Claude Doc titled "<Project> lessons log", save its link where the project keeps standing facts, and tell the owner where. Offer a Harvest.

Sections, top to bottom, with the most useful first:

1. **Bigger lessons.** Each with a short explanation, its examples and where else it applies.
2. **How this log works.** What it's for, the bar, who writes, and what the owner decides.
3. **Inbox.** New entries, newest first.
4. **Lessons.** Kept entries, newest first.
5. **Content ideas.**
6. **Sources read.** What a Harvest covered.

Add a section only when there's something to put in it. Keep one log per project unless the owner asks otherwise.

An existing log can keep its old layout. Move it to this one at the next Curate if the owner wants that.

## Harvest

A one-time read of the past, asked for first because it can be long. Go through conversations, commits, PRs, issues and docs. Merge near-duplicates before writing, hold everything to the bar, and add entries in small batches. Record what was read in Sources read, so nothing is read twice.

## Hard rules

- Never invent a number, link, date or piece of evidence.
- Never include secrets, or name private people, clients or other users. The log may become public.
- Never overwrite the owner's edits or their Strength and Used calls.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
