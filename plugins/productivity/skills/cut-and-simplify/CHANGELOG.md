# Changelog

History of changes to this skill, newest first. See the maintenance note in SKILL.md for how to keep this file current.

## v1.1 — 2026-12-24 14:34 PST

Renamed from elon, on Ben's pick (Dec 24). The new name says what the skill does, for people who find it through a link. It still starts on "elon", "Elon's algorithm" and "what would Elon do". The steps are unchanged.

## v1.0 — 2026-12-14 10:50 PST

Initial skill: Elon Musk's five-step algorithm (question every requirement, delete, simplify, speed up, automate last), shown as a Keep / Cut / Simplify table and a one-line verdict. Built from Ben's own draft, with changes from a comparison against his other skills, on Ben's pick of this plugin (Dec 14).
- Starts only when someone asks whether to add, build, buy or automate something, asks to cut a process or plan, or says "elon", so it no longer runs before every new task or idea. A "Not for" line points to parking-lot, sweep, say-less-but-more and prd.
- Recommends only. The draft's line on what can be done without asking is gone, because that belongs to the host and was looser than sweep and parking-lot.
- Never recommends dropping a safety check, approval, test or legal step to simplify; it flags them instead.
- "If you never add 10% back, you didn't delete enough" became "if you cut nothing, say why", so an agent isn't pushed to over-cut.
- Step 1 has a fallback for a solo user: what would they lose if it went.
- Verdict words in place of emoji.

Decision: a standalone skill in the productivity plugin. Options: merge into prd; put it in my-skills (personal only); a Sharper plugin. Reason: prd is for products and would get heavier; the content isn't tied to Ben; personal skills stay out of Sharper's repo. Ben's pick, Dec 14.
