---
name: "lessons-log"
description: "Writes lessons and insights from researching, designing, building and testing as Seeds in the Notion Writing Pipeline. Use when asked to log a lesson, start, tidy or harvest a lessons log or build log, or when a piece of work finishes and something worth telling happened, even if nobody says 'log'."
metadata:
  version: "4.0"
---

# Lessons log

Keeps one living log of what the work taught, so it can become posts, talks, demos and portfolio pieces later. That log is the Notion Writing Pipeline. A few strong seeds beat a complete record.

Write a Seed so another agent can draft from it without this conversation. Do not create a Claude Doc lessons log, and do not add entries to an existing one. Claude Doc logs already in a project are left as they are; they are no longer written to. Copying their entries into the pipeline is a separate cleanup, only when asked.

It works at two speeds. **Capture** writes a lesson down as it happens, while the numbers and reasons are fresh. **Tidy** later groups related seeds. Put a captured lesson in the pipeline right away, not only in a chat reply. Lessons that were only offered in chat got lost.

Writing Pipeline: [database](https://app.notion.com/p/95a6282b67df498cb0fb5ef3f8a9fb5c), data source `collection://08d0768e-a547-4933-9f52-72bd60d41a79`. Other threads write here too, so search it before you add a row. Stage stays Seed.

## The bar

**Would it change what someone does on a different project, and would it surprise them?** It also needs evidence.

- *Different project* rules out facts that only matter here.
- *Surprise* rules out advice that's true but obvious. Judge it for at least one audience the owner writes for, such as students, practitioners or executives. What's obvious to one can be news to another, so note who it's for.
- *Evidence* rules out opinions. A promising idea with nothing measured yet can go in, marked "Idea" on the page.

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

Use question 5 to connect seeds. When a new one is an example of something already in the pipeline, add the evidence to that seed, or set Part of. When two or more point the same way, suggest the bigger lesson to the owner as soon as you see it, because one well-supported idea makes a better piece than several small ones. Group them with Part of and Role; don't merge or archive the existing seeds. Say so when the bigger idea is already well known; then the examples are what's new.

Don't force it. A seed can stand alone.

## When to run

- **Asked:** "log this", "anything here for the log?", a doc comment pointing at a passage, "start a lessons log" (or "build log"), "tidy the log", "harvest".
- **A piece of work finishes:** a PR merges, a test run reports, a research question is answered, a design is signed off. Look back over it.
- **Mid-work:** something clears the bar. Capture it and mention it in one line.

If asked to start a lessons log, the pipeline is it. Don't create a Claude Doc. Offer a Harvest into the pipeline.

A `Lessons log:` or `Build log:` link in project instructions is an old Claude Doc. Leave it. Don't write to it.

## Capture

1. Search titles, arguments and pages for the same point in other words.
2. **Same point already there:** add the new evidence to that seed's page, and leave the rest of the page as it is. Don't start another row. Don't change Stage, Role or Merge into.
3. **Evidence for, or another part of, an existing seed:** add a Seed, set **Part of** to that seed, and set **Role** to Evidence (it backs the main point) or Related part (another angle on the same topic).
4. **Otherwise:** add a Seed. Leave Role empty, or set Main point only if at least one other seed is grouped under it. Don't set Main point on a seed with nothing under it. Leave Part of empty.
5. Leave **Merge into** unused. Never merge or archive a seed unless the owner asks.
6. Tell the owner in one line what you added or strengthened, with the seed link.

**Includes** fills itself from Part of. Don't set it, and don't re-parent seeds already in the pipeline.

If you can't reach the pipeline, say so and put the full seed in the reply, so it isn't lost silently.

**One writer.** When several threads or workers share a project, one of them writes, normally the coordinator. The others send what happened and the evidence. Search anyway: other projects write to the same pipeline.

If a fix hasn't been tested, say it's still open on the page, and update the seed when the result is in. A lesson built on an unproven fix can turn out to be wrong.

## Seed

Fill these when you create a row. Use only the option names here. Leave a field blank when it isn't known; don't guess.

| Field | What goes in it |
| --- | --- |
| Working title | A title a reader would open |
| Argument | The point in one sentence |
| Source notes | Enough that the next agent can work: the facts, conversation, channel, log row, file or PR, with a link they can open. A vault path alone is not enough if they cannot open it |
| Audience | AI builders, Execs and operators, and/or Young professionals, when known |
| Lens | AI at work, or Human line elsewhere, when known |
| Format | X post, LinkedIn post, and/or Essay, when known |
| Anonymize clients | On when the story uses a client or Cadre. Names and identifying details stay out of the seed either way |
| Role | Evidence or Related part when grouped; Main point only if something sits under it; otherwise leave empty |
| Part of | The main seed this one belongs under, when Role is Evidence or Related part |

### On the page

A later agent will read only this page, so include all of:

- What happened, with real numbers. Cover what looked true, what was really going on, why, the fix, and where else it applies
- Ben's own words, quoted, or a note that it is not in his words yet. Don't invent a quote
- Where it came from: conversation, channel, log row, file or PR
- The date it happened
- Which agent captured it
- Caveats: small sample, unchecked, still open, Idea, or anything else that would change how hard someone should lean on it

The hard rules apply here too.

## Tidy

Run when asked. Suggest it when related seeds are getting hard to see as one idea.

- Look across seeds for bigger lessons that weren't visible one at a time.
- Check seeds marked open and update the ones with results.
- Suggest grouping with Part of and Role. Don't merge or archive to tidy.
- Close with what changed and which one or two seeds are ready to use.

## Harvest

A one-time read of the past, asked for first because it can be long. Go through conversations, commits, PRs, issues and docs. Merge near-duplicates in your head before writing, hold everything to the bar, and add seeds in small batches. In the reply, record what was read, so nothing is read twice. Don't copy an existing Claude Doc log into the pipeline unless asked.

## Hard rules

- Never invent a number, link, date or piece of evidence.
- Never include secrets, or name private people, clients or other users. A seed may become public.
- Never overwrite the owner's edits.
- Never merge or archive a seed, or fill Merge into, unless the owner asks.
- Never create a Claude Doc lessons log, and never add to an existing one.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
