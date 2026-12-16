# Session 1 · What is an LLM? Models and harnesses

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/b2TARTHX9MI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%201%20-%20What%20an%20LLM%20Is%20-%20transcript.txt)

<a href="https://youtu.be/b2TARTHX9MI"><img src="thumbnail.png" width="560" alt="Watch Session 1: What an LLM is, and the types of harnesses"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/1/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 11:12 · **For:** Everyone · **Classroom version:** 90 minutes

A large language model (LLM) predicts how text might continue. The software around it, called the harness, controls what the model sees and what the system can do.

## What you'll learn

- Read a next-token probability and explain why a fluent sentence can be wrong.
- Trace a request through several models, a skill and a tool.
- Compare six kinds of harness and identify who chooses each step in a chat, a workflow or an agent.

“We use ChatGPT” names a product. To understand how it works, ask which model ran, what information it received and who authorized each action.

## How a language model generates text

<!-- chapter 4 generation -->

A **token** is a unit of text in the model’s vocabulary. Depending on the tokenizer, one word can occupy several tokens, and a space can belong to the token that follows it. The familiar estimate of about three quarters of an English word per token is a rough average. Code, names and other languages can split quite differently.

Given the **context** so far, a text-generating LLM assigns a score to each possible next token. Converting those scores to probabilities gives a distribution that sums to 1. A decoding rule selects a token, appends it to the context and repeats the calculation. Each selection changes the question the model answers next.

### Why does the report end up due on Friday?

The recording starts with “The report is due on…” and illustrates **greedy decoding**, which picks the highest probability at each step. First it picks “Friday” (62%). With “Friday” in the context, “morning” leads the new distribution (44%).

<!-- figure tokens -->

