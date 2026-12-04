# A reusable method for auditing a software codebase

Start with what people rely on the software to do. For each important workflow, write down what must be true, trace where the code makes it true, and choose a check that would reveal if it were false. That gives you a basis for deciding what to fix, what to investigate, and what to leave alone.

## 1. Define quality for this project

Write a short **quality brief** before grading any code. Start with the product’s purpose, who depends on it, and its most important workflows. For each workflow, complete this sentence:

> When **[person or system]** does **[action]**, they must get **[observable result]**, even when **[realistic complication]**. If that fails, **[person]** suffers **[consequence]**. We know this is expected because **[source]**.

For example, “When an operations lead exports April’s activity, every April record must appear exactly once, including records created in the final second. An omission makes the monthly report undercount activity.” Whether “April” means UTC or the customer’s local time is a product decision. If the evidence leaves that open, the audit should say so.

Four questions apply broadly:

| Quality | Question to answer |
|---|---|
| Correctness | Does the user get the promised result, including at boundaries and with older supported data? |
| Reliability | If work is interrupted, delayed, or tried twice, can the system recover to a correct state? |
| Maintainability | For a likely future change, can an engineer locate the rule, identify affected callers, and change it without overlooking another copy? |
| Testability | Can the team create the conditions that matter, observe the result, and tell why a check failed? |

The **checks** depend on the project. A database-backed service may need a test for two requests changing the same record. A mobile app may need an offline-and-reconnect test. The language and framework determine which type checks, lifecycle rules, and test tools apply. A public form warrants keyboard accessibility checks. Sensitive records warrant access-control review. A mature service with existing customers warrants attention to older data, deployment order, and recovery. A prototype may reasonably accept manual recovery if the cost is small and someone owns it.

## 2. Map the system and choose the depth

Use two views together.

