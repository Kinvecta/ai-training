# Session 2 · AI resilience when models change

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/BnhkCMgtz7A) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%202%20-%20AI%20Resilience%20-%20transcript.txt)

<a href="https://youtu.be/BnhkCMgtz7A"><img src="thumbnail.png" width="560" alt="Watch Session 2: AI resilience: switch models and vendors without rebuilding"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/2/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 8:41 · **For:** Everyone · **Classroom version:** 90 minutes

A model can disappear on a provider’s schedule. AI resilience is the ability to keep a workflow running and demonstrate that the replacement still does the job.

## What you'll learn

- Distinguish four kinds of change and identify the dependencies each exposes.
- Trace a model change from a configuration file to a scored result.
- Audit seven parts of a workflow and plan for a retirement in 30 days.

## What survives a switch?

<!-- chapter 3 resilience -->

In Session 1 the model generated a response while the harness supplied files, called tools and enforced permissions. Those parts have different lifetimes. A provider may retire a version. A price change can make a weekly report too expensive. A change in data handling may put a previously approved service outside your organization’s rules.

Start with the work that must continue. Suppose an analyst prepares a report from a spreadsheet every Friday. The finance team expects a total for each currency and a list of rows with missing information. An alternative has to preserve both results. Generating a fluent paragraph on Friday would satisfy neither requirement.

### What does it mean to be vendor agnostic?

<!-- chapter 4 ownership -->

A team is **vendor agnostic** for a particular task when it can move that task to another provider at an acceptable cost. The recording separates what you rent, such as access to a hosted model or an app, from what you control. Control means you can retrieve, change, test and reuse the work.

The boundary between the two is an **interface**. In our report, the application asks for `amount` and `currency` in each row. An adapter translates between those fields and the provider’s format. If the next service represents missing values differently, the adapter may need to change while the spreadsheet formulas stay intact.

### Four changes that can look like one

<!-- chapter 5 switches -->

| Change | What could break? | What to test |
|---|---|---|
| Model version | The same prompt produces different classifications. | Run the saved cases on both versions. |
| Provider | The new service encodes tool requests differently. | Translate one request and check the returned fields. |
| Endpoint | A cloud route to the same model needs different credentials. | Confirm the destination, access and data policy. |
| Harness | A new app cannot see the workbook’s active sheet. | Name the sheet explicitly and verify the selected rows. |

### Four claims to challenge

<!-- chapter 6 beliefs -->

1. **We need several vendors in production.** A team running one service can rehearse a switch with an approved alternative.
2. **Our gateway makes us portable.** A gateway routes a request. What happens to instructions saved only in the old app?
3. **A switch always means rebuilding.** Compatible interfaces can reduce the edit to one line. The evidence for making it takes longer.
4. **We must stick to common features.** Use a specialized feature behind a clearly defined interface and document what the fallback loses.

## Seven foundations and a feedback loop

<!-- chapter 7 loop -->

Follow the report through the system. A tool reads the approved workbook. A packaged program runs the transformation. The team reviews its software and maintains instructions for how to handle exceptions. A common interface passes the data to the model. Finally, the team compares the output with known answers.

That last step closes the loop. When a test fails, use the recorded input and settings to locate the cause. A missing sheet calls for a different repair than an incorrect calculation. These seven foundations are a planning framework from the course. Some teams rely on a supplier for part of it.

### What evidence can the team carry away?

<!-- chapter 8 foundations -->

| Foundation | What you should be able to show |
|---|---|
| Approved tools | A list of connections, including MCP tools, their permissions and a test call. |
| Containers | The exact image and runtime settings used in testing. Confirm approval for the new use. |
| Scanning | Results of checking changed components and who reviewed the findings. |
| Skills | A reviewed, versioned package of instructions and supporting files. |
| Code packages | Approved dependencies with recorded versions so another team can recreate the environment. |
| API layer | Stable input and output fields, plus settings for endpoint, model and prompt version. |
| Stored evaluations | Test inputs, expected results, scoring rules and past runs. |

### When a one-line edit is enough

<!-- chapter 9 configuration -->

The recording shows two runs of a summary workflow. Its configuration specifies a gateway, a model, a response format called a **schema**, and a prompt version. The names below are illustrative. Follow the two runs and identify which line changed.

<!-- figure trace -->

