# Deep Dive A · Build an MCP server from scratch

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/UQZCd-izZZI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch%20-%20transcript.txt) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/UQZCd-izZZI"><img src="thumbnail.png" width="560" alt="Watch Deep Dive A: build an MCP server from scratch"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/a/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 20:30 · **For:** Builders · **Classroom version:** 120 minutes

Build a small Model Context Protocol (MCP) server in Python or TypeScript. Look up a fictional support ticket, decline a proposed change and check what the server actually saved. The lab uses version 2 of both SDKs and the 2026-07-28 protocol revision.

## What you'll learn

- Trace one call from an AI app through its MCP client to a server. Identify which component can actually change a record.
- Define a read-only tool, a tool that changes data, a resource and a prompt. Inspect what the model can supply to each tool.
- Test four responses to a confirmation request in Python or TypeScript. Check what the server saved after each response.
- Compare local stdio with Streamable HTTP. Explain which permissions an authenticated server must check before it acts.
- Use MCP Inspector to spot a changed tool description and make that change visible in code review.

## Rule of thumb

> **Few tools, tight schemas. A person confirms every action. Validate your own token. Never pass it on.**

## Chapters

- 0:00 Welcome: build a server you can trust
- 0:37 What you'll be able to do
- 1:11 Why build it carefully
- 2:05 Host, client, server
- 2:59 The big picture: four layers, three trust boundaries
- 3:52 Tools, resources and prompts
- 4:34 Anatomy of a tool definition
- 5:12 One request on the wire today
- 6:03 Set up on the current SDKs
- 6:54 Python: a read-only tool in 16 lines
- 8:04 Python: an action that asks a person first
- 9:01 How the server asks: multi-round-trip requests
- 9:59 TypeScript: the decline fix
- 10:51 stdio vs Streamable HTTP
- 12:01 Where an MCP server runs
- 12:50 Build, inspect, break, fix
- 13:42 Connect it to a host
- 14:31 OAuth 2.1, and why no token passthrough
- 15:44 Threats and server-side controls
- 16:58 DevSecOps for an MCP server
- 17:54 The rule of thumb
- 18:10 Hands-on lab
- 19:23 Check your understanding
- 20:11 Next: containers, scanning and the CI/CD pipeline (Deep Dive B)

## Key ideas

- **Follow the call.** A model proposes a tool and arguments. The host decides whether to send the request through its client. The server validates the input and must enforce access to the specific record. A label like `readOnlyHint` cannot enforce permissions.
- **Separate the conversation from the data.** Under the 2026-07-28 revision, each request carries protocol information, and the client may call `server/discover` first. Earlier clients can still use `initialize` with this Python SDK. In either case, restarting the lab server resets its in-memory tickets.
- **Check who answered.** The test client fills out the confirmation form automatically. For a real action, verify the identity and authority of the person approving the exact change. End the attempt on decline or cancellation.
- **Protect each connection.** Keep this unauthenticated lab local. A protected HTTP server must validate that the token was issued for it and obtain a separate credential for any downstream API.

### Can you cancel a booking that just changed?

In this fictional studio, Ana wants to cancel her 2 p.m. recording. The MCP tool asks for confirmation. While she reads the form, a producer reschedules the session. **Ana clicks yes. Should the 4 p.m. slot disappear?**

| Time | Evidence | What it tells you |
|---|---|---|
| 9:00 | The booking service returns `R17`, 2 p.m., `ETag: "v4"`. | The `ETag` identifies the version Ana sees on the form. |
| 9:01 | The producer moves `R17` to 4 p.m. The service assigns `"v5"`. | The ID stayed the same. The booking changed. |
| 9:02 | Ana approves the original form. The tool sends `DELETE /bookings/R17` with `If-Match: "v4"`. | The booking service compares the version before deleting. |

<details>
<summary>Check the decision and the message Ana should see</summary>

The service returns `412 Precondition Failed`. A fresh lookup shows `R17` at 4 p.m. Tell Ana, “The booking moved to 4 p.m. I left it in place. Do you want to cancel the new time?”

The booking service in this example supports HTTP conditional requests. MCP carries the answer to the form. The booking service enforces the version check. Retrying silently with `"v5"` would apply Ana’s answer to a time she never saw.

</details>

## Follow one ticket from the host to the server

Suppose you ask the host to triage a printer outage. It has a local ticket client and a separate client for a remote wiki. The host chooses which context to share. Connecting both servers gives neither one automatic access to the other’s data or to your entire conversation.

1. **Choose the template.** You pick `triage_ticket`. It asks for a priority, an owner and a next step. Reading the template makes no change to the ticket.
2. **Fetch context.** The host can attach the JSON resource `tickets://TCK-1002`. The model can also propose calling `get_ticket`. The host decides whether to send that call.
3. **Read the exchange.** With [MCP revision 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports), the client can ask `server/discover` for versions and capabilities, inspect definitions with `tools/list` and invoke `get_ticket` through `tools/call`. Each JSON-RPC request carries the protocol version and client capabilities. Error `-32022` means the client needs to find a mutually supported version or stop.

