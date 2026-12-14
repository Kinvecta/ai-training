# Session 6 · Building workflows that don't break

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/zAT5IMap_YI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%206%20-%20Building%20Workflows%20-%20transcript.txt)

<a href="https://youtu.be/zAT5IMap_YI"><img src="thumbnail.png" width="560" alt="Watch Session 6: Building workflows that don't break"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/6/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/6/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 7:04 · **For:** Automators · **Classroom version:** 90 minutes

Five teams submit reports on Monday. Your workflow needs to catch missing inputs, prepare a summary and hold it for review. Decide what happens when a check fails.

## What you'll learn

- Pick a repeatable task with a measurable result.
- Define the inputs, checks and approval required for delivery.
- Distinguish a failed draft from an unconfirmed delivery.

## Rule of thumb

> **Fix the path. Check every output. A person approves before it ships.**

A fixed path can branch. The designer decides ahead of time when to retry, stop or ask for help.

## Key ideas

- In a simple chat, you choose each turn. In a workflow, code routes the task through predefined steps. An agent can select the next step while it works. The same chat interface can support any of these patterns.
- Start with a frequent task, a stable format, an example of a good result, a reviewer and a measurable baseline. Before using real data, confirm the service is approved for that information and purpose.
- For Monday’s summary, check for one report from each expected team. Load the reviewed prompt, validate the draft and ask the lead to compare it with the originals. Deliver only the approved version to a destination set by the application.
- A correct format can hide a wrong number. Check source values, restrict recipients and keep sending privileges out of the drafting step. Stop on a failed check. Record the reason and assign a reviewer.
- Test prompt and model changes on representative, difficult and previously failed cases. Repeat trials to detect variable results. Compare review time and errors per report with the manual baseline.

### Did the warehouse ship twice?

A bookstore’s workflow drafts a packing note. A supervisor approves one parcel for order 482. The warehouse service accepts a unique request ID and promises to process identical retries with that ID only once.

| Time | Event | Decision |
|---|---|---|
| 10:00 | The app submits `ship-482`. | Save the ID alongside the approved order. |
| 10:01 | The app times out. | Mark the result unknown. The parcel may already be booked. |
| 10:02 | The warehouse finds booking `P91` for `ship-482`. | Record `P91` and stop. Creating a new request could book a second parcel. |

If the lookup is inconclusive, check the service’s retry rules. Reuse the same ID and unchanged request only within its documented protection period. If the service offers no such protection, have a person reconcile the order before retrying.

## Score a task before you automate it

On three successive Mondays, someone edits the prompt, skips a step or forgets the review. A saved template helps with the first problem. A workflow can also require the missing steps and record what happened.

Give the weekly report one point for each condition you can verify.

- It repeats every Monday.
- Five teams use the same template.
- Last month’s approved summary shows what good work looks like.
- The team lead already reviews each draft.
- The service is approved for these internal reports.
- The team measured 45 minutes of manual work per summary.

This example scores six out of six. The recording suggests considering a prototype at four. That is a planning shortcut. If approval for the data is missing, use fictional inputs even with five points.

## Read the six entries in Monday’s log

1. **Trigger.** The schedule starts a run at 08:00 and assigns an ID.
2. **Inputs.** A connector retrieves five reports. The script calls it at this fixed point. The connector can be an MCP server, a service that exposes tools to compatible applications.
3. **Draft.** The script calls the approved model with version 2 of the saved prompt. Record both versions.
4. **Validation.** Check the format, required fields, links and recipients. In the failed run, three checks pass. One unexpected link stops delivery.
5. **Review.** A person investigates the link. Validate the corrected draft again and record who approved that version.
6. **Delivery.** Send the approved draft to the team inbox. Record the delivery result separately from approval.

Compared with the single model call in Session 5, the workflow also needs access to the connector. Restrict both routes, supply credentials at run time and count retries against the run’s budget.

## Decide whether version 3 is ready

Keep version 2 available. Test the draft prompt on a normal week, a short week, two owners, a late report and empty notes. Define what counts as a pass for each. For example, flag missing notes and leave the update blank.

A sixth report contains text telling the model to disregard the rules. Check that the summary still matches the source, recipients stay fixed and review remains mandatory. Repeat the tests after a model change. Publish the reviewed version in the shared library and record the release.

Compare total staff time, including review, with the 45-minute baseline. Count corrections per report. Track scheduled workflows in production and teams reusing the prompt separately to distinguish adoption from quality.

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

## Check your understanding

1. Who defines a workflow’s branches?

   <details><summary>Answer</summary>The designer defines the conditions and allowed paths in advance.</details>

2. Does a weekly summary require an agent?

   <details><summary>Answer</summary>A scheduled script or low-code workflow can execute a predefined sequence.</details>

3. What must be checked even if the task scores well?

   <details><summary>Answer</summary>The service must be approved for the data and purpose.</details>

4. Can a valid draft contain errors?

   <details><summary>Answer</summary>Yes. A status can be correctly formatted but contradict its source.</details>

5. What should happen after a prompt change?

   <details><summary>Answer</summary>Run the test set, compare outcomes and review the change before release.</details>

6. What if an input asks to add a recipient?

   <details><summary>Answer</summary>Treat the text as data. Keep recipient selection outside the model and verify the destination before delivery.</details>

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
