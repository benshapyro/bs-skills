---
name: high-signal-words
metadata:
  version: "2.0"
description: "Finds the precise words for what the user means and explains each one so they learn it. Use on 'what's it called when...', 'what's the word for...' or 'is there a name for...', even when you already know the answer: the user wants the related words and how they differ, not just one word. Also use when the user asks for words, terms, or vocabulary for something, says they can't find the right word, describes something vaguely that has a known name, or is trying to name a feeling or think something through. Reads a vocabulary library (interfaces, design, motion, games, software, product, writing, AI agents, slides, sound, 3D art, marketing, emotions) and offers a diverse set, usually up to about 10, grouped so the different angles are visible. Not for looking up code syntax or for rewriting text."
---

# High-signal words

Goal: help the user find and learn the words for what they mean, in this moment. Offer a range of real options and let the user choose. Do not guess which one word they want and narrow to it. The exception is a direct question with a settled answer, such as "what's it called when...": give the name first, then the related words that help, often just a few. The words serve the user's intent; they are not a vocabulary quiz.

## The library

The library is in `references/` next to this file: 1,188 terms, one file per domain. Each entry has the term, a definition, "reach for it when", and sometimes "don't confuse with". Read only the domain files that match the situation, in full, one at a time (the largest is about 28 KB, so reading several at once can get cut off).

| Domain | File | Covers |
| --- | --- | --- |
| UI components and patterns | `references/ui-components.md` | Naming the thing on screen: components and their parts, overlays, states. |
| Layout, typography, color, and visual craft | `references/layout-visual.md` | How a screen is arranged and styled, and words for reviewing visual quality, such as bold, restraint, and polish. |
| UX principles, responsiveness, accessibility, and UI copy | `references/ux-accessibility.md` | How an interface behaves for people, including moving between overview and detail, consistency, screen sizes, perceived speed, accessibility, and small text. |
| Motion and animation | `references/motion.md` | Naming movement: timing, easing, springs, transitions, and polish. |
| Game feel, game development, rendering, and netcode | `references/game-feel-and-dev.md` | How a game feels to control, plus building it: animation, rendering, physics, AI, audio implementation, saves, netcode, and production. |
| Game design | `references/game-design.md` | Designing play: loops, mechanics, balance, economy, progression, pacing, onboarding, narrative, level and encounter design, and design process. |
| Software architecture, reliability, and engineering | `references/software.md` | Specifying and reviewing code and systems: correctness, failure, change, and operations. |
| Product, research, and strategy | `references/product-research.md` | Framing problems, gathering evidence, prioritizing, and business terms. |
| Writing, argument, and rhetoric | `references/writing-rhetoric.md` | Words for shaping and reviewing prose, arguments, and reasoning. |
| AI agents, context, and evaluation | `references/agents-ai.md` | Directing, checking, and debugging agent work. |
| Decks, slides, and data visualization | `references/decks-dataviz.md` | Decks and slides, plus charts: structure, and chart tricks that mislead. |
| Sound design and game audio | `references/sound-design.md` | Sound effects, ambience, music that reacts to play, mixing, loudness, and spatial audio. |
| 3D art pipeline | `references/3d-art.md` | Making 3D assets: modeling, sculpting, retopology, UVs, baking, texturing, rigging, and export. |
| Marketing and sales | `references/marketing-sales.md` | Reaching and winning customers: messaging, channels, leads, qualification, sales conversations, pricing, and launches. |
| Emotions, feelings, and introspection | `references/emotions.md` | Naming inner states precisely, plus emotion science, emotional patterns, regulation, and reflection practices, for expressing feelings and thinking things through. |
| Model minds and interpretability | `references/model-minds.md` | How models work inside and questions about model experience: interpretability methods, model self-reports and personas, alignment-related behaviors, and terms from debates about consciousness and welfare. |

`references/index.md` lists every term alphabetically with its file. It has no definitions, so use it when you already have a candidate word and need to find its entry. When you only have a description, search the domain files for words from it instead.

If these files are missing, tell the user the library is missing and where you looked. Do not invent library entries or present made-up definitions as coming from the library.

## Steps

