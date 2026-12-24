# Instructions check

How to tell whether the instructions an agent reads every session are short, true and in the right place, and how to fix them without losing anything. Read it in Step 3; use the split method in Step 5, item 0.

Four ideas sit under every check here:

1. **Write down only what the agent can't see.** If it could find a fact by reading the code and would actually look, leave it out. Every always-loaded line is read on every task.
2. **Give it a check it can run.** An exact command that comes back pass or fail.
3. **Rules with no exceptions belong in a lock.** A "never" in prose is a request (strength: asks). Move it up to a hook, deny rule or CI check, then keep one short line saying the lock exists.
4. **Load detail only when it is needed.** Path-scoped rules, skills and subagents keep one area's detail out of sessions about another.

## Contents

- Measure
- Verify every line against the code
- The cut list
- Split into path-scoped rules
- Other things that load every session
- Scorecard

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

If a reviewer is blocked from editing by a permission check, that is working as intended. Apply approved edits yourself in the main session.

## The cut list

Combine the reviewers' rows into one list, grouped by file and topic. In Check mode it goes in the report and nowhere else (Check mode writes no file). Once the owner approves it, Set up saves it to `docs/work/<topic>/<date>-cut-list.md` (or wherever the repo keeps working docs). Top of the file: totals per verdict, the expected size before and after, and the rows where reviewers were unsure. The owner approves it whole, or line by line. Mark the file "applied" with the date once done.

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

## Other things that load every session

| What | Check | Fix |
|---|---|---|
| Subagent descriptions | Each a sentence or two. Example dialogs in a description load every session; Claude Code warns when the total passes about 15,000 tokens. | Move examples into the body. |
| Subagent tools | A reviewer or auditor with no `tools:` line inherits every tool, including Edit and Bash. | `tools: Read, Grep, Glob`. |
| Skills and commands | `.claude/commands/` is the older form; skills replace it. A command that only hands off to a subagent, or repeats one, adds a second door to the same room. | Delete the duplicate; move live ones to skills. |
| Side effects | A skill or command that pushes, deploys, sends or writes to production. | `disable-model-invocation: true`, so only a person starts it. |
| Stale content | Instructions for a removed library, or paths that are gone. | Correct or delete. |
| MCP servers | Project `.mcp.json` servers nobody uses still cost tool definitions. | Remove or disable. |
| CI agents | Workflows that run an AI agent: model name current (not retired), CLI version pinned, turn and time caps, least-privilege permissions, reads the instruction file, and its co-author or footer names the model it really uses. | Fix each. |
| Personal files | `CLAUDE.local.md`, `.claude/settings.local.json` and agent memory folders in the repo's own `.gitignore`, and not tracked. | Ignore and `git rm --cached`. |
| Worktrees | Merged ones left in `.claude/worktrees/` cost disk and confuse searches. | Check nothing runs in each (`lsof +D`), move to the Trash, `git worktree prune`. Ask first. |

## Scorecard

For each relevant area report verified, failed, unverified or inapplicable with evidence and a next action. Never combine them into one safety score.

| Area | Evidence to seek |
|---|---|
| Always-loaded instructions | Under the size targets; only facts the agent can't see; exact commands present; no dead references; no contradictions between files; few emphasis lines |
| Scoped instructions | One area's detail in path-scoped rules or docs the root file points to; each topic written once; patterns match real files |
| Verification | One-file test command that works; the checks CI requires named; commands that touch real services default to a test target |
| Hard rules | Each "never/always" rule listed with its enforcement (lock, CI, test, or "guideline") |
| Helpers | Short descriptions, read-only reviewers, no duplicates, nothing with side effects that the model can start alone |
| Context cost | Startup cost measured with `/context all`, and the biggest item has a reason to be always loaded |
| Unattended work | CI agents capped, pinned and current; a person approves merges; someone owns the setup and re-checks it |
