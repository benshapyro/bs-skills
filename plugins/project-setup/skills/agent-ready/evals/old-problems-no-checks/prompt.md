---
tags: [agent-ready]
max_turns: 60
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

we want claude doing most of the coding on this repo. lint and types are a mess (hundreds of errors) and prettier isnt really used. how do we get lint, types and formatting checked so claude and the team cant make it worse? we have ~20 open PRs. just give me the plan, dont change anything yet

Input files: the repository in this folder.
