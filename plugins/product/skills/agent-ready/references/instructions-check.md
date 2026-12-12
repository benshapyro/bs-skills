# Instructions check

Use this on its own for instruction review, or as part of a full audit. A focused review stops after relevant findings and the proposed edits. Keep the project unchanged.

Where available, Claude Code's `/doctor prompt-audit <path>` can provide a second opinion in a safe, isolated test directory. Check the installed version, requested scope, skipped files and any denied tools first. Do not expand access to complete it. A report about an unreadable folder is not a completed audit. Compare findings against actual files and both agents' loading paths. Run no paid or live comparison without permission.

Four ideas sit under every check here:

1. **Write down only what the agent can't see.** If it could find a fact by reading the code and would actually look, leave it out. Check whether startup actually includes it.
2. **Give it a check it can run.** An exact command that comes back pass or fail.
3. **Identify enforceable rules.** A "never" in prose is a request (strength: asks). Propose a tested control where warranted. Keep the reason visible. Preserve owner approval.
4. **Load detail only when it is needed.** Path-scoped rules, skills and subagents keep one area's detail out of sessions about another.

## Contents

- Measure
- Verify every line against the code
- The cut list
- Split into path-scoped rules
- Other sources of instructions and tools
- Evidence checklist

## Measure

Report two separate lists for the working directory. Distinguish **present, expected to load, observed loading and actually enforced**. Deduplicate repeated text for review while recording each route. Check startup and later path-specific loads separately.