- **Structure.** Start with people, external systems, and the product boundary. Identify deployable applications, services, background workers, and data stores. Within a relevant service, descend through directories and files to the function that makes a decision. Inspect the data type or shared abstraction when its meaning affects the answer. For instance, a field called `endDate` tells you little until you know its time zone, precision, and whether the endpoint is included. This selective zoom follows the C4 approach. [C4 model diagrams](https://c4model.com/diagrams)
- **Behavior.** Follow one real action across those boxes. For an emailed report, trace the export button → backend request → database selection → file creation → email provider → result the user sees. At each handoff, record what passes across, who owns the result, and what happens on failure. A provider accepting an email and a customer receiving it are different observations.

Select a small initial set of workflows based on the cost of failure, how often people depend on them, recent changes or incidents, and uncertainty. Include a representative ordinary path so a review concentrated on troubled areas does not become a verdict on the entire codebase.

**Go deeper when the answer could change a decision.** If two callers interpret `endDate` differently, inspect the shared type, both callers, and their tests. If the discrepancy could affect every export, widen the scope to other callers of that rule. Stop when the evidence supports a decision, or when the remaining question needs different access. Keep a coverage log by workflow and revision showing what was traced in depth, what was sampled and why, what was skipped, and what new evidence changed the scope.

## 3. Gather evidence that can answer the question

| Technique | What it can establish | Its limit |
|---|---|---|
| Read code and configuration | Which rule runs, who calls it, what gets stored, and which safeguards exist. Follow the normal entry point through to the result. | A branch in source may be unreachable or disabled in the deployed version. |
| Run automated checks | Whether the project builds and whether its configured tools detect type errors, broken rules, or suspicious patterns. Record the command, version, and result. | A clean run covers only enabled rules. A warning needs investigation before it becomes a finding. |
| Read and run tests | Which promises the team checks. Add a focused case in an isolated environment when a consequential claim can be tested directly. | Passing tests can encode the wrong expectation. A simulated dependency can hide a real integration failure. |
| Read change history | Where fixes recur, which files change together, and why a tradeoff was made. | Frequent edits can reflect active development. One Microsoft study found relative change measures more informative than raw change volume in the system studied. Use history to choose where to read. [Microsoft Research study](https://www.microsoft.com/en-us/research/publication/use-of-relative-code-churn-measures-to-predict-system-defect-density/) |
| Inspect runtime evidence | Which deployed version was affected, what users experienced, and how often it happened during a stated period. Compare user-visible outcomes with internal logs or metrics. | Missing instrumentation, filtered logs, or a short observation window can hide failures. A successful request can still produce an incomplete report. [Google SRE monitoring guidance](https://sre.google/sre-book/monitoring-distributed-systems/) |

For a consequential finding, have a second reviewer try to disprove the exact claim. They might find an earlier validation step, a database constraint, or a deployment setting that changes the conclusion. Narrow or withdraw the finding when that evidence warrants it.

## 4. Turn findings into decisions

A **confirmed defect** has an established expectation and evidence that the software violates it under stated conditions. A **suspected risk** has a plausible failure path and a specific missing check. An **improvement opportunity** identifies a future task that is harder or riskier than necessary, with an example. A reasonable tradeoff deserves a recorded rationale. A stylistic preference can be dropped unless it has an observable consequence.

Use this template once per meaningful finding:

| Field | What to record |
|---|---|
| ID, title, and kind | Stable ID, plain-English consequence, and defect / risk / opportunity. |
| Expected and observed | Who depends on the behavior, what should happen, what actually happened, and under which conditions. |
| Location and evidence | Revision, file and function or line, relevant callers, command or observation, and exact result. |
| Impact and likelihood | Who is affected, how seriously, how often they encounter the trigger, and the basis for that estimate. Write *unknown* where necessary. |
| Confidence and limits | How sure you are of the technical claim, what could disprove it, and which environments or users the evidence covers. |
| Decision | Fix, investigate, schedule, or leave alone. State why, estimated effort, dependencies, and risk introduced by changing it. |
| Verification and ownership | Owner, acceptance check, behavior to preserve, and any production follow-up or trigger for reopening. |

Rank findings by **consequence and likelihood first**. Then use effort, change risk, and dependencies to sequence the work. Confidence is separate from urgency. A suspected loss of important records can justify an immediate, inexpensive investigation. A confirmed inconsistency in a rarely used internal label can reasonably wait.

## 5. Build a plan engineers can deliver in pieces

Group findings only when evidence points to the same underlying cause. Two reports missing records may share one date-selection rule, or they may have unrelated failures. Check the callers before planning a common fix.

Give each change one intended outcome, an owner, prerequisites, behavior to preserve, and an acceptance check. A useful sequence is to establish the expected behavior with a test, fix the smallest responsible component, check other affected callers, and then measure any production impact. A broader refactor earns its own place in the plan only if it addresses a demonstrated cost.

For the product leader, summarize the top decisions on one page. Include what works and should be preserved, what deserves attention first, who takes the next action, and what uncertainty could change the order. Engineers should be able to follow each decision back to its finding and evidence.

## 6. Match verification to the claim

| Claim | Evidence needed to close it |
|---|---|
| **A bug was fixed** | Run the same case before and after. See it fail for the predicted reason, then pass. Check nearby cases that should still behave as before. Use the normal product entry point if the claim covers the whole workflow. |
| **A refactor preserved behavior** | Before editing, capture representative outputs, errors, and meaningful side effects through the interfaces callers use. Replay those cases afterward, including older supported inputs. Record which behavior the comparison covers. |
| **Performance improved** | Choose the user-relevant measure and target first. Record a baseline, then repeat with comparable data, load, hardware, and cache state. Report variation across runs and check that errors or resource costs did not rise unacceptably. |
| **Customers now experience fewer failures** | Identify the deployed version, affected population, observation window, and measure, such as incomplete exports per 1,000 exports. Compare the failure rate before and after the change using the same definition, comparable populations and workloads, and the same denominator. Without a baseline, report only the observed rate. Confirm the triggering condition occurred in that window. If no multi-page export ran, for example, a quiet dashboard tells you nothing about multi-page exports. Keep the claim open until someone with access checks it. |

## Worked example — a monthly export drops a record

**Discovery.** Consider a reporting product whose fictional requirement is “include every record created during the selected UTC month.” Tracing the export leads to a database query that includes timestamps up to and including `April 30 23:59:59`. The records store milliseconds. That raises a specific question about the final 999 milliseconds of the month.

**Evidence.** I ran an isolated SQLite demonstration with six synthetic records. The product is fictional. The query results below were measured.

| Record time, UTC | Expected in April | Original query | Revised query |
|---|---:|---:|---:|
| March 31, 23:59:59.999 | No | No | No |
| April 1, 00:00:00 | Yes | Yes | Yes |
| April 15, 12:30:00 | Yes | Yes | Yes |
| April 30, 23:59:59.000 | Yes | Yes | Yes |
| April 30, 23:59:59.999 | Yes | **No** | **Yes** |
| May 1, 00:00:00 | No | No | No |

**Finding and decision.** The original query returned three of four expected records. This confirms a correctness defect in the demonstrated query. The consequence is an understated report whenever a record lands in the omitted interval. The frequency and historical impact in a real product remain unknown. I would prioritize the small query correction after confirming the product’s time-zone rule. Reissuing historical reports would be a separate decision requiring evidence of affected records and downstream use.

**Change and verification.** The revised query includes timestamps **at or after the start of April and strictly before the start of May**. On the same data it returned all four expected records and excluded both neighboring months. In a repository, the first change would pair that correction with the failing boundary test. The next check would run the actual export and compare its record IDs with the expected set, preserving ordering and file format. Only a comparison against real source records and past exports could establish whether customers need corrected reports.
