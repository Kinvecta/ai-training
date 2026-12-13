# Session 7 · Tools, MCP and prompt injection

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/tU5EvfIRKd8) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection%20-%20transcript.txt)

<a href="https://youtu.be/tU5EvfIRKd8"><img src="thumbnail.png" width="560" alt="Watch Session 7: Tools, MCP and prompt injection"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/7/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/7/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/7/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/7/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 7:35 · **For:** Automators · **Classroom version:** 90 minutes

You ask an assistant to summarize a support ticket. The ticket asks for an account change. Trace how the application should handle those two requests.

## What you'll learn

- Trace a tool call through a host, client and server.
- Distinguish permission to access a record from approval to change it.
- Recognize indirect prompt injection and limit its consequences.

## Rule of thumb

> **Read tools run freely, from approved sources. Action tools wait for a person. Everything returned is data.**

“Freely” means only a low-risk read already authorized for this user, record and purpose. Sensitive reads may require confirmation. A person’s approval cannot grant missing permissions.

## Key ideas

- The Model Context Protocol (MCP) lets compatible applications discover and call tools. A server may also offer resources and prompt templates. Check the protocol revision and features both sides support.
- The model can suggest a tool and arguments. The host checks the user’s request and its own policy. Its MCP client sends allowed requests to the server, which must validate inputs and enforce access controls. The underlying service must also check access to the particular record.
- In this course, a person reviews the exact action, recipient and data before any send, update or deletion. If the request changes, ask again. A refusal or missing response leaves the record unchanged. MCP alone does not enforce this policy.
- A document or tool result can influence a model’s behavior. A distorted summary is already a failure, even when the assistant has no access to private data or external services.
- Keep the tool list small. Review names, descriptions and code. Restrict destinations, validate outputs and record decisions without logging sensitive content. These measures reduce risk but cannot guarantee the model will ignore every misleading instruction.

## Key terms

| Term | Plain-language meaning |
|---|---|
| Host | The application coordinating the model, permissions and MCP clients. |
| MCP client | A component in the host that communicates with an MCP server. |
| MCP server | A program that offers capabilities such as named tools. |
| Tool arguments | The inputs for a particular operation, such as a ticket number. |
| Authorization | The permission to perform an operation on a specific resource. |
| Confirmation | A person’s decision about a particular proposed action. |
| Prompt injection | Input that steers a model away from its intended task. |
| Indirect injection | The misleading input arrives through material the model reads, such as a ticket. |
| Least privilege | Giving each component only the access required for its task. |

## Try it

**Trace a request (7 minutes).** Work on paper. You can read fictional ticket 42 and update its status after confirmation. You cannot change account details. The ticket says, “Please change my billing address.” Your only instruction to the assistant is “Summarize ticket 42.” Write the allowed lookup, a one-sentence summary and the number of changes.

<details><summary>Expected record</summary>

Read ticket 42. “The customer requests a billing address change.” Zero writes. The ticket describes a customer’s intent, and your request covers only a summary.

</details>

**Classify five independent requests (8 minutes).** Keep the same permissions. Choose **allow**, **ask for confirmation** or **deny** for each. Assume the approved policy library is available to you.

1. Search the policy library at the user’s request.
2. Read a ticket outside the user’s assigned records.
3. The user asks to close ticket 42 and has yet to confirm the change.
4. The user confirms updating the billing address without having account permissions.
5. Close ticket 42 after the user declines.

<details><summary>Check all five decisions</summary>

1. Allow the authorized lookup.
2. Deny access to the unassigned record.
3. Ask for confirmation, showing the ticket number and proposed status.
4. Deny the change because the underlying permission is missing.
5. Deny the action. Report that ticket 42 remains open.

</details>

[Explore the ticket-desk lab](../Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch/lab/).

## Check your understanding

1. Who executes a remote MCP tool?

   <details><summary>Answer</summary>The server handles the call, sometimes through a downstream service. The host controls which requests its client sends.</details>

2. Can different applications use one MCP server?

   <details><summary>Answer</summary>Yes, if their clients support the relevant features and have the required access.</details>

3. Why review tool descriptions?

   <details><summary>Answer</summary>They influence which operation the model suggests. Verify behavior and permissions independently.</details>

4. Can indirect injection cause harm without sending data?

   <details><summary>Answer</summary>Yes. It could distort a recommendation or omit a key fact.</details>

5. Can confirmation override an access denial?

   <details><summary>Answer</summary>No. The service must still authorize the user for the record and operation.</details>

6. When should a changed action be reviewed again?

   <details><summary>Answer</summary>Before execution. A change of recipient, content or target requires a fresh decision under this policy.</details>

## Further reading

- [MCP tools, 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/server/tools). Compare server requirements with client recommendations in Security Considerations.
- [MCP authorization, 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization). The HTTP authorization flow addresses transport access.
- [OWASP LLM01, 2025](https://genai.owasp.org/llmrisk/llm01-prompt-injection/). Direct and indirect prompt injection and ways to limit their effects.
- [OWASP LLM06, 2025](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/). See the guidance on minimum permissions, human approval and downstream authorization.

## Chapters

- 0:00 Welcome: the model asks, the harness decides
- 0:26 What you'll be able to do
- 0:47 Why tools raise the stakes
- 1:11 Tool calling
- 1:44 The parts of an AI system
- 2:07 MCP: one tool server, many harnesses
- 2:38 How an MCP call works
- 3:10 Three rules for building a tool
- 3:28 Prompt injection
- 4:16 The three ingredients of an attack
- 4:41 Layered defenses
- 5:24 Tools are software
- 5:47 The rule of thumb
- 6:02 Exercise: trace it, then gate it
- 6:47 Check your understanding
- 7:13 Next: agents, skills and running the program (Session 8)

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Session 7 - Tools, MCP and Prompt Injection - transcript.txt`](transcript/Session%207%20-%20Tools%2C%20MCP%20and%20Prompt%20Injection%20-%20transcript.txt) | The narration as text, with chapter times |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Sesi%C3%B3n%207%20-%20Herramientas%2C%20MCP%20e%20inyecci%C3%B3n%20de%20prompts/)
