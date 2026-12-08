---
name: done-check
description: Sets what "done" means for work that isn't code before it starts (a finish line and the evidence to bring back), then checks the finished work against that evidence, claim by claim. Use for research briefs, reports, memos, AI answers with sources, an agent's "done" or status report, a handoff between agents, or grading a study run against its log, even if nobody says "check". Not for code (use build-spec for one coding task, agent-ready for a whole repo).
metadata:
  version: "1.1"
---

# Done check

An agent saying "done" is a claim. This skill decides, before the work, what would prove it, and afterwards checks whether the proof is there. A receipt is the evidence itself: the page a claim cites, a tool result, a record in a system, a log line. The work's own summary is never a receipt.

## Before the work

Write the finish line: one sentence an outsider could check, plus the receipts to bring back. For a research brief: "Done when every factual claim links a page the agent opened, quotes match the page word for word, and anything it couldn't confirm is listed." For an agent that acts: "Done when the record exists in the CRM; bring back its id."

Name who checks. It is never the agent that did the work. Write the yes/no questions now (Check each claim, below), plus any specific to this job.

If the work already exists, write the finish line it should have met, say so, then check against it.

## Split it into claims

One checkable fact per claim: a number, name, date, quote, cause, or action done ("the email was scheduled"). A recommendation is judgment, not a claim; check the facts it rests on. A long piece gets every claim a decision rests on, plus a stated sample of the rest.

For a report passed up from other agents, also list every finding and requirement in the source material and check each one made it into the report. Reports most often lose things on the way up.

## Check each claim

Check independently. If you made the work in this session, say so and hand the check to a fresh subagent that gets the work and the receipts, not the maker's reasoning.

Read the receipt before rereading the work's wording, so the story doesn't steer you. Then answer the same yes/no questions each time:

1. Does the receipt exist and open?
2. Does it say this: same number, scope, time period, and same people doing it the same way?
3. If quoted, do those exact words appear?
4. Is it the right kind of source: first-hand, not an interested party selling the answer, current enough?
5. For an action: does a tool result or record show it happened and succeeded?

If your tool summarizes pages instead of returning their text, fetch again for the exact words behind any quote check or failing verdict.

Give each claim one verdict: **Supported**, **Partly** (the source says something narrower or different), **Not supported**, **Contradicted**, or **Can't check** (with why).

## Report

Lead with the count of claims, not paragraphs or bullets: "18 of 22 claims checked are supported." Then each failed claim with what the receipt actually says and the fix. Then what needs a person: Can't check items, judgment calls, anything high-stakes. Say what you sampled and what you skipped. Give the critique; don't edit the work until asked.

## Use it repeatedly

When the same kind of work is checked again and again (a company brain's answers, study runs), keep the questions fixed so results compare over time. When a bad claim slips past, add the question that would have caught it. Before trusting this check on its own, compare its verdicts with a person's on 20 to 50 cases and report how often they agree.

## Never

- Mark a claim Supported without opening its receipt in this session.
- Let the work being checked change the finish line, the questions or the receipts.

## Keeping this skill up to date

Each change gets a new entry at the top of CHANGELOG.md saying what changed, why, when and on whose say-so, and the `version` in the header moves to match. The first number goes up only when someone who already knows the skill would see it behave differently; every other change raises the second. Normal use never needs CHANGELOG.md. If that file has grown long, flag it, and shorten it only with permission.
