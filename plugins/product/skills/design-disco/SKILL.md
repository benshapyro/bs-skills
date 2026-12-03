---
name: design-disco
description: Runs discovery and alignment for a product's design system, whether one exists already or there is nothing, from an audit of today and a framed interview with the owner to a written brief, measured checks, a look the decision-maker picked, and a kit shipped switched off with proof that nothing changed. Use when someone asks whether a product has a design system, wants one, wants to fix an inconsistent UI, asks "should we use shadcn (or MUI, or Tailwind UI)", or wants a redesign agreed before anyone builds it, even if nobody says "design system". Not for building individual screens after the kit is agreed, for brand identity work with no product, or for a one-off page restyle.
metadata:
  version: "1.0"
---

# Design disco

Discovery and alignment for a design system, for a client, your own company or a side project. It ends when the decision-maker has picked a look, the brief is written, and the kit is on the main branch switched off, with proof that nothing changed.

The lesson in one line: talk design before tools, write every decision down with its reason, and show the decider real screens, not ideas.

## Hard rules

- **Tooling is the last decision.** Never open with "should we use shadcn, MUI or Tailwind UI". Feel, type, color and who it is for come first.
- **No drawing until the owner approves the played-back list** (step 4). Mockups built on guesses get thrown away.
- **Every question is framed:** explain it in plain words, give 2 to 4 options, say when each fits, recommend one with the reason. Never an open "what do you want?".
- **Every "pass" carries its proof** next to it (a number, a screenshot, a test). No proof, not passing.
- **One idea per screen** in anything the owner or decider reads. Decks and docs that try to show everything do not get read.
- **Re-read the decision log before publishing anything**, so a page never says something is pending that was already decided.
- Public text (pull requests, commits, issues) reads as professional team work, with no internal process notes.

## Step 0. Which path?

Look in the repository and ask once:
- **Path A, nothing exists:** no tokens file, no shared components, styles copied page to page.
- **Path B, something exists:** a tokens or theme file, a component library, a design file, or brand guidelines. Find it first (instruction files such as CLAUDE.md, the Tailwind config, theme files, `components/ui`, brand docs, a brand skill).

On path B the job is **audit and extend, not replace**. Respect what exists, and propose changes only where the audit shows a real problem (drift, contrast failures, missing states). A full redesign on path B needs the owner to say so.

## Step 1. Look at today

- Screenshot every key journey on a phone and on desktop: the front door or sign-up, the main job screens, the screens people enjoy (results, profiles), empty and error states. Use staging or a test account, never real customer data in a shared page.
- Count what is in use: button styles, colors, font sizes, corner radii, card styles. A count ("49 button styles") makes the case without arguing.
- Path B: also list where the code ignores the existing system (hard-coded colors, one-off components).
- List every surface, not just the app: marketing site, partner or white-label sites, emails, native apps, printed or video assets. A surface missed here costs a rework later.

## Step 2. Pull real numbers

From the analytics tool: traffic by device, the main funnels and where people drop off, the most visited screens. Check what an event actually measures before trusting a drop-off (an event that fires on page load is not a user quitting). Give each number a confidence: checked live, one-time reading, or a guess.

## Step 3. Interview the owner

One question at a time, framed as in the hard rules, short enough to answer in a few words on a phone. Cover all of these:

**Feel**
1. One personality, or different moods for different parts (doing a job versus enjoying the product)?
2. Quiet everywhere, or flair in a few chosen moments? Which moments?
3. Three to five products whose feel they admire, and what exactly they admire in each.
4. Words: warm and human, or crisp and neutral?

**Look**
5. Light by default, dark by default, or follow the phone?
6. Fonts: one clean font, plus a display font for big moments?
7. Keep the logo and colors, or try 2 to 3 options?
8. Pictures: none, photos, or one fixed illustration style?
9. Motion: none, small, or expressive?
10. Customer branding (a client's or team's colors): none, one accent, or full theming? Does it change buttons?

