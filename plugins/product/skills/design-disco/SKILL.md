---
name: design-disco
description: Runs discovery and alignment for a product's design system, whether one exists already, there is nothing, or the product itself is not built yet, from an alignment gate and a framed interview to a core idea, a written brief, measured checks, a cold review, a look the decision-maker picked, and a kit. Use when someone asks whether a product has a design system, wants one, wants to fix an inconsistent UI, asks "should we use shadcn (or MUI, or Tailwind UI)", needs the brand, look and first screens for a new product, or wants a redesign agreed before anyone builds it, even if nobody says "design system". Not for building individual screens after the kit is agreed, for brand identity work with no product planned, or for a one-off page restyle.
metadata:
  version: "3.0"
---

# Design disco

Discovery and alignment for a design system, for a client, your own company or a side project. It ends when the decision-maker has picked a look, the brief and kit are written, and (for an existing product) the kit is on the main branch switched off, with proof that nothing changed.

The lesson in one line: align before drawing, find the idea before the look, check with numbers and fresh eyes before the decider sees anything, and show real screens, not ideas.

## Hard rules

- **Tooling is the last decision.** Never open with "should we use shadcn, MUI or Tailwind UI". Feel, type, color and who it is for come first.
- **No drawing until the gate is approved and the playback is OK'd** (steps 0 and 4). Mockups built on guesses get thrown away.
- **Every question is framed:** explain it in plain words, give 2 to 4 options, say when each fits, recommend one with the reason. Never an open "what do you want?".
- **Every "pass" carries its proof** next to it (a number, a screenshot, a test). No proof, not passing.
- **One idea per screen** in anything the owner or decider reads. Decks and docs that try to show everything do not get read.
- **One decision log per topic**, updated on every decision, with the options considered and which earlier decision it amends. **Re-read it before publishing anything**, so a page never says something is pending that was already decided.
- **Don't be different for its own sake, and don't repeat yourself by accident.** Common choices (large type, plain words, clear contrast) usually exist for good reasons, and a product stands out through its idea, voice and safety, not by making the design worse. But a choice that also matches the owner's last project, or your own usual look, has to be named out loud and approved, not arrived at by drift.
- **Examples in this skill show the form of an answer, never the answer.** They come from earlier engagements in different fields. Never lift an idea, palette, font or motion from them.
- **Safety and navigation patterns are decided on real app structure**, not on a style page. A style page can set the principle ("help is always one tap away"); where it lives is decided with the screens.
- Public text (pull requests, commits, issues) reads as professional team work, with no internal process notes.

## Step 0. Alignment gate and path

Before any question, post a short gate and get the owner's OK or edits. Scale it to the stakes and say which mode you picked:
- **Context** you are drawing on, after reading every input: the PRD or definition and its status, meeting notes and transcripts, earlier prototypes, the client's brand.
- **Agenda** of decisions you expect, in order.
- **Assumptions** you would otherwise make silently, as agenda items.
- **Research** you plan to do and what it should settle.
- **Product definition check:** how defined is the product? If the form (app, web, text messages) or the core flows are still open, keep the system form-neutral and label any screens as exploration. Flag it now, not after the brand is done.
- **Who decides, and in what order** (for example the owner, then the client, then users), and what each needs to see. Plan the decider's page from here (step 7).
- **Look-alike sources:** before any idea is drawn up, list the owner's recent design work (earlier briefs, kits, decks and design artifacts you can find, including ones made by Claude) and your own usual look. Write one line for each: its core idea, colours, type and motion. These are treated as already taken.
- **Bias check:** if the product gets its own brand or an endorsed one, hold back the client's current visual look until the feeling is decided, then use it only as a clash check. If it sits under their brand, read it right after "whose brand" and record only hard facts (name, colors, type, tone) as constraints.

Then pick the path:
- **Path A, nothing exists in the product:** a live product with no tokens file, no shared components, styles copied page to page.
- **Path B, something exists:** a tokens or theme file, a component library, a design file, or brand guidelines. Find it first (instruction files such as CLAUDE.md, the Tailwind config, theme files, `components/ui`, brand docs, a brand skill). The job is **audit and extend, not replace**. A full redesign on path B needs the owner to say so.
- **Path C, the product is not built yet:** no code, no users, maybe no chosen form. Brand, system and first screens are designed together. Steps 1 and 2 become "gather inputs" (below), and step 9 does not apply.

**Demo or simulation, with no product given:** make up a product as far as possible from the look-alike sources (a different field, audience and mood), say what you checked it against, and label everything as fictional.

## Step 1. Look at today (paths A and B)

- Screenshot every key journey on a phone and on desktop: the front door or sign-up, the main job screens, the screens people enjoy (results, profiles), empty and error states. Use staging or a test account, never real customer data in a shared page.
- Count what is in use: button styles, colors, font sizes, corner radii, card styles. A count ("49 button styles") makes the case without arguing.
- Path B: also list where the code ignores the existing system (hard-coded colors, one-off components).
- List every surface, not just the app: marketing site, partner or white-label sites, emails, native apps, text messages, printed or video assets. A surface missed here costs a rework later.

