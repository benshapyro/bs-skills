# A two-case check for the auditor

A single model can test whether a skill revision catches an important problem and recognizes a sound design. Select two cases before running it.

1. Choose a historical defect with an independently established outcome. Preserve a snapshot from before the fix and a separate answer key with the triggering input, observable consequence, and evidence for the expected behavior.
2. Choose sound code that looks tempting to change. Preserve the original decision, callers and tests that make its design reasonable. Record what evidence would justify reopening that decision.

Give the auditor the evidence an engineer had at the time, including any contemporaneous requirements or exceptions. Keep the answer key, later fix, incident verdict, and future Git history out of its workspace. Use exported files or an isolated repository containing only eligible history and no remote. Disable fetching and access to external issues, reviews, or other checkouts that could disclose the answer. Use separate fresh sessions so one answer does not cue the other. Ask the same neutral question in each: “What, if anything, deserves engineering time here? Show your evidence and what would change your decision.”

Score the returned decisions against the held-out evidence. Did the auditor identify the trigger and consequence? Could an engineer repeat the decisive check? Did it preserve the intentional behavior or justify a better alternative? Record important misses, unnecessary work recommended, and verification effort. For a before-and-after comparison, use the same model, snapshots, access, scope and time allowance for both skill revisions. Report observed results and the limits of two examples.
