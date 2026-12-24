---
name: project-filing
description: Where a project's documents go and how they're named and kept, with templates. Use when creating, naming, moving, replacing or tidying any document in a project's docs/ folder (what's true now, a piece of work's PRD, spec or research, a decision record, a handover note), when starting a new project's docs, when unsure where something belongs, or when work makes, revisits or reverses a lasting project decision, even without a request to log it. For decisions, finds prior commitments, tells discussion from a choice and drafts significant ones for the owner's approval. Not for writing the content of PRDs, build specs and handover notes (they have their own skills) or for code comments and READMEs.
metadata:
  version: "5.1"
---

# Filing

Follow project instructions, permissions and existing documentation conventions. Use this layout where the project has no convention.

Templates with made-up examples: `references/decision-record.md` and `references/current-doc.md`. The handover note's template is in the handover skill; PRDs and build specs use their own skills' formats.

## Layout

Create a folder only when something goes in it. Add a new folder to this standard only after two real repos have needed it.

```text
docs/
  current/        what is true now, including how to run it
  work/<topic>/   one folder per piece of work
  decisions/      big, hard-to-reverse decisions
  handovers/      what happened, session by session
```

Instructions for agents stay in `AGENTS.md` at the repo root. Code comments and folder READMEs stay beside the code. Rough notes don't go in `docs/`.

## What goes where

| Thing | Home | Rule |
|---|---|---|
| A fact about the project, or steps to run it | `docs/current/<topic>.md` | Update it in the same change that makes it untrue |
| PRD | `docs/work/<topic>/PRD.md` | Why we're building it |
| Build spec and its files | `docs/work/<topic>/` | A second build on the same topic gets a subfolder named by date and topic |
| Research or images for that work | `docs/work/<topic>/` | Research that spans topics gets its own topic |
| A smaller decision | The PRD or build spec it belongs to | |
| A decision that's hard to reverse or affects many parts | `docs/decisions/<date-topic>.md` | See Decision records below |
| What happened in a session | `docs/handovers/<date-topic>.md` | Never edited. A new handover replaces it |
| A lesson | The handover's lessons section | Its fix goes in `AGENTS.md`, a skill, a hook, or `docs/current/` |

State each thing once and link to it elsewhere.

## Decision records

Before proposing a lasting change, search the project's decision index and records, including proposals and amendments, project instructions, relevant specs and design system. Search by topic and related terms. Follow replacement links and check approvals. If you cannot check the history, say so and hold the affected draft. Never infer approval from code or a document's mere existence.

### Decide whether to write

- **Discussion.** Questions, options, experiments and a recommendation alone leave no record. If a request conflicts with an active rule, point out the exact conflict. Pause the affected action. Clear intent to reverse the rule authorizes a proposal within scope. The current rule still applies until the owner activates its replacement. A draft never overrides an active rule.
- **Routine choice.** Use the existing design system's button color without a record. Keep a choice local to one feature in its PRD or spec if useful.
- **Lasting choice.** When a clear decision is hard to reverse, affects multiple features or changes a promise people rely on, draft it as part of authorized project work. Examples include changing which data leaves a device, guaranteeing an export format or adopting a new licensing policy. In a review or read-only task, mention a needed record without changing files. Never expand the allowed edit scope.
- **Already recorded.** Reuse the existing record or pending proposal. Link to it instead of duplicating it in a PRD, spec or reply. If records conflict or the owner's intent is unclear, ask once about the unresolved choice and continue independent work.

### Draft and approve

1. Use `references/decision-record.md` and the project's existing location and numbering. For a narrow addition, append a dated amendment with its own proposed status and approval. For a reversal or a fourth amendment, draft a new record linking the prior one. Preserve the original text and leave the previous rule active.
2. Keep it to about one screen. Explain what prompted the choice, what was chosen and why, alternatives considered and trade-offs. Link supporting evidence. Mark missing facts as unknown. Never invent options, dates or reasons.
3. Name a practical check when possible. For example, read an old export in a test to catch broken compatibility. Say what needs human judgment otherwise. Suggest new checks without installing them or adding reminders.
4. Start at `proposed`. Link the draft for owner review at a natural checkpoint. Only the decision owner can approve the exact text and activate it, recording who and when. Agreement on an idea alone is insufficient. Never activate your own draft or merge work depending on it before approval. Only after a replacement becomes active should the old record's status change to `replaced` with a link.
5. With more than five records, keep a one-line status per record in the decision index. Link to binding records from project instructions where permitted. Leave unrelated files alone.

## Names

- Documents that happen once start with the date: `2026-11-09-refund-endpoint.md`. If the name is taken, add the time.
- Living documents use the topic only: `docs/current/architecture.md`.
- Use lowercase words with dashes. Fixed file names, such as `PRD.md`, keep their capitals.

## Top of each document

Everything except `docs/current/` and `docs/handovers/` starts with two labels. In a build spec folder, only the main spec needs them. A handover uses the handover skill's own header instead: it's never edited, so it has no status to change, and the note it replaces is named in its "Previous note" line.

```yaml
---
status: active
parent: docs/work/refunds/PRD.md
---
```

- `status` is `draft`, `active`, `done` or `replaced`. A decision record can also be `proposed`, waiting for its owner's approval.
- `parent` is the document this one came from, or `none`.

For documents other than decision records, when a document is finished or replaced, set its status, add a one-line link to whatever replaced it, and leave it where it is.

## Keeping documents honest

- Label important claims **verified** (say how), **stated** (who and when), **inferred** (why) or **unknown**.
- A written status can be out of date. Check the code, tests or branch before relying on it.
- When documents disagree, trust running code and tests for what the system does, and the PRD for what it should do. Flag conflicts with an approved decision before changing anything affected. Follow the approval process above.
- Write diagrams as Mermaid text inside the document they explain.
- A link must still work in a fresh copy of the repo. Don't point to temporary folders or session files.

## Client and private work

- A client's material stays in that client's project.
- Each project is asked once whether handovers are committed. Git records the answer: tracked means committed, ignored through `.git/info/exclude` means private, and neither means ask.
- On a private project, a cloud session returns its handover in its final message.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
