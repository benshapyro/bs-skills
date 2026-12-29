# Changelog

A record of every change to this skill, most recent first.

## 2.0 — 2026-12-28 16:07 PST

The skill now warns when a word is weak on its own, and says how much and where when it rewrites a request. On Ben's request.
- Why: in Ben's tests with Claude, ChatGPT and Gemini, most design terms worked about as well as a longer description. Whitespace, weight contrast and visual hierarchy fell short more often, so those three entries now say what to add. The advice to give an amount and a place is a judgment from those results and hasn't been tested itself.
- When someone reacts to a design, it also asks what they thought it meant.
- 27 new terms (1,188 in all): moving between overview and detail, understanding at a glance, judging a design, component parts, consistency, trust in AI, and screen sizes.
- Focal point now covers screens as well as slides, and functionalism points to its design meaning.

## 1.0 — 2026-12-23 19:40 PST

First version: given a vague description, a feeling or a "what's it called when...", offers a grouped set of precise words, each with its meaning, an example and how it differs from its neighbors, from a library of 1,161 terms in 16 domains. Built from Ben's own draft and library. On Ben's request.
- The library is one file per domain (rather than one 229 KB file), so only the matching domains are loaded.
- The description puts its triggers first and says to use the skill even when the answer is already known, because otherwise "what's it called" questions were often answered from memory and the skill didn't run.
- To add or rename a term, change its domain file and `references/index.md`, and the term count in SKILL.md if it moves.
