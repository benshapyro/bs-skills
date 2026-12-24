# List formats

## A tool with custom fields (Notion, Airtable, a spreadsheet)

One field each: Bucket (a choice of Now, Next, Someday, Dropped, Done), Area, Due (a date), Source (text or link), Last reviewed (a date). In a database other people use, ask before adding fields.

## A tool without custom fields (Todoist, Apple Reminders, Things, Asana)

- **Bucket:** a section or label: now, next, someday, dropped. Done is the tool's own complete. Never complete an item to drop it: many tools hide completed items, and Dropped must stay visible.
- **Area:** a label or tag.
- **Due:** the tool's due date, only when real. Some tools send a reminder on that date; say so the first time.
- **Source and Last reviewed:** the first two lines of the item's notes, as `Source: ...` and `Reviewed: 2026-12-10`.

## A plain file

Keep it somewhere that lasts between sessions and isn't a code repo: `~/parking-lot.md` by default in Claude Code or Codex, or a notes page the Claude app or Cowork can write to.

```markdown
# Parking lot

Parking-lot settings
- Review day: Friday
- Now limit: 5
- Ideas in passing: ask

## Now
- Draft the conference talk · area: speaking · due 2026-12-20 · from: chat Dec 10 · reviewed 2026-12-10
  Notes go on indented lines.

## Next

## Someday

## Dropped

## Done
- Book the venue · done 2026-12-12
```

Moving an item means moving its line to another section.
