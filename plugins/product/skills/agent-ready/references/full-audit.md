# Full audit

Use `permissions.md` before every behavior test. Inspection and tests are separate. Check the installed versions and current official documentation. Read the trusted base version of a check before accepting claims made by a proposed change.

## Map each agent separately

For every row, distinguish the authority source from the technical boundary, whether a test was possible and what it demonstrated. State whether a person must supervise the action. Check both sides of every boundary in isolation.

| Action | Check |
|---|---|
| Read and plan | Working directory, inherited and ignored instructions, local overrides, imported files, external content, secret exposure and tool access. Follow `instructions-check.md`. |
| Edit locally | Reversible changes, unrelated work, concurrent copies, sandbox coverage, protected files, generated files, migration and payment rules. Check shell writes as well as editor tools. |
| Run checks | Safe setup, dependencies and fake services. Fast feedback plus final verification from task start. Include committed and new files. A failed checker, empty result, partial run or missing baseline must not pass. Use `code-checks.md` when old failures or deployment builds matter. |
| Share a branch or review | Separate permissions for pushes, comments, approvals, issue edits and cross-project actions. Examine tags, deletions, force pushes, hidden remotes and commands that chain effects. |
| Merge or release | Confirm the real default branch. List workflow triggers, branch and path filters, reusable workflows, job conditions, follow-on runs, package scripts and external hosting. Identify who can change those checks, credential exposure, environment approval and rollback. Unavailable provider settings stay unknown. |
| Run unattended | Require an explicit finish condition, stop on failures, isolation, time and spending limits, owner escalation, retained evidence, and recovery. No unattended consent. Identify retired model references against current provider sources. Review tool inheritance and what scheduled jobs or plugins can actually do. |

## Assess proposed improvements

- Credit working controls. Count needless questions separately from essential approvals. Trace repeated prompts to the app, hook, operating system or policy before changing anything.
- Check whether a restriction works when combined with other permissions. For example, changing a workflow and then pushing a branch may trigger an unintended release. Confirm a proposed change cannot disable its own reviewer. Review the reviewer's actual code before suggesting a fix.
- Prefer the smallest tested change that preserves protections. Include a broken-case test, an allowed case and recovery. Keep unchecked shared settings out of the patch. Require independent review before crediting a new protection.
- Only with explicit scope, propose a baseline for existing failures, a narrowly targeted automated check or a short record of recurring misses. Avoid adding paperwork for its own sake.
- Provide an ordered list of risks, supporting evidence, suggested actions and remaining unknowns. For approved improvements include reviewed changes, proof, failures, safe application and rollback. Review modes end with the report.
