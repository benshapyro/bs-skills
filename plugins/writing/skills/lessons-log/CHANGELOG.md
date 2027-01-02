# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v4.0 — 2027-01-02 13:35 PST

One place: the Notion Writing Pipeline. Every new lesson that clears the bar is a Seed there, written so another agent can draft without this conversation. Do not create a Claude Doc lessons log, and do not add to an existing one. Directed by Ben Shapiro (2 Jan 2027), after this pull request's 3.0 still kept the Claude Doc log and copied only post-worthy lessons.

- Bar, duplicate check, bigger-lesson grouping, capture timing and hard rules now point at the pipeline. Existing Claude Doc logs are left in place and no longer written to; copying them in is a separate cleanup, not asked for here.
- A seed fills Working title, Argument, Source notes, Audience, Lens, Format and Anonymize clients when known. The page holds what happened with real numbers, Ben's own words or a note that they aren't his yet, source, date, which agent captured it, and caveats. A vault path alone isn't enough.
- Search first. Same point: add evidence to the existing seed. Evidence or another part: set Part of and Role. A standalone seed may leave Role empty; don't set Main point unless something is grouped under it. Leave Merge into unused. Never merge or archive a seed unless Ben asks. If Notion is unreachable, put the full seed in the reply.

## v3.0 — 2027-01-02 12:15 PST

A lesson worth posting now becomes a Seed in the Notion Writing Pipeline, written so another agent can draft from it without this conversation, and related seeds are grouped. Directed by Ben Shapiro (2 Jan 2027). The project log stays a Claude Doc; its bar, capture, curate and hard rules are unchanged.

- After capture, a Strong or Supporting lesson gets a Seed: Working title, Argument, Source notes, Audience, Lens, Format and Anonymize clients when known. The page holds what happened with real numbers, Ben's own words or a note that they aren't his yet, source, date, which agent captured it, and caveats. A vault path alone isn't enough.
- Search the pipeline first. Same point: add evidence to the existing seed, don't start another. Evidence or another part of an existing seed: set Part of and Role (Main point, Evidence, Related part). Leave Merge into unused. Never merge or archive a seed unless Ben asks.

## v2.1 — 2026-12-24 14:34 PST

Renamed from build-log, on Ben's pick (Dec 24). It records lessons, not builds, and the old name was easy to confuse with build-spec. New logs are titled "lessons log". Logs already called a build log are still found and keep their name, and "build log" still starts the skill.

## v2.0 — 2026-12-24 12:05 PST

Raises the bar and builds in the bigger lesson. Directed by Ben Shapiro, after a logged entry turned out to be an obvious setup slip.

- New bar: would it change what someone does on a different project, and would it surprise them, with evidence. The old triggers are now places to look, because "a cheap check saved an expensive mistake" is what let the weak entry in.
- Added five questions that lead from the event to the bigger lesson, asked at Capture. Before, this waited for three lessons at a Curate.
- Audience is a column and part of the surprise test, not a fixed reader, because Ben writes for students, practitioners and executives.
- Untested fixes are marked open until there's a result.
- Entry columns go from 12 to 8. Dropped Kind, Source, Theme, Depth, Angle and Status. Source folds into Evidence, and bigger lessons have their own section, so Kind isn't needed.
- Dropped fixed counts (sentences, candidates, rows) and gave reasons for the rules that stay.

## v1.1 — 2026-11-23 14:20 PST

Says how this log differs from the lessons in handover notes (fixes for the process versus stories worth telling), so a lesson isn't lost between them; the maintenance section now uses the standard text the other skills share. On Ben's request.

## v1.0 — 2026-11-11 11:15 PT

Initial build of a skill that keeps a build log of lessons from any project or conversation, in a Claude Doc, so they can become posts, talks and portfolio pieces later. Directed by Ben Shapiro.

Decision: capture every candidate straight into the log's Inbox. Options: offer candidates in the chat reply first. Reason: in Tycho, lessons offered only in chat were the main way lessons got lost.

- Added Capture (during the work, with a duplicate check that deepens an existing row instead of adding one) and Curate (keep, merge or cut; frameworks; a rebuilt summary), because Tycho's hand-typed counts drifted out of date.
- Added Kind (Lesson or Framework) and Source columns, because the owner kept asking for frameworks to be moved in and for where a lesson came from.
- Added one writer per log, with themes that come from each log's own lessons. Built from Tycho's build log, 29 Oct to 11 Nov 2026.
