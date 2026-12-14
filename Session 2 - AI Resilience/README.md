# Session 2 · AI resilience: switch models and vendors without rebuilding

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/BnhkCMgtz7A) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%202%20-%20AI%20Resilience%20-%20transcript.txt)

<a href="https://youtu.be/BnhkCMgtz7A"><img src="thumbnail.png" width="560" alt="Watch Session 2: AI resilience: switch models and vendors without rebuilding"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/2/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/2/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 8:41 · **For:** Everyone · **Classroom version:** 90 minutes

Imagine your provider gives you 30 days to move a weekly report to a different model. What has to change, what can you reuse, and how will you know the report still deserves your team’s trust?

## What you'll learn

- Identify dependencies on a model version, provider, endpoint or harness.
- Compare two systems using the same examples and scoring criteria.
- Set a threshold for accepting a change and plan what to do if it fails.

## Rule of thumb

> **Rent the model. Own the connections. Own the know-how. Own the proof.**

## Key ideas

- **Separate the changes.** Switching a model version can be as simple as editing a setting when both versions support the same interface. Moving providers may also change authentication, input formats, tool behavior, costs and data handling. Check the actual differences before estimating the work.
- **Keep a record.** Store the model identifier and endpoint in configuration. Pin a version where available and monitor retirement notices. Even a named version can become unavailable or produce different answers across runs.
- **Test what you can move.** A saved instruction might refer to a file path or tool name that only exists in one app. Try it in the replacement system with a sample input and check what it actually reads and produces.
- **Test two kinds of change.** Repeat a stable set of cases to see whether behavior changed. Add current examples to catch new demands, such as a report that now includes multiple currencies. If a score drops, check the inputs, tools and scoring rules as well as the model.

### Why did the printer reject six labels?

A warehouse supervisor tests a replacement model on 20 fictional shipping orders. The team expects a bin code such as `B-07`. The label printer rejects extra words. The team switches models and rewrites the instruction to ask for a description. Only 14 labels print. Which change matters?

The supervisor tries all four combinations on the same orders. A label passes only if the printer accepts it and the code matches the order.

| Instruction | Current model | Candidate |
|---|---|---|
| “Return only the bin code.” | 20/20 | 20/20 |
| “Describe the bin location.” | 13/20 | 14/20 |

**Read across a row** to compare models under the same instruction. **Read down a column** to see what changed with the wording. On these orders, both models perform worse with “describe.” One rejected label reads “Bin B-07,” which contains the right code in an unusable format.

**Next test.** Keep the precise instruction, repeat the comparison on unseen orders and track wrong codes separately from rejected labels. A wrong code that prints could misroute a shipment.

## Could you switch in 30 days?

Imagine the provider will retire your model next month. A team using one provider can still be ready to switch. A team with a gateway to ten models may be stuck if its instructions, tools and tests exist only inside one app.

**Identify what will change.** A new **version** calls for a comparison on the same tasks. A new **provider** may require translating requests and handling different responses. A new **endpoint** can change where data goes and which credentials work. A new **harness** can change how files, permissions and tools behave. A single move can affect all four.

For each of the video’s seven foundations, mark who controls it, your team or a supplier. Mark anything missing or inapplicable separately. Ask to see the evidence.

| Foundation | What you should be able to show |
|---|---|
| Approved tools | A list of connections, including MCP tools, their permissions and a test call. |
| Containers | The exact image and runtime settings used in testing. Confirm approval for the new use. |
| Scanning | Results of checking changed components and who reviewed the findings. |
| Skills | A reviewed, versioned package of instructions and supporting files. |
| Code packages | Approved dependencies with recorded versions so another team can recreate the environment. |
| API layer | Stable input and output fields, plus settings for endpoint, model and prompt version. |
| Stored evaluations | Test inputs, expected results, scoring rules and past runs. |

**Two switches from the recording.** Models A and B accept the same request, return the same fields and pass the same tests. That preparation makes a one-line configuration change possible. A reviewed skill from the team’s registry works in apps A and B but fails in C because a file path differs. Fix the reference and retest in all three. A shared format alone cannot prove compatibility.

**Plan the handoff.**

1. Confirm the deadline, the decision maker and a fallback. Record the current version and pin it if possible.
2. Agree on a minimum score and errors that would block the change. Run the same cases on both systems and inspect individual failures.
3. If the candidate fails, keep the current version while available and approved. Arrange a manual alternative before retirement. If it passes, obtain approval and change the configuration.
4. Repeat tests on a schedule and after changes. A sudden drop after an update suggests checking the version. A slow decline on recent work suggests reviewing new inputs and user needs. The shape of the graph alone cannot identify the cause.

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

## Check your understanding

1. What makes a workflow portable?
   <details><summary>Answer</summary>You can move its essential steps and verify its outcomes on another system at an acceptable cost.</details>

2. Which four dependencies might you check first?
   <details><summary>Answer</summary>Examples include the model version, endpoint, provider and harness. Record who controls each one.</details>

3. What can a shared score hide?
   <details><summary>Answer</summary>Two models can fail on different cases. Review critical errors individually and include human feedback.</details>

4. Can a fixed test set reveal every change in the work?
   <details><summary>Answer</summary>No. Compare recent real requirements with the test set and add representative cases when the work changes.</details>

5. Does pinning a model prevent retirement?
   <details><summary>Answer</summary>No. Monitor the provider’s notices and plan a tested alternative.</details>

6. Why retest a shared skill?
   <details><summary>Answer</summary>A destination app may have different files, permissions or tools even if it reads the same format.</details>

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