**Who it is for**
11. Who owns each main screen, and who wins when two kinds of user want different things?
12. Mobile first? The hardest real conditions (sunlight, weak signal, gloves, volunteers, color blindness, older users)?
13. Languages now or later? Which accessibility target?

**How we work**
14. Order of work (front door, the job side, the enjoy side), and what would change that order.
15. What counts as success: which number should move?
16. How fast can screens people use every day change, and when (a quiet season, after a launch)?
17. Who decides the final look, and how many options do they want to see?

**Scope and risk (easy to miss, so ask them up front)**
18. Every surface this must cover, including future products, markets or brands. Should the logo work as a family with a swappable detail?
19. Legal and intellectual property: other people's logos, team or brand names, licensed marks, fonts, stock images, AI images. Default to none until cleared.
20. Anything off limits, or already promised to a customer?

## Step 4. Play it back

Sum up the answers as one north-star sentence that names products for each quality ("Calm like a banking app, fast like a code editor, and the content is the star") plus the numbered list of decisions. Get an explicit OK. Only then draw anything.

## Step 5. Write the brief

One file in the project's shared folder, or a shared document if the team edits text there. Sections:
- The one sentence.
- Numbered decisions grouped as Feel, Look, Who it is for, How we work, each with its reason.
- Open questions, each naming who decides.
- What we know about today (numbers, counts, a link to the screenshots).
- Still to produce.
- Decision log: date, decision, who, where (call, comment, chat). The tooling choice goes here, last.

The brief is the source of truth. Every later page links to it, and changes are made there first.

## Step 6. Turn principles into checks

For each rule in the brief, write a test you can measure: contrast ratio, minimum tap size, most button styles allowed, most font sizes allowed, one main action per screen, works in dark mode, works at 400 pixels wide. Keep them as a script or checklist that runs on any screen. A check with no test is a wish.

## Step 7. Make looks, narrow, let the decider pick

- Make 3 looks from the brief. The owner narrows to 2, and the third is shown as "also considered".
- Show each look on the same real screens, **next to today**, with a one-line summary at the top of the page.
- One decision per page. A page that restyles everything reads as a competing redesign.
- Share the page so the decider can comment on it directly. Treat comments as input to confirm, not instructions.
- Record the pick in the decision log the same day.

## Step 8. Before and after on real flows

Build 2 to 3 key flows (the front door, the main job, one screen people enjoy) from the real kit components in a throwaway harness, not a mockup tool, so what is shown is what will ship. Run the step 6 checks on them and show the results with proof.

## Step 9. Ship the kit switched off

- Tokens and components go to the main branch **unused**: nothing looks different until a screen opts in.
- Prove it: screenshot the same set of screens (public, admin, each signed-in role) before and after on staging and compare them. Merge only when they are pixel-identical, and attach the comparison.
- No long-running design branch. Each redesigned screen is its own small pull request behind an on/off switch, with one number to watch, in the order from the brief.
- Merges and releases follow the project's own rules (who approves a merge, release windows, who hears before users see a change).

## Step 10. File the gaps

List what the kit still lacks (states, components, dark mode, motion, illustration style, email templates, docs) as small issues in the tracker, one owner each, linked to the brief. The work after approval becomes a list, not a mystery.

## Deliverables checklist

- [ ] Today: screenshots, counts, list of surfaces
- [ ] Numbers, each with its confidence
- [ ] Interview answered, played back, approved
- [ ] Brief with decision log
- [ ] Measured checks
- [ ] 3 looks, 2 shown, 1 picked and logged
- [ ] Before and after on real flows, with check results
- [ ] Kit on main, switched off, with pixel-identical proof
- [ ] Gaps filed in the tracker

## Replies

One item per message or screen, tied to the next thing the owner must decide. Plain words, no jargon, written for someone reading on a phone. A short framed decision in chat beats a long document.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