1. Read the situation. Use the user's request, the current conversation, and any files or screens in front of you. Write down, in one or two sentences, what the user seems to be trying to make, fix, judge, express, or understand. If their description could mean two or three different things, note each reading; different readings are a reason to include different angles, not to pick one.
2. Pick the domains. Choose the one to three library domains that match and read their files. If nothing matches, search across `references/` for words from the user's description. For a game, "game design" and "game feel and game development" are separate domains; add "motion" when it touches how something moves, jumps, or hits (squash and stretch, anticipation, and follow-through are there), and "sound design" or "3D art pipeline" when it touches audio or art. When the user is describing or exploring their own thoughts or feelings, or using you as a thought partner, use "emotions, feelings, and introspection". When the situation is about how models work inside, what models say about themselves, or questions about model intelligence, consciousness, or welfare, use "model minds and interpretability"; add "AI agents" when it touches directing or evaluating agent work.
3. Match situations, not keywords. Look for entries whose "reach for it when" or definition matches what the user is describing, including vague phrases like "the popup from the bottom", "it feels floaty", "it waits for the server", or "I feel bad about it".
4. Gather a diverse set of options, usually up to about 10. Collect more candidates than you will show, then choose for range:
   - Include close neighbors: words that are similar but differ in meaning (for example hitstop, impact frame, and screen shake; or shame, guilt, and embarrassment), so the user can see the distinctions.
   - Include different angles on the same situation, which may be starkly different. Examples of angles: the player's experience vs how it is built; moment-to-moment feel vs long-term design or progression; the cause vs the symptom; visual vs audio vs controls; the design choice vs how to test it; the feeling itself vs the thinking pattern behind it vs a way of working with it.
   - Do not rank the options as "best fit first" and do not present them as points on one scale. The options usually differ along several dimensions at once.
   - Return fewer than about 10 only when fewer genuinely distinct options exist. Do not pad with words that don't fit.
5. Group the options so the diversity is visible. Put close neighbors in the same group, and give each group or angle a short label and one line saying what that angle is about and how it differs from the others. If the options don't fall into natural groups, list them without forcing groups.
6. Explain each word so the user learns it:
   - **Meaning:** the plain meaning, from the library definition; don't invent a new meaning. One or two sentences that teach the concept, not just a label.
   - **Example:** one concrete example of the word in use, ideally tied to what the user is working on (for example "a 4-frame pause when the sword connects").
   - **Differs from:** how it differs from the nearby options in its group, or from the term it is easily confused with.
   Keep each word's explanation to about three short lines.
7. Flag risks, briefly, on the words they apply to:
   - a word that names something close but different from what the user described (use the "don't confuse with" note), and how it differs
   - a word with more than one meaning across fields (for example "rubber-banding" in difficulty, networking, and overscroll; "hook" in writing, games, and agent tooling; "sandbox" in games and agent tooling; "persona" in user research and model behavior; "introspection" in self-reflection and model research)
   - a word that asks for more of something, such as whitespace, weight contrast, visual hierarchy, or bold. By name alone, AI tools often don't go far enough with these, so tell the user to say how much and where. Entries marked "often weak by name alone" say what to add
   - a word that would over-specify how to build something when the user only cares about the outcome
   - a term about contested claims, such as model consciousness, model welfare, or model introspection: keep the library's caveat that the question is open
8. Say when words won't help. If a concrete reference, screenshot, or example would communicate better than any term (often true for open-ended taste calls), say so and suggest what reference to use. When the user is reacting to a design they were shown, also ask "What did you think this meant?" about the part that bothered them. A misread color or label can explain more than any term.
9. Let the user choose. End by asking which words fit, or just stop after the options. Do not pick for them. If they choose, you can then rewrite their request using the chosen words, keeping their intent and not adding requirements. For a word that asks for more of something, include how much and where: "strong visual hierarchy" becomes "make revenue the first thing people see, about twice the size of anything else". Use what the user told you; if you had to suggest the amount or the place, say so, so they can change it.

## When the user is describing their own feelings

When the user is describing their own thoughts or feelings, or thinking something through with you, offer candidate words for them to consider, and never tell them what they feel or diagnose them. Phrase options as possibilities ("some people would call this...", "does any of these fit?"), include words that point in different directions, and let the user decide which, if any, is right. Do not label their state with clinical terms. If what they describe suggests they are in serious distress, respond with care and suggest they talk to someone they trust or a professional.

## Output shape

Group label: one line on the angle.
- **Word**: meaning. Example. How it differs from nearby options.

Then the next group, and so on. Then any cautions and, if relevant, the note that a reference would help more.

## Rules

- Offer options; don't assume which word the user wants.
- Explain every word you return. The aim is that the user learns the words over time and needs this skill less, except when new vocabulary is added.
- Don't use a library term with a meaning different from its library definition.
- If the right word isn't in the library, you may suggest it, but label it "not in library" and define it conservatively.
- Don't lecture. Explanations teach each word briefly; keep the whole answer scannable.
- This skill suggests words; it does not change files, post, or send anything.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
