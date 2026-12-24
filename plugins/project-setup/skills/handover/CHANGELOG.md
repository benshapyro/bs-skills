# Changelog

## 2.0 — 2026-12-24 14:34 PST

People rarely say they're stopping; they just leave. In 53 real Claude Code sessions, none ended with a goodbye, so a reminder that waited for one almost never fired. The reminder now also runs when a session starts, and offers a note for earlier work that has none. From Ben's review on 24 Dec 2026.

- Someone who hasn't met handovers gets a short explanation once. Someone who has gets one sentence.
- A project with no notes is asked once. Nothing is created there without a yes, including when the person says goodbye. Before, a goodbye created the folder.
- A project that keeps notes is asked at most once a day.
- Automated runs and subagents are left alone, and `git config handover.reminders off` turns the reminders off in a project.
- New section on rebuilding a note for an earlier session, and marking what can only be inferred.

Decision: remember each session's unfinished work in small files on the person's computer. Options: that; compare the newest note with the commit history; write a note automatically as the session closes. Reason: history can't tell an AI session's work from a pull, and nothing can ask a question once the person has left.

## 1.6 — 2026-12-24 14:34 PST

The build-log skill was renamed lessons-log, on Ben's go (24 Dec 2026); the line that mentions the log follows.

## 1.5 — 2026-11-25

A long thread that commits to the project also writes a note when a piece of work is merged and the thread moves on, and at the end of each day it runs past, not only when the person stops. The weekly review of 2026-11-23 found one thread that went seven days and 73 pull requests without a note, and the rule that notes come only at the person's stop was the cause. Still no note per step. Approved by Ben (25 Nov 2026).

## 1.4 — 2026-11-25 19:43 PST

A lesson's "Belongs in" line now lists a test or automatic check first, and the skill says to pick one whenever it could catch the mistake. A check stops a repeat every time; a written instruction works only when it is read and followed. From the five-toolset trial, where two of the other toolsets rank fixes this way. Approved by Ben (25 Nov 2026).

## 1.3 — 2026-11-23

A decision record still waiting for approval is listed among the person's steps in Next, the example's decision link uses filing's date naming instead of a number, and a lesson worth telling others is also sent to the project's build log. On Ben's request (23 Nov 2026), alongside filing 4.0.

## 1.2 — 2026-11-11

After the second comparison test (results/grading.md: the note cut mistakes in all three tasks but missed the token limit set in advance), the owner accepted the skill and asked for the three weaknesses the test found to be fixed. A note is written only when the person says they are stopping or asks for one; finishing a step or answering how notes are saved is no longer a cue. Notes never copy personal details from the project's data, even into private notes. A sensible call the files support is written as an inferred default, not a question for the person. A new session gets on with work no answer can change while it waits for answers.

## 1.1 — 2026-11-11

After the first comparison test (results/grading.md), on the owner's request ("fix both"). One note per session, written at the end, and never overwrite a note file (one run wrote four notes and overwrote one). Things left outside the project are listed with where they are. The note writes checks, not "ask the person", for anything the next session can look up, and the next session checks before asking and asks whether the person's pending steps are done. People are named as they named themselves, with one role each, never taken from tool message labels. Template gains "Others mentioned" and "Outside the project" lines.

## 1.0 — 2026-11-11

First version, written from scratch from the owner's design description of 2026-11-11, on the owner's request. Reads the newest handover note at session start and checks it against the real project state; writes one new note per session (header, Next, Why, What went wrong, with structured lessons) in `docs/handovers/`; sets rules for committing and pushing. Template and example in `references/note-template.md`.