- Claude Code. Check the installed version, managed and user settings, project and local files, ancestors, exclusions, imports and scoped rules. For versions supporting `claude-md-or-agents-md`, the default fallback depends on the absence of Claude files along the search path. A local or ancestor Claude file can matter. Check explicit imports even when both exist. See [Claude memory](https://code.claude.com/docs/en/memory).
- Codex. Check global instructions and each directory from project root to working directory. Check the first applicable nonempty `AGENTS.override.md`, `AGENTS.md` or configured fallback there, in that order. Account for the cumulative project byte budget. Claude-only rules are not a shared delivery mechanism. See [Codex instructions](https://developers.openai.com/codex/guides/agents-md/).
- Use `node scripts/inventory.mjs <repo> --cwd src --fallback TEAM.md --max-bytes 32768 --claude-mode claude-md-or-agents-md` with actual settings. Omit unset options. Repeat `--fallback` in order. Confirm unknowns independently. Compare tracked, ignored and local-only files. Count decoded description characters consistently. These sizes are not billed tokens.

`scripts/inventory.mjs` gives sizes and dead references. Rough targets, to re-check against the current docs:

- Use 200 lines as a review cue only. Correctness, reach and measured cost matter more.
- A path-scoped rule file can be longer, since it loads only for its area, but one topic per file.
- If authorized, compare a fresh isolated session with known safe markers for each agent. Include a negative control outside the target scope. Record unobserved loading as unverified.

Signs of a file that has grown past use: a directory tour, lists of components or endpoints the agent could read itself, incident write-ups longer than the rule they taught, the same rule in three places, many IMPORTANT and NEVER lines (repeated emphasis usually means the rule wants a lock), and file paths that no longer exist.

## Verify every line against the code

Trimming without checking is how a wrong line survives and a right one goes. Every line gets a verdict from the code first.

1. Review by topic. Trace contradictions across files, including rules hidden by an override.
2. For each instruction record a verdict, evidence and the proposed edit. Keep uncertain lines pending.

| Line (short quote) | Verdict | Evidence | Change |
|---|---|---|---|
| "Tests use the prod database by default" | CORRECT | `tests/helpers/db.ts:12` falls back to the dev project | "Helpers default to dev; a personal env file can point them at prod" |
| "Directory tour of `components/`" | CUT | discoverable by listing the folder | delete |
| "Never write `undefined` to the database" | KEEP | the SDK throws on it; incident in `docs/...` | none |
| "Delete this component" | VERIFY | No static imports found. Dynamic routes unchecked. | hold |

Verdicts: **KEEP** (true and needed), **CORRECT** (needed but wrong: give the fix), **SHORTEN** (true, too long: give the shorter text), **CUT** (discoverable, duplicated, or about code that no longer exists: give the reason), **MOVE** (true but belongs elsewhere: say where).

3. What earns its place even when long: a decision made outside the repo, code that misleads (the obvious fix is wrong), a lesson learned from a real incident, money, security and personal-data rules, and anything the owner has had to correct twice.
4. Each reviewer cites a file and line for each CORRECT and CUT. "Looks stale" is not evidence.
5. Reviewers only report. They do not edit; the owner approves the cut list first.

Honor every blocked action. Distinguish review access from approval to edit.

## The cut list

List proposed edits by file, line, reason and exact replacement. Keep the list in the report. Wait for specific approval before editing. Separate moves from wording changes.

## Split into path-scoped rules

Claude rules with valid `paths:` target matching files. Rules without that restriction may load everywhere. Check both in the actual app before recommending a move.

```markdown
---
paths:
  - "server/api/payments/**"
  - "lib/billing/**"
---

# Payments

- One-line rules, each with the reason.
```

- **Stays in the root file:** commands, rules that hold everywhere, rules with no exceptions (a path-scoped rule drops out of any session that never opens a matching file), and a checklist for making a new kind of file (no matching file exists yet, so a path rule would never load). Path-scoped rules can also drop out after a long session is compacted.
- **Moves:** detail about one area. Name the area in a one-line index in the root file, so the agent knows the rule exists.
- **Patterns:** quote each one. Square brackets are glob syntax, so a folder literally named `[id]` won't match `[id]`; use `*` for that segment (`pages/org/*/admin/**`).
- **Order of work:** first a move with every line kept word for word, committed on its own, proved with `check-split.mjs`. Then the approved cut list as a separate commit. Reviewers can then see what moved apart from what changed.
- **If CI runs an automatic reviewer** that reads the root instruction file, tell it the rule files exist too.

Use `references/delivery.md` for the approved move plan and complete patch verification. Preserve global prohibitions and future-file guidance. Reject the move if either intended agent loses the instruction. Never treat a matching line elsewhere as proof of delivery.

## Other sources of instructions and tools

| What | Check | Fix |
|---|---|---|
| Helper descriptions | Measure decoded characters consistently. Check which descriptions the agent sees. | Move long examples into the body where useful. |
| Review tools | Check inherited tool access separately for each app. | Recommend read-only access where appropriate. |
| Commands and skills | Verify duplicate behavior, side effects and how they are started. | Suggest one entry point. Invocation controls alone cannot guarantee authorization. |
| Integrations | Check whether servers are actually enabled and needed. | Report unnecessary access. Leave live settings unchanged. |
| Automation | Confirm model availability, trusted rules, check coverage, time limits and effective permissions. | Propose scoped tests. |
| Private files and worktrees | Compare tracked files with actual ignore rules and note local copies. | Flag unexpected tracking. Never remove files or prune worktrees during an audit. |

## Evidence checklist

For each relevant area report verified, failed, unverified or inapplicable with evidence and a next action. Never combine them into one safety score.

| Area | Evidence to seek |
|---|---|
| Always-loaded instructions | Under the size targets; only facts the agent can't see; exact commands present; no dead references; no contradictions between files; few emphasis lines |
| Scoped instructions | One area's detail in path-scoped rules or docs the root file points to; each topic written once; patterns match real files |
| Verification | One-file test command that works; the checks CI requires named; commands that touch real services default to a test target |
| Hard rules | Each "never/always" rule listed with its enforcement (lock, CI, test, or "guideline") |
| Helpers | Short descriptions, read-only reviewers, no duplicates, nothing with side effects that the model can start alone |
| Context cost | Startup cost measured where supported, and the biggest item has a reason to be always loaded |
| Unattended work | CI agents capped, pinned and current; a person approves merges; someone owns the setup and re-checks it |
