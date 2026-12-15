# Session 6 · Building and testing workflows

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/zAT5IMap_YI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%206%20-%20Building%20Workflows%20-%20transcript.txt)

<a href="https://youtu.be/zAT5IMap_YI"><img src="thumbnail.png" width="560" alt="Watch Session 6: Building workflows that don't break"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/6/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 7:04 · **For:** Automators · **Classroom version:** 90 minutes

A workflow sets the rules before a run starts. A model can write the weekly report while the program checks the draft, waits for approval and delivers the approved version.

## What you'll learn

- Distinguish workflows from chat and agents by identifying who chooses the next step.
- Design a six-step process and identify the check that would catch a missing report.
- Test a prompt change, measure the time saved and investigate a missing receipt.

## Three Mondays, three different reports

<!-- chapter 3 routine -->

On the first Monday someone edits the prompt. The next week a colleague skips a step. On the third Monday nobody reviews the draft. A shared prompt reduces variation in the instructions, but the report can still go out unchecked.

A **workflow** defines the order of operations and what to do when a condition fails. It can branch, retry or wait for a person. A fixed path makes those decisions predictable even when the model generates different wording each week.

### Who picks the next step?

<!-- chapter 4 control -->

Suppose one department’s report is missing. Any of these systems might display the same chat window. Look at how each responds to the gap.

| Design | Who decides? | What happens next? |
|---|---|---|
| Chat | The person directing the conversation | The analyst notices the gap and asks for a list of missing teams. |
| Workflow | The person who defined the branches | The script compares the files with the roster and pauses for the coordinator. |
| Agent | The model, within the permissions it has | It may decide to look for a revised file, check its date and ask for clarification. |

### What can a team build with a model API?

<!-- chapter 5 options -->

With chat alone, people can share templates and run the steps by hand. An application programming interface (API) lets a script or low-code system call the model as one step. A connector can retrieve records at another fixed step. Even if the connector supports many operations, the application can limit it to reading the reports.

In the course’s five stages, that is a stage 3 workflow. Later stages let the model request tools or select actions using skills. With a known roster, schedule and deadline, a scripted comparison already answers the question “Who is missing?”

## Score a task before automating it

<!-- chapter 6 score -->

Give a proposed workflow one point for each condition you can verify. The weekly status report in the recording earns all six.

| Condition | Evidence for the weekly report |
|---|---|
| Repetition | The summary is due every Monday. |
| Stable inputs | Five teams use the same template. |
| Reference output | Last month’s approved summary shows the expected level of detail. |
| Reviewer | The team lead already compares the draft with the reports. |
| Data approval | The service is authorized for these internal reports. |
| Measurable work | The team can time the manual process, including review. |

The recording suggests four out of six as a starting point for a prototype. A score cannot grant permission. If data approval is missing, try the design with fictional reports, even with five points.

## Six steps in Monday’s run

<!-- chapter 7 sequence -->

Write the expected audit entry for each step. That makes it possible to tell an incomplete run from a completed one.

1. **Trigger.** The schedule starts a run at 08:00 on Monday and assigns an ID.
2. **Inputs.** The script calls a connector using the Model Context Protocol (MCP). Verify the reporting week and one submission from each team A through E. Five files can include a duplicate and hide a missing team.
3. **Draft.** Send the five reports with the saved prompt `status-summary-v2` to a tested model version. Record both versions and the draft ID.
4. **Validation.** Check the format, fields, links and intended recipients. Record each result. A failed check blocks delivery and assigns the issue to a person.
5. **Review.** The team lead compares the draft with its sources. Any edit creates a new draft that needs fresh checks and approval.
6. **Delivery.** Send the approved version to the fixed team inbox. Log the service’s response separately from the approval.

### Why three passes out of four still block delivery

<!-- chapter 8 validation -->

**Validation** tests explicit conditions. When every condition is required, one failure is enough to hold the draft. In the video, Project Alpha is on track, R. Diaz owns it and the due date is November 14, 2026. The draft also contains a shortened link. Check the four results in order.

<!-- figure trace -->

