# Changelog

## 5.1 — 2026-12-24 14:34 PST

Renamed from filing, on Ben's pick (24 Dec 2026), so it's clear this is about a project's documents. The standard itself is unchanged.

## 5.0 — 2026-12-11 22:11 PST

At the project owner's request, filing now looks for earlier commitments and drafts significant choices during authorized project work. This keeps decisions available to future contributors without logging routine choices or treating discussion as approval. Reversals stay proposed until the owner approves the text. The template includes a practical way to check a decision. Synthetic cases cover when to draft, amend or leave records alone. The description keeps its earlier filing triggers beside the new decision ones, because a shorter version stopped loading the skill for a new project's docs.

## 4.1 — 2026-11-25

Handovers are exempt from the `status` and `parent` labels and use the handover skill's header instead, since they're never edited. The weekly review of 2026-11-23 found the two skills disagreed (15 of 16 new notes had no labels). Approved by Ben (25 Nov 2026).

## 4.0 — 2026-11-23

Decision records gain a `proposed` status that only the decision's owner moves to `active`, dated amendments added at the end (a reversal, or a fourth amendment, is a new record), an index once there are more than five, and a pointer from AGENTS.md; a project that already keeps records in a folder such as `docs/adr/` keeps it. The template starts at `proposed`, records who approved it, and shows an amendment. Records are written for a reader a year later and kept to about one screen, with research and results linked rather than included (Tycho's longest records had grown to 150-175 lines by holding measurements and plans). Why: a review of the Tycho project's 19 decision records found the owner's approval step and add-only amendments were what made them safe for AI agents to build on, and "never edited" was not how they were kept. On Ben's request (23 Nov 2026).

## 3.0 — 2026-11-12

Turned the docs standard (version 2, 2026-11-09) into a skill in the learning-loop plugin, so agents in any project, tool or machine can load it when they file a document, instead of it sitting in one repository's folder. The two templates moved in as references. The rules themselves are unchanged. On Ben's request; the global handbook keeps its five short filing lines and now points here.
