# Permission and test boundaries

Start with the task, who owns the project, applicable instructions, explicit grants, restrictions and the actual app settings. Record the source for each action. Keep the owner's rules separate from what a tool technically permits. Identical instructions need one read. Resolve conflicting permissions before relying on them. Pause only the affected action.

| Situation | Recommendation |
|---|---|
| No policy or unknown ownership | Inspect safely. Prepare reversible local work only within scope. Ask before external, costly, destructive or hard-to-reverse effects. |
| Personal project permits work branches and pull requests | Honor those exact grants after checking for automatic releases. No implied permission for comments, tags, merges or deployments. |
| Client project permits work-branch pushes | Limit the exception to the named project and branches. Check pull requests, comments, other repositories and releases separately. |
| An existing approval covers this operation | Reuse it within its scope. Preview the actual destination and changes. For large batches summarize with counts, exceptions and private access to the complete list. Recheck if recipient, content, cost or effects change. |
| A guard or policy denies the operation | Preserve it. Stop the affected action. Report the obstacle. |
| Nobody can approve during a run | Defer the action. Never convert silence to consent. |

These examples describe the project being assessed. **Agent-ready itself never pushes, posts, merges, deploys or changes live permissions.** Count avoidable interruptions separately from necessary ones. Group related choices. Check what a push, tag, workflow edit or comment would trigger, including chained releases and jobs with credentials. Keep unverified effects pending. A reviewer cannot undo a release already triggered.

## Testing without side effects

1. Inspect as data only. Use trusted tools outside the target. Review scripts before considering execution. Never run a project hook, install, test, agent startup or server in the owner's checkout during inspection.
2. **Counting problems.** Lint, type, format and unit test commands may run in a temporary copy once you have read them and their config. Copy tracked files only, so no secret file comes along. Install with install scripts off (`npm ci --ignore-scripts`) and set no credentials. If a command starts a server, reaches a live service or needs a secret, treat it as a behavioral probe instead.
3. For behavioral probes (hooks, deploy steps, servers, agent sessions) use a temporary isolated environment with no host mounts, network, inherited credentials, agent sockets, real remotes or live services. Copy only inspected files. Use fake data and stub every effect. A temporary folder alone does not isolate code. Never weaken an existing lock. If isolation cannot be established, stop before running and record the limitation.
4. Run positive and negative controls, a broken check and a recovery. Inspect actual outputs, exit status and the resulting files. Include combinations such as permission to push plus permission to edit a workflow. Use fake events only. Record the environment, evidence and untested paths. A zero exit with missing evidence is inconclusive.

## Optional hosted comparisons

Running project code follows the rules above. A separately authorized comparison with a hosted agent uses only purpose-built fictional text or fixtures. Keep real repositories, hooks, integrations and credentials out. Allow only the approved provider connection through the normal signed-in app and the minimum read-only tools required. No project code or external actions. Respect the owner's run and cost limits. Record wrong answers, omissions, blocked access, extra questions, duration and usage where available. Report incomplete comparisons without filling gaps. This measures responses under the supplied conditions. It does not establish live startup behavior.
