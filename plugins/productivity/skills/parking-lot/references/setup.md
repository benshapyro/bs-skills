# Setup

Run on first use, or when the user asks to move the list or change the review day. List the connected tools first and ask only what they can't answer. Offer a default for each question so the user can say yes to both.

## Questions (two at most)

1. **Where the list lives.** If a task or notes tool is connected, suggest a list in it called "Parking lot", or the one where they already keep ideas. With no such tool, or if they'd rather, suggest a plain file, `~/parking-lot.md` by default. Default: the connected tool, otherwise the file.
2. **Review day.** Default: Friday. Say that this skill can't start on its own: they can ask on that day, or have their own scheduler run it (a Claude routine or cron). Help set that up only if they ask.

Don't ask about the rest. Say the defaults in the closing line and that they can change them: Now holds 5 at most, and ideas mentioned in passing get a "Park that?" rather than being saved.

## Where the settings live

The settings block always sits at the top of the list. Save the list's location in memory if memory exists; otherwise tell the user to name it when they start a session, or put it in their scheduled task's prompt. If there is nowhere to write at all, say that nothing will be kept between chats, give the list as text they can paste back next time, or suggest connecting a notes tool.

```markdown
Parking-lot settings
- Review day: Friday
- Now limit: 5
- Ideas in passing: ask (or: save)
```

In a task tool, put this block in the list's description or a pinned note. In a file, put it under the title.
