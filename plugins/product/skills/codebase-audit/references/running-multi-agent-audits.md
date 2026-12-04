# Running audits in Codex and Claude Code

Start with the decision, repository revision, skill version, and permitted evidence. Keep one lead in charge of the audit. Set read-only permissions where the host supports them and carry the same exclusions into every worker brief. A separate session with fresh context is useful for the independent review of a serious finding.

## Codex

In the desktop model picker, select **Ultra** if available for a broad audit with independent questions. In the CLI, use `/model` and select a supported reasoning level. Ordinary Codex can also delegate when a prompt or the skill requests it. Open a subagent’s activity to inspect its evidence and result. Additional workers consume additional tokens. [Model guide](https://learn.chatgpt.com/docs/models) · [Subagents and permissions](https://learn.chatgpt.com/docs/agent-configuration/subagents)

## Claude Code

For one interactive audit, type “use a small workflow” with the skill and scope. Open `/workflows` to inspect stages, agent results and usage. “Small” guides planning and does not enforce a spending limit. If the sequence proves useful with different inputs, select the run and press `s` and choose the personal location to save it outside the audited repository. A project-level save writes into the project and requires a separate, authorized change. For a session where repeated workflow planning is desirable, `/effort ultracode` enables it on supported configurations. [Dynamic workflows](https://code.claude.com/docs/en/workflows)

## Example assignment

> Use the codebase-audit skill to decide whether duplicate detection needs attention. Keep the target read-only. Use tracked code, docs and synthetic fixtures. One investigator can trace when the importer recognizes an existing item. Another can examine which input variants the tests actually cover. Reconcile the evidence before recommending work. For any high or critical finding, give a fresh reviewer the claim and citation under the same scope and permissions.

When saving a workflow, make its revision and scope inputs explicit. End the run with the audit decision. Implementation can begin in a separate run after owner approval.