A ticket title might itself contain a request to close other tickets. Treat it as quoted customer text. The server still has to check who can access each record, even if the model follows that request.

## Read the tool definition and trace a refusal

Compare [Python’s `MCPServer`](lab/server.py) with [TypeScript’s `registerTool`](lab/ts/server.ts). The name and description guide tool selection. Python type annotations and TypeScript’s Zod schemas constrain the arguments. For a lookup, the output schema describes the ticket fields the host can use directly.

| Input to the lab | Where the decision happens |
|---|---|
| `TCK-102` | The schema rejects it. The ID needs four digits after `TCK-`. |
| `TCK-9999` | The format passes. The lookup reports a missing ticket. |
| `TCK-1002` | The lookup returns the printer ticket. Reading it leaves its status unchanged. |

**Why did the form keep coming back?** The model supplies a ticket ID and a resolution of 5–500 characters to `close_ticket`. The confirmation travels separately. On the first call the server returns `input_required`. The client retries with the answer and a new request ID.

In TypeScript, `acceptedContent` alone cannot distinguish a missing answer from a refusal. Check `inputResponse` first. Decline and cancel end the call. An unchecked box also leaves the ticket open. Python uses `Resolve(confirm_close)` and changes the record only for an accepted, checked response. The test client can answer without a person. The lab changes memory, logs the action and sends no notification.

## Connect locally, then design the remote checks

- **One workstation.** For stdio, give the host absolute paths to the interpreter and script. A silent server is waiting for input. Keep diagnostics on `stderr` so the host can parse `stdout`. Use the [lab’s version checks](lab/) before running Inspector. Its Node requirements have changed since recording.
- **Shared service.** Send Streamable HTTP requests to the configured HTTPS endpoint. A response can be JSON or a stream. For a tool call, compare the protocol, method and tool name headers with the body if you see `-32020`. The local Python app returns HTTP `421` for an unrecognized Host. Restrict accepted hosts and origins even behind a proxy.
- **Protected service.** In the [OAuth flow](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization), a `401` challenge can point to protected-resource metadata. The client locates the sign-in service and uses an authorization code with PKCE, naming the MCP resource. Validate the token’s audience, derive the tenant from verified identity and check the requested operation. Insufficient scope can produce `403`. The ticket API needs a separate credential. This lab has no sign-in.

## Catch a changed tool before release

Save a reviewed copy of `tools/list`, change a description in a local copy and [compare the two versions](lab/exercises.md). A wording change can steer the model even when every argument still validates. A comparison catches definition changes. Tests and access controls must also cover unexpected **results** from unchanged tools.

Review dependency sources and pin versions. Test each protocol generation you support. Before renaming a tool, give callers a migration path. After deployment, monitor unexpected changes, rate-limit calls and record decisions without logging credentials or sensitive ticket text.

## Key terms

| Term | Meaning |
|---|---|
| Host | The app that coordinates model access, user interaction and MCP clients. |
| Client | A connector inside the host. Each client talks to exactly one server. |
| Server | A program that exposes tools, resources or prompts. It must enforce permissions for the operations it performs. |
| Tool | An action or lookup the model decides to call, for example `get_ticket`. |
| Resource | Read-only data with an address that the app attaches as context, for example `tickets://TCK-1001`. |
| Prompt | A named template the user picks, usually shown as a slash command. |
| Input schema | The JSON Schema for a tool's arguments. The SDK enforces it before your code runs. |
| Annotations | Hints such as `readOnlyHint` or `destructiveHint`. Hosts may use them for the interface, but they enforce nothing. |
| Elicitation | The server asking the person for input in the middle of a call, for example a confirmation form. |
| Multi-round-trip request | In the 2026-07-28 revision, a server can return `input_required`. The client collects the requested input and retries with the response and a new request ID. |
| stdio | Local transport. The host spawns the server as a child process; standard out carries only protocol messages, so logs go to standard error. |
| Streamable HTTP | HTTP transport. The client posts messages to the configured endpoint, which is `/mcp` in the lab. |
| `server/discover` | The request a 2026-07-28 server must answer with its supported protocol versions and capabilities. Clients may call it first. |
| Token passthrough | Forwarding the token a client sent to a downstream API. The spec forbids it; the server validates the audience and uses its own credential. |
| Tool poisoning | Hidden instructions in a tool description that change what the model does. Review descriptions like code and snapshot the tool list. |
| Rug pull | A tool that was approved as safe later changes its definition. Pin versions and treat any tool-list change as a change-control event. |
| DNS rebinding | A web page tricking the browser into reaching a local HTTP server. Bind to localhost and allow-list Host headers. |

## Try it