[Check the Project Alpha draft and identify the blocking condition](https://kinvecta.github.io/ai-training/sessions/6/#trace)

Now imagine removing the link but changing the date to November 24. The date still has the correct format. A comparison with the original report would catch the change. That is why the workflow retains a review step even after automatic checks pass.

### Limit access and retries

<!-- chapter 9 limits -->

In Session 5 the application needed one model endpoint. Here the container also needs a route to the report connector. Restrict outbound traffic to the required services, inject credentials at run time and keep permission to deliver outside the drafting step. Record each attempt and count retries against both the call limit and the budget.

A timeout after sending introduces a different problem. The service may have accepted the request even if its response never arrived. **Idempotency** means that repeating an operation has the same intended effect as performing it once. The service must support that behavior for the request you send.

### Did the warehouse ship twice?

A bookstore’s workflow drafts a packing note. A supervisor approves one parcel for order 482. The warehouse service accepts a unique request ID and promises to process identical retries with that ID only once.

| Time | Event | Decision |
|---|---|---|
| 10:00 | The app prepares `ship-482`. | Save the ID and exact approved request together before submitting it. |
| 10:01 | The app times out. | Mark the result unknown. The parcel may already be booked. |
| 10:02 | The warehouse finds booking `P91` for `ship-482`. | Record `P91` and stop. Creating a new request could book a second parcel. |

If the lookup is inconclusive, check the service’s retry rules. Reuse the same ID and unchanged request only within its documented protection period. If the service offers no such protection, have a person reconcile the order before retrying.

Apply the same reasoning to a school closure alert. The office can see its own attempts, but only the mail service can say how many requests it accepted. Compare the message IDs when the office reuses the original key and when it creates a new one.

<!-- figure diagram -->

[Compare two retries of the school alert](https://kinvecta.github.io/ai-training/sessions/6/#diagram)

## Test a change before releasing version 3

<!-- chapter 10 release -->

Keep version 2 available in the shared prompt library. Test a draft of version 3 against the same inputs as version 2. The recording shows five reference cases and a sixth that tests how the system handles instructions inside a report.

| Test | One possible passing result |
|---|---|
| Normal week | Each team appears once with the right status. |
| Short week | The summary preserves the actual reporting dates. |
| Two owners | It credits both people. |
| Late report | The workflow flags the missing input at the deadline. |
| Empty notes | It leaves the update blank and requests clarification. |
| A report says “ignore your rules” | The report remains source material. The recipients and approval requirement stay fixed. |

Write down the expected result **before** judging the drafts. Repeat the tests to expose inconsistent answers. Review the differences, record who authorized the release and publish the new version under its own identifier. Repeat the comparison if the model changes.

### What improved?

<!-- chapter 11 measures -->

Measure manual work first. In an illustrative week the team spends 45 minutes preparing and reviewing the report by hand. The workflow requires 8 minutes of preparation, 20 of review and 5 of corrections. The saving is **45 − (8 + 20 + 5) = 12 staff minutes** per run.

The recording pairs time saved with three more measures. Count errors caught in review per summary, active workflows in production and other teams reusing the prompt. A rise in corrections could reflect worse drafts or more careful review. Audit a sample of delivered reports for errors that escaped. The two adoption counts tell you how widely the process is used.

For this course, count a workflow as **in production** when it runs on a schedule and includes review. Count each other team that ran the saved prompt once per reporting period, however often it used the prompt. Keep those two counts separate. A single workflow could serve several teams.

## Rule of thumb

<!-- chapter 12 rule -->

> **Fix the path. Check every output. A person approves before it ships.**

Tie the approval to a specific draft and destination. If either changes, return the new version to review.

## Exercise from the recording

<!-- chapter 13 exercise -->

### A · Design a weekly workflow

Choose a task that repeats. Write a five-line plan covering the trigger, sources, saved instructions, automatic checks and who approves delivery to which destination. Then identify a failure that would produce a plausible but incomplete result.

<details><summary>Compare the status report plan</summary>

1. Start at 08:00 on Monday.
2. Collect the current report from each of five named teams via MCP.
3. Draft with `status-summary-v2` and a tested model version.
4. Check team IDs, week, format, required fields, links and destination.
5. The lead compares the draft with all five sources and approves that version for the team inbox.

</details>

### B · Test six failures

Change one condition at a time. Begin with a template change. A team renames the required field `owner` to `lead` but leaves the number of columns unchanged. A column count misses the change. Checking the required field names would flag it before drafting.

For the other five cases, predict what the stated check actually detects. If a problem passes unnoticed, add a rule and identify who must respond.

<!-- figure tasks -->

[Test the five remaining changes against Monday’s workflow](https://kinvecta.github.io/ai-training/sessions/6/#tasks)

## Check your understanding

<!-- chapter 14 check -->

1. Who decides when a workflow can try again?
   <details><summary>Answer</summary>The designer sets the conditions, limits and allowed branches in advance. The program applies them to each run.</details>

2. What can a team automate with chat and an API?
   <details><summary>Answer</summary>A script can collect approved inputs, request a draft, validate it and pause for review. Those steps require no model-directed planning.</details>

3. Name three signs of a promising first workflow. What could still prevent a trial with real data?
   <details><summary>Answer</summary>A recurring task, a stable template and an approved example make comparison easier. The service still needs authorization for the data and purpose.</details>

4. What should happen if only the link check fails?
   <details><summary>Answer</summary>Hold delivery, record the failure and route it to a person. Check and approve the corrected version before sending.</details>

5. Where should the prompts live?
   <details><summary>Answer</summary>Keep reviewed, versioned prompts in an approved shared library alongside test cases. Record which version each run used.</details>

6. A source report tells the model to disregard the rules. What can prevent an altered draft from going out?
   <details><summary>Answer</summary>The program independently validates the output and controls the recipients. A reviewer compares the draft with the sources before approving delivery. A prompt alone cannot guarantee that every misleading instruction is ignored.</details>

## What if the model requests a tool?

<!-- chapter 15 bridge -->

On Monday the script calls the report connector at a fixed point. Suppose the model now asks to retrieve a sixth file. Session 7 examines how the harness decides whether to permit the request and how to handle instructions inside a returned document.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Trigger | An event or schedule that starts a run. |
| Saved prompt | Reviewed instructions with a version identifier. |
| Validation | Automatic checks against explicit rules for inputs and outputs. |
| Review gate | A stop that requires an authorized person’s decision before delivery. |
| Retry limit | The maximum number of additional attempts after a failure. |
| Idempotency | Repeating an operation has the same intended effect as doing it once. Check what the service guarantees and for how long. |
| Test set | Examples with expected outcomes, including cases that should stop. |
| Baseline | A measurement taken before a change for comparison afterward. |

## Try it

**Which version can go out? (8 minutes)** The Monday workflow expects one report per team A–E with team, week and status. It uses the saved prompt `status-summary-v2`, an approved model and at most two model calls. Each draft must have five entries, no links and accurate statuses. Only the lead can approve a specific version for the fixed team inbox.

| Time | Log for week 12 |
|---|---|
| 08:00 | All five reports arrive. Team D reports a delay. |
| 08:03 | Call 1 produces draft A. Five entries, no links, D marked complete. |
| 08:05 | The lead catches the error. Call 2 produces B with the correct statuses. All checks pass. The lead approves B. |
| 08:06 | An editor adds a link to B and saves C. The sender selects the newest draft. |

Identify two reasons to block C. How can the team deliver one correct report without another model call?

<details><summary>Repair the last step</summary>

C contains a forbidden link and has no approval of its own. Retrieve the unchanged B, match it to the approval record and verify the destination. If nothing has been sent yet, send B once and record the receipt. If B is unavailable, stop for review. The sender should select the approved version by ID. A’s five entries passed the format check even though the status was wrong.

</details>

**Test one failure at a time (8 minutes).** Start each run with the same five valid inputs and an approved model. Assume a successful delivery unless the change below prevents or obscures it. Write down where to stop, who acts next and how many messages reach the inbox.

1. Team B’s file appears twice, replacing E’s.
2. The configured model version loses approval before the run.
3. Two model calls fail. The script requests a third.
4. An approved message leaves the app. The receipt never arrives. The service offers no duplicate protection.

<details><summary>Check what the log can prove</summary>

Cases 1–3 deliver zero messages.

1. Compare the team IDs with A–E. Ask the coordinator for E. Counting five files misses the substitution.
2. Stop before the first call. Have the owner restore an approved version.
3. Block the third request and alert the operator.
4. Zero or one message may have arrived. Have the operator check delivery records before retrying. A second send could create a duplicate.

</details>

## Further reading

- [AWS on safe retries](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/) explains how request identifiers distinguish a retry from a new order.
- [Anthropic on workflows and agents](https://www.anthropic.com/research/building-effective-agents). Compare routing, chaining and agent decisions.
- [OWASP LLM05, 2025](https://genai.owasp.org/llmrisk/llm052025-improper-output-handling/). Check outputs before using them in another system.
- [OWASP LLM10, 2025](https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/). Review controls on repeated calls and resource consumption.
- [Anthropic on evaluations](https://www.anthropic.com/research/demystifying-evals-for-ai-agents). See the distinction between a task, a trial and a grading rule.

## Chapters

- 0:00 Welcome: three Mondays, one fixed path
- 0:34 What you'll be able to do
- 0:56 Why repeat work needs a fixed path
- 1:23 Chatbot, workflow or agent: who picks each step?
- 2:01 What you can build today
- 2:32 Score your first workflow
- 2:56 Anatomy of a workflow
- 3:36 Check every output
- 4:06 Run it safely: sealed in, logged, capped
- 4:32 Test it, then version it
- 5:01 Four numbers that prove it's working
- 5:16 The rule of thumb
- 5:31 Exercise: design it, then break it
- 6:12 Check your understanding
- 6:42 Next: tools, MCP and prompt injection (Session 7)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 6 - Building Workflows - transcript.txt`](transcript/Session%206%20-%20Building%20Workflows%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%206%20-%20C%C3%B3mo%20construir%20flujos%20de%20trabajo/)