[Compare the two configurations](https://kinvecta.github.io/ai-training/sessions/2/#trace)

The fields `summary` and `fields` are present in both responses. That observation establishes structural compatibility for these runs. To test meaning, compare each returned amount with its source and check how the model handles a missing currency. A valid field can contain an invented value.

**Which version actually ran?** A pinned identifier names a specific release while an alias such as `latest` can point to a different release tomorrow. Save both the requested name and the version the service reports, when available. If the service only returns the alias, get the routing record before attributing a change to a particular model. A pin helps reproduce a run only while that release remains available.

### One skill in three applications

<!-- chapter 10 skills -->

A **skill** packages instructions with any files they depend on. A team reviews a version, checks its contents and stores it in an internal registry. In the recording, harnesses A and B run it successfully. Harness C reads the instructions but fails to locate a file. Fix the reference, publish a reviewed revision and repeat the test in all three.

A useful test has two sheets with different totals. Ask for May by name. A correct calculation on April’s rows should fail the test.

## What did the score change tell us?

<!-- chapter 11 drift -->

An **evaluation** pairs an input with an expected result and a scoring rule. Save enough information to repeat it. A **baseline** is the performance of the current system under those conditions. Compare repeated runs on the same cases to see how much scores fluctuate.

In the recording’s illustrative chart, the score falls to **0.48** in week 7, below the **0.70** threshold. The drop coincides with a model change. Replay both versions on the same inputs with the same instructions and tools. If the difference persists, you have evidence of a change in model behavior.

Later, the score slides as the work changes. This is **use-case drift**. A test suite made entirely of digital invoices could keep scoring well while more customers send scans. Keep a stable set for comparison and a recent sample to detect changes in the work. The shape of a curve alone cannot tell you the cause.

### Why did the printer reject six labels?

A warehouse supervisor tests a replacement model on 20 fictional shipping orders. The team expects a bin code such as `B-07`. The label printer rejects extra words. The team switches models and rewrites the instruction to ask for a description. Only 14 labels print. Which change matters?

The supervisor tries all four combinations on the same orders. A label passes only if the printer accepts it and the code matches the order.

| Instruction | Current model | Candidate |
|---|---|---|
| “Return only the bin code.” | 20/20 | 20/20 |
| “Describe the bin location.” | 13/20 | 14/20 |

**Read across a row** to compare models under the same instruction. **Read down a column** to see what changed with the wording. On these orders, both models perform worse with “describe.” One rejected label reads “Bin B-07,” which contains the right code in an unusable format.

**Next test.** Keep the precise instruction, repeat the comparison on unseen orders and track wrong codes separately from rejected labels. A wrong code that prints could misroute a shipment.

### When the mix of invoices changes

One reader does better on digital originals and the other on scans. Estimate next month’s accuracy by weighting each rate by its share of the workload. Change the share of scans while holding both readers fixed.

<!-- figure diagram -->

[Test the invoice readers](https://kinvecta.github.io/ai-training/sessions/2/#diagram)

## Rule of thumb

<!-- chapter 12 rule -->

> **Rent the model. Own the connections. Own the know-how. Own the proof.**

The tools and API carry the connections. The prompts and skills carry the method. The saved inputs, scores and decisions let another person reproduce the comparison.

## How to approve a replacement

<!-- chapter 13 playbook -->

1. **Record the change.** Confirm the deadline and identify who can approve the replacement.
2. **Preserve a baseline.** Pin a specific version where possible. Record the endpoint, prompt and tool versions. Pinning cannot prevent retirement.
3. **Set the criteria first.** Agree on a minimum score and any disqualifying error, such as an invented currency.
4. **Run both systems.** Compare the same cases, inspect individual failures and repeat uncertain trials.
5. **Decide.** If the candidate passes, obtain approval and change the configuration. Otherwise keep the old version while available and authorized. Prepare a manual process before the deadline.
6. **Monitor.** Repeat checks on a schedule and after each change. Record when to revert or use the manual process.

## Exercise from the recording

<!-- chapter 14 exercise -->

### A · Audit a weekly workflow

For each of the seven foundations, record who controls it and what evidence you can retrieve. Distinguish a missing capability from one your workflow does not need. Try these decisions for the Friday report.

<!-- figure tasks -->

[Audit the team’s evidence](https://kinvecta.github.io/ai-training/sessions/2/#tasks)

### B · Plan for a retirement in 30 days

Where is the model named? Which saved cases would prove the new one works? Which instructions depend on the old app? Who approves the change? Identify the single gap that most threatens next Friday’s report and assign someone to close it.

<details><summary>Compare a handoff plan</summary>

If nobody can reproduce last month’s score, have a finance reviewer label several workbooks now. Include one with multiple currencies and one with a missing currency. Run the old system before access ends. Require the replacement to reproduce the totals and flag the exception. Have the report owner approve the result or assign a manual review.

</details>

## Check your understanding

<!-- chapter 15 check -->

1. Can a team using just one vendor be ready to switch?
   <details><summary>Answer</summary>Yes. A successful rehearsal on an alternative demonstrates portability for the tested task.</details>

2. Name four foundations and an artifact for each.
   <details><summary>Answer</summary>For example, a tool permission list, a container image digest, a versioned skill and a set of labeled evaluation cases.</details>

3. Why keep individual results if you have a total score?
   <details><summary>Answer</summary>Two models can tie even if one invents a currency and the other simply omits an amount. The first error may block release.</details>

4. How would you distinguish a model change from a change in workload?
   <details><summary>Answer</summary>Test both versions on the same saved inputs. Then compare saved and recent cases with the version held fixed. Both changes can happen together.</details>

5. Where do the model version and endpoint belong?
   <details><summary>Answer</summary>In reviewed configuration so you can identify and reproduce the settings for each run. Keep credentials separate.</details>

6. Why does a skill need a test in each harness?
   <details><summary>Answer</summary>A shared file format leaves differences in paths, permissions and available tools.</details>

## What if the answer has no test key?

<!-- chapter 16 bridge -->

A saved evaluation can compare an invoice ID with a known value. When a model drafts a new report, who checks an unfamiliar claim? Session 3 takes that question from the source document to the final sign-off.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Portability | How easily you can move work to another system while preserving the outcomes you need. |
| Vendor lock-in | Dependence on a provider that makes switching expensive or impractical. |
| Model version | A particular release. Some names are aliases that can point to different releases over time. |
| Endpoint | The address your software calls to reach a service. |
| Harness | The app around a model that manages context, tools and permissions. |
| MCP | Model Context Protocol, a standard for connecting AI applications to tools and data. Check compatibility in each app. |
| Eval | A repeatable test with an input, expected behavior and scoring criteria. |
| Baseline | Recorded performance of the current system for comparison. |
| Model drift | A shift in model behavior across comparable cases. A single different answer is weak evidence. |
| Use-case drift | The tasks, users or source data change, making the original tests less representative. |

## Try it

**What would survive a switch? (5 minutes)** The weekly report must work in a new app in 30 days. A team has three records. For each, mark what you can reuse and what you still need to test.

1. The team keeps its prompt in a shared folder. It says “Use the active sheet.”
2. A replacement app accepts an uploaded file but cannot see which sheet is active in the original app.
3. The old app shows a 97% score. Nobody saved the test inputs or scoring rules.

<details><summary>Plan a fair comparison</summary>

Reuse the prompt after replacing “active sheet” with an explicit sheet name. Test a file with two tabs, April and May, that contain different amounts. Ask for May. A correct total for April still fails. Check that the new app can read the named tab or export May alone.

Keep the 97% as historical context. To compare versions, save fresh cases and pass criteria and run them on both systems while you still have access.

</details>

**Make a decision (10 minutes).** Your weekly report must preserve all amounts and flag missing currencies. Give one point for each fully correct row. Any invented currency blocks the switch regardless of the total. Compare these fictional results.

| Input | Current model | Candidate |
|---|---|---|
| 150 MXN | 150 MXN | 150 MXN |
| 75 | Currency missing | 75 USD |
| 80 EUR | 80 EUR | 80 EUR |

Should you switch? Score both models. Name a missing test and a fallback if the current model retires.

<details><summary>Compare your decision</summary>

Hold the switch. The current model flags the missing currency but loses the amount in row two. The candidate invents USD. Both score 2 out of 3, for different reasons. A complete answer would be “75, currency missing.” Add “20 MXN and 30 USD” as a test. Require the two amounts to stay separate and repeat the trial. Route exceptions to a reviewer or prepare a manual report until an approved replacement passes.

</details>

**Extend the inventory.** For each of the seven foundations in the lesson, record who controls it and one piece of evidence you could carry to the new app.

## Further reading

- Compare the retirement notices from [Anthropic](https://platform.claude.com/docs/en/about-claude/model-deprecations) and [OpenAI](https://developers.openai.com/api/docs/deprecations) for examples of deadlines and replacements.
- [OpenAI’s evaluation guide](https://developers.openai.com/api/docs/guides/evaluation-best-practices) explains how to choose cases, score outcomes and keep tests current.
- [Agent Skills specification](https://agentskills.io/specification) describes the compatibility field for software and environment requirements.
- [MCP introduction](https://modelcontextprotocol.io/docs/getting-started/intro) explains how AI apps connect to external systems.
- [Anthropic’s evaluation methods](https://www.anthropic.com/research/demystifying-evals-for-ai-agents) distinguish an individual trial from the task it tests and explain why repeated attempts matter.

## Chapters

- 0:00 Welcome
- 0:27 What you'll be able to do
- 0:48 Why resilience matters
- 1:15 What "agnostic" means
- 1:51 Four kinds of switch
- 2:24 Four beliefs to correct
- 3:00 Seven foundations, one loop
- 3:50 Seven things you own
- 4:29 The one-line model switch
- 5:06 One skill, many harnesses
- 5:40 Evals catch drift
- 6:17 The rule of thumb
- 6:33 The switching playbook
- 7:05 Exercise: lock-in audit
- 7:43 Check your understanding
- 8:11 Next: safe prompting and verification (Session 3)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 2 - AI Resilience - transcript.txt`](transcript/Session%202%20-%20AI%20Resilience%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%202%20-%20Resiliencia%20en%20IA/)