**Predict six attempts to close a ticket (8 minutes).** Work from the lab rules below. No software is required. Reset the printer ticket `TCK-1002` to `open` before every attempt. Each call includes the same valid resolution, “Replaced toner.”

- IDs must be `TCK-` followed by four digits. The lab has no record for `TCK-9999`.
- The server checks the ID and looks for the record before asking for confirmation. A closure requires both an accepted form and a checked box.

For each row, predict how many times the server asks for confirmation and the final status of **the printer ticket**. Mark where the request stops.

| Attempt | Submitted ID | Client response if asked |
|---|---|---|
| 1 | `TCK-102` | Accept, checked |
| 2 | `TCK-9999` | Accept, checked |
| 3 | `TCK-1002` | Decline |
| 4 | `TCK-1002` | Cancel |
| 5 | `TCK-1002` | Accept, unchecked |
| 6 | `TCK-1002` | Accept, checked |

<details><summary>Trace the six results</summary>

1. **0 prompts, open.** Three digits fail the format check.
2. **0 prompts, open.** The ID is well formed, but the lookup fails.
3. **1 prompt, open.** Decline ends the attempt.
4. **1 prompt, open.** Cancellation gives no permission to proceed or ask again in the same call.
5. **1 prompt, open.** The submitted form contains `confirm=false`.
6. **1 prompt, closed.** The accepted form contains `confirm=true`.

If attempt 5 returns “not closed” but a fresh lookup shows `closed`, fail the test. The message could be correct while the server changed the record incorrectly. Check both `get_ticket` and the resource `tickets://TCK-1002`.

</details>

**Optional lab.** Compare your predictions with the [Python test](lab/test_server.py). With the [lab](lab/) set up, run `python -m pytest -q -s -k close_requires_confirmation` or use `npm test` in the prepared `ts/` directory. The test client answers automatically.

## Check your understanding

Pause and answer in your own words, then open the answer.

<details>
<summary>1. With no start-up handshake, how does a server learn the client's protocol version?</summary>

From the metadata on every request, which carries the protocol version and the client's capabilities. Clients may also call `server/discover` first.
</details>

<details>
<summary>2. Your stdio server works by hand, but the host says it failed. Why?</summary>

Check the host log for an incorrect interpreter path or a missing environment variable. A stray `print` or `console.log` can also corrupt the protocol stream. Send logs to standard error.
</details>

<details>
<summary>3. <code>destructiveHint</code> is false. Can the host auto-approve the tool on that basis?</summary>

No. Annotations are untrusted hints and enforce nothing. Enforcement is the server's authorization, scopes and confirmation.
</details>

<details>
<summary>4. Why must a server never forward the token it received?</summary>

A token issued for the MCP server does not authorize calls to a different service. The server must check the intended audience and obtain a separate credential with the permissions the downstream operation needs.
</details>

<details>
<summary>5. How does a server get a person's confirmation in the middle of a call?</summary>

It returns an input-required result with a confirmation form. The client asks the person and retries the call with the answer and a new request ID.
</details>

<details>
<summary>6. Name two controls against a malicious or changed server.</summary>

Any two of: pin exact versions and digests, install from verified publishers or an internal mirror, snapshot and diff the tool list in CI, restrict outbound network access, least-privilege tokens.
</details>

## Further reading

- [The MCP revision of July 28, 2026](https://blog.modelcontextprotocol.io/posts/2026-07-28/) shows a multi-round-trip request and the client’s response.
- [RFC 9110, section 13.1.1](https://www.rfc-editor.org/rfc/rfc9110.html#section-13.1.1) explains the `If-Match` condition used by the booking service.
- [MCP specification, revision 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28): the revision used in this lab, including the stateless design and `server/discover`
- [Python SDK protocol versions](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs/protocol-versions.md) explains automatic discovery and legacy support.
- [MCP security best practices](https://modelcontextprotocol.io/specification/latest/basic/security_best_practices): confused deputy, token passthrough, SSRF, state handles and local-server risks
- [MCP authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization): OAuth 2.1 for remote servers, protected-resource metadata and scopes
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector): web, CLI and terminal clients, CI recipes and where it stores secrets
- [Connect to local MCP servers](https://modelcontextprotocol.io/docs/develop/connect-local-servers): host configuration and troubleshooting, using Claude Desktop as the example
- [OWASP Top 10 for Agentic Applications (2026)](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/): tool misuse, privilege abuse, agentic supply chain and unexpected code execution

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Deep Dive A - Build an MCP Server from Scratch - transcript.txt`](transcript/Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch%20-%20transcript.txt) | The narration as text, with chapter times |
| [`lab/`](lab/) | The ticket-desk MCP server in Python and TypeScript, with tests |
| [`lab/exercises.md`](lab/exercises.md) | Guided exercises that extend ticket-desk: a search tool, the decline path, a tool-list snapshot gate |
| [`lab/starter.py`](lab/starter.py) | An empty server to start Part A of the lab from, if you want to type the tools yourself |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero/)