[Step through both predictions](https://kinvecta.github.io/ai-training/sessions/1/#worked)

**What do those numbers measure?** If we draw randomly from each distribution, the probability of sampling “Friday morning” in that order is 0.62 × 0.44 = 0.2728, or **27.28%**. We can multiply because the second probability already accounts for the first token. Greedy decoding always chooses that pair for the two distributions shown.

The date is still unverified. A schedule that says “Thursday at noon” would settle the question even though “Friday” ranked first. For a real deadline, supply the schedule or give the app permission to retrieve it.

## Training, inference and memory

<!-- chapter 5 training -->

**Weights** are the numerical parameters a model learns. A large model can have billions of them. Three stages explain why an assistant can follow a new instruction without learning it permanently.

1. **Pretraining.** The model predicts tokens in a large collection of text. Training adjusts the weights to reduce prediction error.
2. **Post-training.** Further examples and feedback shape how the model follows instructions, requests tools and declines certain requests.
3. **Deployment.** The app runs the trained model on new inputs. This computation is called **inference**. In ordinary chat, the weights stay fixed while the context changes.

<!-- figure memory -->

[Test a saved preference](https://kinvecta.github.io/ai-training/sessions/1/#training)

### Six claims you can test

<!-- chapter 6 beliefs -->

| Claim | What to check |
|---|---|
| “It looked that up.” | The model can generate a plausible citation. Open the cited source and check whether a search or document lookup actually ran. |
| “It learned my preferences.” | The app can save “use metric units” and insert it in a later request. That explains persistence across chats. A provider’s use of chats for future training is a separate policy question. |
| “It knows today’s news.” | A **knowledge cutoff** roughly describes the training data’s time coverage. Current information can come from the user, a document or a connected service. Check the date and source. |
| “The same question gives the same answer.” | Sampling can select different tokens. Even with a fixed selection rule, the app may supply different context on the next run. |
| “A confident answer is probably correct.” | Fluency gives no reliable error rate. Check names, dates and figures against the record before acting. |
| “Customization requires retraining.” | A prompt, a reusable set of instructions or retrieval can change what the model sees while its weights stay fixed. |

## One request can involve several models

<!-- chapter 7 pipeline -->

An application can divide a request into tasks. A **classifier** assigns categories, a **vision model** reads images, and an **embedding model** represents text as lists of numbers that help find related passages. A **reranker** then scores the candidate passages against the specific question. The LLM writes the comparison from that evidence. Each model can come from a different provider and introduces a dependency you can test separately.

The video asks a team to compare scanned vendor proposals with last quarter’s scores. Follow one illustrative score through the system. At which step does the comparison go wrong?

<!-- figure proposals -->

[Check the proposal comparison](https://kinvecta.github.io/ai-training/sessions/1/#pipeline)

If the final comparison looks wrong, compare the scan with the extracted value first. A perfect calculation on a misread number still gives the wrong recommendation. Keep the source page and the intermediate values so a reviewer can locate the error.

## Rule of thumb

<!-- chapter 8 rule -->

> **The model thinks. Skills teach it how. Tools let it act. The harness decides which of those it gets.**

“Thinks” is shorthand in the recording for the model’s computation. To evaluate a product, trace what each part actually contributes.

## What the harness controls

<!-- chapter 9 harness -->

The **harness** assembles instructions, conversation history, saved preferences and retrieved evidence into the model’s input. It checks permissions, decides which tool requests to execute and can require approval before a change. Logs can show what was requested, what ran and what the service returned.

- A **skill** packages reusable instructions and optional resources. A proposal review skill might require a page citation for every score. Loading it changes the instructions for this task.
- A **tool** is a callable function. A document lookup can fetch the cited page. A separate function might write a score to a register. Each operation needs its own authorization.
- **MCP**, the Model Context Protocol, is one way for the app to discover and call tools. Connecting a document server grants only the access configured for that connection.

<!-- figure harness -->

[Trace a document request through the harness](https://kinvecta.github.io/ai-training/sessions/1/#harness)

### The same model in three applications

<!-- chapter 10 same-model -->

Give each app the same instruction. “List the files in my project folder and summarize the most recently modified one.” What evidence would each app need?

- **Chat with no connectors.** It can summarize what you paste. To identify the newest file, it needs a listing with modification times.
- **Coding agent.** With permission to list the directory and read files, it can compare timestamps and open the newest file. Editing files and running commands are separate capabilities.
- **Custom script.** If the developer sends only one file, the model can summarize it. The script must compare modification times before selecting it for the claim “newest” to hold.

### Six types of harness

<!-- chapter 11 types -->

| Type | What to inspect before using it |
|---|---|
| Chat assistant | Which uploads, searches, memories and connectors are enabled for this account? |
| Assistant inside another app | Can it read the open message, an entire mailbox or shared folders? |
| Organization platform or gateway | Which users can reach each model, and what requests or outputs are logged? |
| Coding agent | Which files, commands and network destinations are available? Which edits need review? |
| Self-hosted open-source agent | Who reviews dependencies, applies updates and limits the credentials it receives? |
| Custom software | Which data does the code send, and which actions can a response trigger? |

### Reach and autonomy are separate

<!-- chapter 12 reach -->

**Reach** describes the records and operations available to the system. **Autonomy** describes how much it can do without another decision from a person. A search across every mailbox has broad read access even if a person approves each query. A nightly script can act unattended while reading just one public file.

As reach grows, restrict access to the records the task requires. As autonomy grows, set stopping conditions and require review before consequential changes. Try changing just the permission to send in the simulation below.

<!-- figure diagram -->

[Compare sending permissions](https://kinvecta.github.io/ai-training/sessions/1/#diagram)

### Three routes to a model API

<!-- chapter 13 api -->

An **application programming interface (API)** lets software request a model output. The **endpoint** is the address receiving that request. When your program calls the API, it takes on the responsibilities of a harness.

1. **Direct provider API.** Check the provider’s terms, data handling and available model versions.
2. **Cloud service.** Check the approved account, region and version available through that service.
3. **Organization gateway.** Check how the gateway routes requests, enforces access and records usage.

Start with the authorization for the data you intend to send. Keep the endpoint in configuration and test the new route before switching. Even when two routes offer the same model, authentication, request formats and tool support can differ.

## Who chooses the next step?

<!-- chapter 14 control -->

Two chat windows can look identical while the software behind them behaves differently. Watch what happens when new evidence arrives.

| Design | Who chooses the next step? | Typical failure |
|---|---|---|
| Chatbot | A person reads the answer and decides what to ask or do next. | Someone acts on a plausible error. |
| Workflow | A designer specifies the steps and branches in advance. One step can call an LLM. | A changed input silently takes the wrong branch. |
| Agent | The model chooses a permitted action at run time, observes the result and can revise its plan. | A mistaken assumption carries into later actions. |

In the second simulation, a dock closes. Both designs can read the yard map. Compare a programmed response with a model choosing what to inspect. Pay attention to who still has the authority to make a reservation.

<!-- figure decisions -->

[Compare dispatch decisions](https://kinvecta.github.io/ai-training/sessions/1/#decisions)

### How far should you automate?

<!-- chapter 15 stages -->

The course uses five stages to describe what an approved environment makes possible.

1. **Chat.** A person supplies context, uses saved prompts and reviews the reply.
2. **API.** A program sends selected fields and receives a response.
3. **Workflow.** A script or low-code tool sequences those calls and checks the results.
4. **Tool use.** A program can retrieve records or perform approved operations.
5. **Agent.** A model chooses actions within a harness that provides skills, limits and approval gates.

If the steps are known, stage 3 may be enough. A workflow can branch, retry and pause for review. Reserve model-directed decisions for cases where the best next step depends on what the system discovers.

**Where can you stop?** In the recording’s example, chat alone supports stage 1. Adding an API and a script supports stages 1–3. Tool calling extends that range through stage 4, and an agent harness can support all five. These are capabilities, not permissions. For Friday’s fixed report, a schedule, a known file and a review step are enough. The script can stop at stage 3 even if the platform supports stage 5.

## Exercise from the recording

<!-- chapter 16 exercise -->

### A · Classify ten tasks

Choose **chatbot**, **workflow** or **agent** for each task. Identify who decides what happens next. Then pick one task and describe a design that would change your answer.

<!-- figure tasks -->

[Classify the ten tasks and check your answers](https://kinvecta.github.io/ai-training/sessions/1/#exercise)

### B · Inventory a tool your team uses

Choose one specific account and configuration. For each answer, name the setting, policy or activity record you would use as evidence.

1. Which of the six types of harness best describes it?
2. Which models process a request, including any that read files or rank results?
3. Which records can it read and which can it change?
4. Which actions can it take on its own, and where does it stop for a person?
5. Who approved this configuration, and for which kinds of data?

Mark gaps as **unknown**. If you cannot verify approval for the data, identify who can resolve that question before using it.

## Check your understanding

<!-- chapter 17 check -->

1. In one sentence, what does a text-generating LLM compute?
   <details><summary>Answer</summary>Given the context so far, it estimates a probability distribution over the possible next tokens.</details>

2. Why can the same model carry different risks in two apps?
   <details><summary>Answer</summary>One harness might only display a draft. Another can send it to a customer or expose private records to the model. Check the data, tools and approvals.</details>

3. Does remembering a preference mean the model retrained itself?
   <details><summary>Answer</summary>No. An app can store the preference and supply it as context on the next request. Training would change the weights.</details>

4. Name three kinds of harness and one permission to check in each.
   <details><summary>Answer</summary>Check whether a chat assistant can search files, a mail assistant can send messages and a coding agent can run commands.</details>

5. Who chooses the next step in a chatbot, a workflow and an agent?
   <details><summary>Answer</summary>The person directing the chat, the designer who wrote the workflow rules and the model choosing among permitted actions at run time, respectively.</details>

6. When would you choose a workflow over an agent?
   <details><summary>Answer</summary>When the steps and exceptions are known, a workflow makes it easier to test each branch, handle missing inputs and specify where review is required.</details>

## What changes if you replace the model?

<!-- chapter 18 bridge -->

Return to the proposal review. You switch the writing model and the incorrect score survives. Which component would you test next? If you saved the scan, extracted value and expected comparison, you can test each component separately.

Session 2 builds on that idea with seven foundations for switching systems. They include approved tools, containers, scanning, reusable skills, approved packages, a multi-provider API framework and saved evaluations.

## Key terms

| Term | Plain-language meaning |
|---|---|
| LLM | A large language model learns patterns in text during training and can use them to process or generate language. |
| Token | A unit of input or output, such as a word, part of a word or punctuation. |
| Weights | Numerical values the model learns during training. |
| Knowledge cutoff | Approximate date for training coverage. Earlier facts can still be missing. Newer facts may come from your input or connected sources. |
| Harness | The software that puts a model to work, including instructions, permissions and reviews. |
| Skill | Reusable instructions and optional files for a task, such as drafting a reply in a team’s format. |
| Tool | A function the app makes available, such as looking up an order or sending an email. |
| API | An interface that lets software call a model through a provider, cloud service or approved gateway. |

## Try it

**Same task, three designs (5 minutes).** Classify each way of answering a fictional customer email. Identify who makes the next decision.

1. You paste a sample email, request a draft and ask for a shorter version.
2. Every morning a program reads new messages, drafts a reply for each and queues the drafts for review.
3. Given the goal of resolving an inquiry, the system decides whether to look up an order, check a policy or ask a follow-up question.

<details><summary>Compare your answers</summary>

1. Chat. You choose each request.
2. Workflow. The program fixes the sequence. The schedule alone would not tell you that.
3. Agent. The system chooses the next action based on what it finds. It still needs permission to send a message.

</details>

**Which app should the editor choose? (5 minutes)** A publisher wants a draft bio using only an author’s public profile. An editor must approve every publication. Two fictional apps use the same model.

| App | What it sends to the model | What happens after drafting |
|---|---|---|
| A | The public profile and private editorial notes | The editor receives a draft. Only the editor can publish. |
| B | The public profile only | A fixed rule publishes every draft under 80 words. |

Which app exposes private notes to the model? Which can publish a 72-word draft on its own? Is that an agent decision? Change one setting to meet both requirements and name a test.

<details><summary>Compare a working design and test</summary>

A sends more than the task requires. B can publish automatically, but the designer chose the 80-word rule. This is a workflow. Remove B’s automatic publication and route every draft to the editor. Test a 72-word draft and withhold approval. Expect one draft in the review queue and zero posts in the publication log. Another valid fix is to give A a public-only input and verify the outgoing request.

</details>

**Transfer it to your team.** For one app, name the model if known, who approved it, what it can read and what it can change. Mark anything you cannot verify.

## Further reading

- [Google’s introduction to large language models](https://developers.google.com/machine-learning/crash-course/llm) explains language prediction.
- [Brown et al., Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) shows how examples can affect responses without updating weights.
- Compare [ChatGPT memory](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) with [OpenAI’s data-use policy](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) to distinguish personalization from training.
- [Anthropic’s guide to building agents](https://www.anthropic.com/research/building-effective-agents) illustrates workflows and autonomous decisions.
- [OWASP LLM06, Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) explains the risks of unnecessary permissions.
- [Google Calendar API permissions](https://developers.google.com/workspace/calendar/api/auth) distinguish checking availability from editing events.
- [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture) describes how clients discover tools and send requests to servers.

## Chapters

- 0:00 Welcome
- 0:26 What you'll be able to do
- 0:52 Why vocabulary comes first
- 1:25 What an LLM is
- 2:13 How a model is made
- 2:47 Six beliefs to correct
- 3:29 One request, several models
- 4:04 The rule of thumb
- 4:23 The parts of an AI system
- 5:09 Same model, different harness
- 5:50 Six types of harness
- 6:39 Reach vs. autonomy
- 7:10 Three front doors for the API
- 7:48 Chatbot, workflow, agent
- 8:41 How far your environment lets you go
- 9:15 Exercise
- 10:03 Check your understanding
- 10:32 Next: AI resilience (Session 2)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 1 - What an LLM Is - transcript.txt`](transcript/Session%201%20-%20What%20an%20LLM%20Is%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%201%20-%20Qu%C3%A9%20es%20un%20LLM/)
