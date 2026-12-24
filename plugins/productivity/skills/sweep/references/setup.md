# Setup

Run once, before the first sweep, or when the user asks to change how the sweep works. List the connected tools first and ask only what they can't answer. Offer a default for every question so the user can say yes to all of it.

## Questions (five at most)

1. **Sources.** Show the connected tools sorted into roles (mail, chat, calendar, tracker, docs, meeting notes, agent work, time). Ask which tracker or task tool is the system of record, if any; "none" is fine. Ask whether to include direct messages and private channels (default: no), and channels shared with clients or other outside people (default: no; say these often hold the asks that matter most). Ask whether any agent posts or sends mail from their account, so its messages aren't read as theirs. Only what the user keeps here is read.
2. **Mapping.** Show guessed pairs of agent workspaces (a Claude project, a repo, a channel) and tracker projects or teams, and ask the user to confirm or fix them. In a shared tracker, mark which projects are the user's own.
3. **When.** Propose a light sweep each weekday and a deep sweep once a week. The user's own scheduler runs it (a Claude routine, cron, or by hand); help set that up only if they ask.
4. **Permissions.** Show the table from SKILL.md and ask if the defaults are fine.
5. **People.** Anyone whose messages must never be missed.

## Where the files live

The sweep keeps two small files of its own: the config and the record. They hold details from private mail and chat, so put them somewhere private that lasts between sessions:

- Claude Code: a folder such as `~/.claude/sweep/`, or a private notes repo.
- Claude app or Cowork: a project's files, or one private page in the user's notes tool, written as plain text.

Never store them as items in the tracker or task tool the sweep checks, and never on a page others can see. Save the location in memory if memory exists; otherwise tell the user to name it when they start a sweep, or put it in their scheduled task's prompt. If there is nowhere to write, the sweep still runs but says it may raise the same items again.

## Config template

```markdown
# Sweep config
Updated: 2026-12-10

## Sources
- Mail: Gmail
- Chat: Slack, public channels only
- Calendar: Google Calendar
- Tracker (system of record): Linear (or: none)
- Docs: Google Drive comments
- Meeting notes: Granola
- Agent work: Claude projects, GitHub PRs
- Direct messages and private channels: off
- Channels shared with outside people: off
- Agents that post as me: a cleanup agent in Slack (its posts end "Sent using Claude")

## Mapping
- Claude project "Website" <-> Linear project "Website" (mine)
- Repo acme/app <-> Linear team "App" (shared: only my items)

## Schedule
- Light: weekdays 8:30 AM
- Deep: Fridays 3 PM

## Permissions
(all at the SKILL.md defaults)

## Never miss
- Dana Lee (manager)

## Quiet
- No light sweep on weekends
```