**Path C instead: gather inputs.** The client's existing brand and site (held back per the bias check), earlier prototypes and what was learned from them, meeting notes, the product definition and what is still open, and every surface the product might reach.

## Step 2. Pull real numbers (paths A and B)

From the analytics tool: traffic by device, the main funnels and where people drop off, the most visited screens. Check what an event actually measures before trusting a drop-off (an event that fires on page load is not a user quitting). Give each number a confidence: checked live, one-time reading, or a guess.

Path C: name the hardest real conditions instead (for example glare, noise, sweaty or gloved hands, weak signal, a hard day, first use) and any research on the audience.

## Step 3. Interview the owner

One question at a time, or two or three tightly related ones, framed as in the hard rules, short enough to answer in a few words on a phone. Research anything you could answer yourself instead of asking. After each answer, re-plan: drop questions it made moot, add ones it raised, and say when the agenda changes. Answers are input, not verdicts: if one conflicts with the goal or an earlier decision, say so.

**Brand (path C, or when the brand is in question)**
0a. Whose brand is it: its own name, endorsed by someone, under an existing brand, or fully standalone?
0b. The one feeling a person should get in the first seconds.
0c. Voice: the product's own voice, or a named character? What should it never sound like?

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
12. Mobile first? The hardest real conditions (sunlight, weak signal, gloves, volunteers, color blindness, older users, a bad day)?
13. Languages now or later? Which accessibility target?

**How we work**
14. Order of work (front door, the job side, the enjoy side), and what would change that order.
15. What counts as success: which number should move?
16. How fast can screens people use every day change, and when (a quiet season, after a launch)?
17. Who decides the final look, and how many options do they want to see?
18. Should looks be generated with a design tool (such as Juice), or made by the agent directly? If a tool, who runs it?

**Scope and risk (easy to miss, so ask them up front)**
19. Every surface this must cover, including future products, markets or brands. Should the logo work as a family with a swappable detail?
20. Legal and intellectual property: other people's logos, team or brand names, licensed marks, fonts, stock images, AI images. Default to none until cleared.
21. Anything off limits, or already promised to a customer?

Questions 3, 15, 17, 19 and 20 are asked on every path.

## Step 4. Find the idea, then play it back

**Widen first.** Look at references inside the category, to see what is overused, and outside it, for craft (well-made products the owner or the field admires). Then compare against the look-alike sources from step 0: the owner's own recent work and your usual look, not only the category. Weigh what you find against the "don't be different for its own sake" rule, and record the check in the brief.

**Core idea.** Brainstorm 5 to 7 candidate ideas the whole brand can hang on (a metaphor or a promise), drawn from at least four different territories (for example a place, an object, a role, a medium, a game, a ritual), and include one that is the deliberate opposite of the obvious answer. If two ideas share a territory, or one shares an idea, palette, type or motion with a look-alike source, replace it or label it as a deliberate reuse for the owner to approve. For each: how it would look, how it would sound, and the trap to watch for. Add guard rails for the audience in the form "an X, never a Y", written fresh for this product. The owner picks a shortlist to explore in step 7, or one to go with. For a small or internal product, shrink this to two or three ideas in one message.

**Principles and personality.** Write 3 to 5 principles as trade-offs ("quiet over clever") and the personality as what it is and what it never is.

**Playback.** Sum up as one north-star sentence that includes the core idea and names products for each quality ("Calm like a banking app, fast like a code editor, and the content is the star"), plus the numbered list of decisions. Get an explicit OK. Only then draw anything.

## Step 5. Write the brief

One file in the project's shared folder, or a shared document if the team edits text there. Sections:
- The one sentence, the core idea, principles and personality.
- Numbered decisions grouped as Brand, Feel, Look, Voice, Who it is for, How we work, each with its reason.
- Open questions, each naming who decides.
- What we know about today, or the inputs on path C (numbers, counts, a link to the screenshots).
- Still to produce.
- Look-alike check: what the idea and look were compared against, and what is shared, if anything.
- Decision log: date, decision, options considered, who, where (call, comment, chat). The tooling choice goes here, last.

The brief is the source of truth. Every later page links to it, and changes are made there first.

## Step 6. Turn principles into checks

For each rule in the brief, write a test you can measure. Always include:
- contrast ratio, measured at the worst point (text over a gradient, glow or image, not only on a flat background);
- text at 200% size without the layout breaking or anything sliding off screen;
- minimum tap size;
- anything safety-critical (help, crisis, undo) visible without scrolling and reachable in one tap;
- most button styles and font sizes allowed, one main action per screen, works in dark mode, works at 400 pixels wide.

Keep them as a script or checklist that runs on any screen. Run them on every look **before** a reviewer or the decider sees it. A check with no test is a wish.

