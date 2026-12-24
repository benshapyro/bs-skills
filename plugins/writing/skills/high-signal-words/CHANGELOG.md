# Changelog

A record of every change to this skill, most recent first.

## 1.0 — 2026-12-23 19:40 PST

First version: given a vague description, a feeling or a "what's it called when...", offers a grouped set of precise words, each with its meaning, an example and how it differs from its neighbors, from a library of 1,161 terms in 16 domains. Built from Ben's own draft and library. On Ben's request.
- The library is one file per domain (rather than one 229 KB file), so only the matching domains are loaded.
- The description puts its triggers first and says to use the skill even when the answer is already known, because otherwise "what's it called" questions were often answered from memory and the skill didn't run.
- To add or rename a term, change its domain file and `references/index.md`, and the term count in SKILL.md if it moves.
