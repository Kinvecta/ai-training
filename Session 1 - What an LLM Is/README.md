# Session 1 · What an LLM is, and the types of harnesses

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/b2TARTHX9MI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%201%20-%20What%20an%20LLM%20Is%20-%20transcript.txt)

<a href="https://youtu.be/b2TARTHX9MI"><img src="thumbnail.png" width="560" alt="Watch Session 1: What an LLM is, and the types of harnesses"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/1/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/1/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 11:12 · **For:** Everyone · **Classroom version:** 90 minutes

One app drafts a reply. Another can send it to the customer. Both use the same language model. What makes the difference?

## What you'll learn

- Explain how a large language model (LLM) generates text and why it can be wrong.
- Distinguish training from an app’s memory and conversation history.
- Identify who chooses each step and what the software can read or change.

## Rule of thumb

> **The model thinks. Skills teach it how. Tools let it act. The harness decides which of those it gets.**

## Key ideas

- **Generation.** A typical text-generating LLM estimates probabilities for the next token. The system selects one, adds it to the text and predicts what could follow. For example, after “The meeting starts at,” a time would fit even if nobody supplied one. A plausible continuation can include a name or a date that never appeared in the source.
- **Training and memory.** Training adjusts numerical values called weights. During ordinary use, the model can follow an example in a chat without changing those weights. The app may save preferences and supply them later. Separately, some providers may use chats for future training. Check the product, account settings and contract before sharing data.
- **The harness.** The software around a model assembles instructions and controls access to tools. One request can involve several models. One might classify an email while another drafts a reply.
- **Reach and autonomy.** Reach describes what the app can access or change. Autonomy describes which steps it can take without asking you. A tool that reads every folder has broad reach even if it needs permission to send one message.
- **Who chooses?** You direct each turn in a simple chat. A workflow follows predefined steps that can include branches. An agent chooses steps as it works, within its permissions. One app can combine all three patterns.

### Did the assistant book the room?

An event coordinator asks a scheduling app to reserve a room for a workshop. The app replies, “Room 3 is booked for Thursday at 10.” Here is the entire fictional activity record.

| Evidence | What it establishes |
|---|---|
| The app can check availability only. | It can look for openings. It cannot create reservations. |
| At 9:02, Room 3 shows as free for the requested hour. | The room was available when the app checked. |
| At 9:03, the assistant says “booked.” The calendar shows no reservation. | The wording goes beyond what the app could do. |

**What the coordinator can say.** “Room 3 was available when I checked. I still need to reserve it.” She can use the authorized booking system and confirm the room, time and reservation ID before inviting attendees.

**Use this test elsewhere.** Circle the action verb in an AI response. For “sent,” “saved” or “canceled,” identify the independent record that would show it happened.

## What happens between a question and an answer?

**How a model learns.** During pretraining, a language model learns patterns by predicting tokens across large collections of text. Post-training can teach it to follow instructions, request tools or decline certain requests. Once deployed, it normally uses those learned weights to generate an answer. This step is called inference.

In the video, “The report is due on” becomes “The report is due on Friday,” then “Friday morning.” Each choice shapes the next prediction. The illustration picks the highest score. Other selection methods can produce different answers to the same question. To establish the deadline, supply the current schedule or let an authorized tool retrieve it. A saved instruction can tell the app where to look without retraining the model.

**One request, several models.** To compare scanned proposals with last quarter’s scores, an app might screen the request with a classifier and read the scans with a vision model. An embedding model helps find passages by meaning. A reranker sorts those matches by relevance. The LLM drafts the comparison and a second classifier screens it. A reviewer still needs to check each figure against the original. A misread decimal can survive every later step.

| Six kinds of harness in the video | What to check |
|---|---|
| Chat assistant | Which searches and connectors are enabled? |
| Assistant inside another app | Can it see one email or the whole mailbox? |
| Organization platform or gateway | Who can use each model and what gets logged? |
| Coding agent | Which edits and commands require approval? |
| Self-hosted open-source agent | Who reviews dependencies and installs updates? |
| Custom software | What does your code send and which actions can it trigger? |

A custom app can call a provider directly, through a cloud service or through an approved gateway. Check the specific version, data handling and terms for each route. A connection standard such as MCP (Model Context Protocol) lets the app discover available tools. Check the permissions on each one.

**How far should you automate?** In the video’s ten tasks, a person directs four chats (reply, explain a rule, brainstorm names, rewrite). Three workflows follow fixed steps (summarize weekly reports, extract invoices nightly, translate each form). Three agents choose leads to follow (find expiring contracts, investigate a failed report, research vendors). If you can specify the steps, a scripted workflow may be enough. Test changed inputs. Where an agent chooses its path, require review before a mistake triggers further action.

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

## Check your understanding

1. How does a typical text-generating LLM produce a sentence?
   <details><summary>Answer</summary>It repeatedly predicts possible next tokens. The system selects each token using those predictions.</details>

2. Why does connecting an inbox change the risk?
   <details><summary>Answer</summary>The app may now read private messages or send replies. Check each permission separately.</details>

3. Does remembering a preference mean the model retrained itself?
   <details><summary>Answer</summary>No. The app can supply a saved preference as context. Whether chats are used for later training is a separate question.</details>

4. Which everyday apps can act as a harness?
   <details><summary>Answer</summary>A chat assistant that drafts emails, a spreadsheet assistant that explains a formula and a custom app that calls a model through an API.</details>

5. Can a workflow have branches?
   <details><summary>Answer</summary>Yes. A designer can define one path for complete requests and another for missing information.</details>

6. When would you choose a workflow over an agent?
   <details><summary>Answer</summary>When the steps and exceptions are known in advance, a predefined route is often easier to test and review.</details>

## Further reading

- [Google’s introduction to large language models](https://developers.google.com/machine-learning/crash-course/llm) explains language prediction.
- [Brown et al., Language Models are Few-Shot Learners](https://arxiv.org/abs/2005.14165) shows how examples can affect responses without updating weights.
- Compare [ChatGPT memory](https://help.openai.com/en/articles/8590148-memory-in-chatgpt) with [OpenAI’s data-use policy](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance) to distinguish personalization from training.
- [Anthropic’s guide to building agents](https://www.anthropic.com/research/building-effective-agents) illustrates workflows and autonomous decisions.
- [OWASP LLM06, Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) explains the risks of unnecessary permissions.
- [Google Calendar API permissions](https://developers.google.com/workspace/calendar/api/auth) distinguish checking availability from editing events.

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