## Step 7. Make looks, review cold, let the decider pick

**Making looks.** Use a design generator such as Juice only if the owner wants one (question 18); otherwise the agent (Claude, Codex or another) designs the looks directly. Either way:
- Brief short and open: the audience, the feeling, the idea and the must-haves (for example "say it's an AI", "a help link on screen", "readable in glare"). Fixing the layout, words and colors leaves only paint to change.
- Change one thing per comparison, and show each idea on two moments (an ordinary one and a hard one).
- With a tool, check its limits before writing prompts (one screen per run, side-by-side requests ignored, website runs not visible to the agent) and budget the runs.
- Mine the results for words and interactions as well as looks, and ignore features the tool invents.
- For a narrow choice (an accent color, a day page shade), hand-build swaps on one fixed screen instead of generating.

**Narrowing.** Make 3 looks from the brief, or one per shortlisted idea. The owner narrows to 2, and the rest are shown as "also considered". On paths A and B, show each look next to today.

**Cold review.** Before the decider sees the pick, send it to 3 to 5 reviewers (subagents where they exist, otherwise explicit fresh-eyes passes), each in a role chosen for this product and its hardest real users: for example a brand and visual designer, a UX researcher for the main audience, a motion designer if motion carries the idea, and a voice and safety reviewer for the domain. Always add one look-alike reviewer, given screenshots of the owner's recent work, the category leaders and your usual look, who answers one question: could this be mistaken for any of them? Give each the product facts and a short lens checklist, not your reasoning. Merge the findings and weigh them by how many reviewers raise them: what all of them flag is a must-fix; what one flags is a question, not a verdict. Fix what is clear within decided principles, and bring only the real calls to the owner.

**The decider's page.** Make it for the person named in step 0, in plain words, with internal notes removed (decision numbers, "decided by", internal names): a short look-and-feel page and a clean clickable walkthrough. One decision per page. Share it so the decider can comment directly, and treat comments as input to confirm, not instructions. The decider hears about a change before users see it. Record the pick in the decision log the same day.

## Step 8. Structure, then real flows

**Structure first.** Before skinning screens, decide the app's structure: the top bar, menu, home, sheets, and where help, settings and disclosure live. Name the quality bar and the products it is measured against ("would the Linear or Notion team rave about this?").

**Voice and copy.** Write the voice with "say this, not that" examples, what is fixed text written by people versus written by the product or AI, and, for sensitive or AI products, the safety rules (what it never says or does) and how it discloses that it is an AI. For a conversational product, design what the agent says and decides together with the screens, one moment at a time.

**Motion.** If motion carries the idea, write its states, triggers, timing and reduced-motion fallbacks.

**Flows.** Build 2 to 3 key flows (the front door, the main job, one screen people enjoy, and a hard moment where the audience has one). On paths A and B, use the real kit components in a throwaway harness, not a mockup tool, so what is shown is what will ship. On path C, build a scripted clickable prototype on the kit: owners react faster and more precisely to something they can click than to any document. Run the step 6 checks on them and show the results with proof. Keep old versions (v1, v2) next to the current one.

## Step 9. Ship the kit switched off (paths A and B)

- Tokens and components go to the main branch **unused**: nothing looks different until a screen opts in.
- Prove it: screenshot the same set of screens (public, admin, each signed-in role) before and after on staging and compare them. Merge only when they are pixel-identical, and attach the comparison.
- No long-running design branch. Each redesigned screen is its own small pull request behind an on/off switch, with one number to watch, in the order from the brief.
- Merges and releases follow the project's own rules (who approves a merge, release windows, who hears before users see a change).

## Step 10. File the gaps

List what the kit still lacks (states, components, dark mode, motion, illustration style, email templates, docs) as small issues in the tracker, one owner each, linked to the brief, or as a "not yet decided" list in the kit and one open-items list when there is no tracker yet. The work after approval becomes a list, not a mystery.

## Deliverables checklist

Every path:
- [ ] Gate approved, with who decides, the product definition check and the look-alike sources listed
- [ ] Interview answered; core idea, principles and personality; played back and approved
- [ ] Brief with decision log
- [ ] Measured checks, run before review
- [ ] Looks made, narrowed, cold reviewed, one picked and logged
- [ ] Decider's page (plain look-and-feel page and clean walkthrough)
- [ ] Structure, voice and copy, and key flows, with check results
- [ ] Gaps filed

Paths A and B add:
- [ ] Today: screenshots, counts, list of surfaces
- [ ] Numbers, each with its confidence
- [ ] Kit on main, switched off, with pixel-identical proof

Path C adds:
- [ ] Inputs gathered, every surface listed
- [ ] Kit page and tokens file, with a states table, rules for surfaces with no screen (text messages, email), and a not-yet-decided list
- [ ] Clickable prototype on the kit

## Replies

One item per message or screen, tied to the next thing the owner must decide. Plain words, no jargon, written for someone reading on a phone. A short framed decision in chat beats a long document.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
