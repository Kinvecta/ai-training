# Deep Dive A · Build an MCP server from scratch

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/UQZCd-izZZI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch%20-%20transcript.txt) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/UQZCd-izZZI"><img src="thumbnail.png" width="560" alt="Watch Deep Dive A: build an MCP server from scratch"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/a/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 20:30 · **For:** Builders · **Classroom version:** 120 minutes

Build a small Model Context Protocol (MCP) server in Python or TypeScript. Look up a fictional support ticket, decline a proposed change and check what the server actually saved. The lab uses version 2 of both SDKs and the 2026-07-28 protocol revision.

## What you'll learn

- How MCP works: host, client and server, and the trust boundaries between them
- How the 2026-07-28 revision carries version and capabilities on each request, with optional discovery by the client
- Tools, resources and prompts, and who controls each one
- The anatomy of a tool definition, and why descriptions must be reviewed like code
- A read-only tool in Python, where type hints become the schema
- An action that asks a person first, and the decline-and-cancel bug to avoid (Python and TypeScript)
- stdio vs Streamable HTTP, and where a server should run: local, remote, or in a container behind a firewall
- Testing with the MCP Inspector, and snapshotting the tool list in CI
- Connecting to Claude Desktop, Claude Code and VS Code
- Remote sign-in with OAuth 2.1, and why token passthrough is forbidden
- Real threats (tool poisoning, rug pulls, injection in results, malicious packages, DNS rebinding) and the server-side control for each
- A DevSecOps loop for the whole life of a server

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

- The 2026-07-28 protocol removes the initial handshake and protocol session. A client may query `server/discover` first. The Python SDK in this lab also supports earlier clients that use `initialize`. The tickets still live in memory in one process. Restarting that process resets them.
- Three roles (host, client, server) and four layers with trust boundaries. Each layer enforces its own rules, and results always travel back as data.
- Tools, resources and prompts are controlled by the model, the app and the user. In a tool definition, the model reads the name and description, the SDK enforces the schema, and annotations are only hints.
- The server requests confirmation through the client. A client can answer automatically, as the tests do. In a real service, enforce permissions on the server and tie approval to the authenticated person, ticket and exact change. End the request on decline or cancellation.
- stdio for one person, Streamable HTTP behind a gateway for teams, containers with an egress allow-list in production. Use MCP authorization for protected HTTP services. Validate the token audience and obtain a separate credential for each downstream API. The local lab has no authentication.
- Test like a reviewer (Inspector, the decline path, a tool-list snapshot gate in CI) and treat it as a DevSecOps loop: design, build, test, secure, ship, operate.

## Key terms

| Term | Meaning |
|---|---|
| Host | The AI app the person uses. It runs the model, asks for consent and enforces policy. |
| Client | A connector inside the host. Each client talks to exactly one server. |
| Server | The program that exposes tools, resources and prompts. It acts with your authority, so it is where safety is enforced. |
| Tool | An action or lookup the model decides to call, for example `get_ticket`. |
| Resource | Read-only data with an address that the app attaches as context, for example `tickets://TCK-1001`. |
| Prompt | A named template the user picks, usually shown as a slash command. |
| Input schema | The JSON Schema for a tool's arguments. The SDK enforces it before your code runs. |
| Annotations | Hints such as `readOnlyHint` or `destructiveHint`. Hosts may use them for the interface, but they enforce nothing. |
| Elicitation | The server asking the person for input in the middle of a call, for example a confirmation form. |
| Multi-round-trip request | How a server asks today: it returns an input-required result, the client asks the person and retries the call with the answer and a new request ID. |
| stdio | Local transport. The host spawns the server as a child process; standard out carries only protocol messages, so logs go to standard error. |
| Streamable HTTP | HTTP transport. The client posts messages to the configured endpoint, which is `/mcp` in the lab. |
| `server/discover` | The request a 2026-07-28 server must answer with its supported protocol versions and capabilities. Clients may call it first. |
| Token passthrough | Forwarding the token a client sent to a downstream API. The spec forbids it; the server validates the audience and uses its own credential. |
| Tool poisoning | Hidden instructions in a tool description that change what the model does. Review descriptions like code and snapshot the tool list. |
| Rug pull | A tool that was approved as safe later changes its definition. Pin versions and treat any tool-list change as a change-control event. |
| DNS rebinding | A web page tricking the browser into reaching a local HTTP server. Bind to localhost and allow-list Host headers. |

## Try it

**Can a form submission close a ticket without a checked box?** Allow 15 minutes. Use the [lab](lab/) and fictional tickets only. No account, model or API key is needed.

1. Predict the status of `TCK-1002` after each response. Write four rows for decline, cancel, accept with the box unchecked, and accept with the box checked.
2. From the Python lab with its virtual environment active, run `python -m pytest -q -s -k close_requires_confirmation`. Alternatively, run `npm test` in the lab’s `ts/` directory after `npm ci`.
3. Compare the messages with your predictions. Open the test and find the two independent reads after each attempt, through `get_ticket` and the ticket resource. Explain why checking only the message could miss a bug.

**Check your work.** Both reads should show `open` for the first three choices and `closed` only for the fourth. Each call should ask once. The test client answers automatically. No one receives a notification.

## Check your understanding

Pause and answer in your own words, then open the answer.

<details>
<summary>1. With no start-up handshake, how does a server learn the client's protocol version?</summary>

From the metadata on every request, which carries the protocol version and the client's capabilities. Clients may also call `server/discover` first.
</details>

<details>
<summary>2. Your stdio server works by hand, but the host says it failed. Why?</summary>

Something wrote to standard out (a print or `console.log`), corrupting the protocol stream. Log to standard error, and check absolute paths and environment variables in the host config.
</details>

<details>
<summary>3. <code>destructiveHint</code> is false. Can the host auto-approve the tool on that basis?</summary>

No. Annotations are untrusted hints and enforce nothing. Enforcement is the server's authorization, scopes and confirmation.
</details>

<details>
<summary>4. Why must a server never forward the token it received?</summary>

That's token passthrough, which the spec forbids. The token is meant for the MCP server, so forwarding it bypasses downstream controls, breaks the audit trail and turns the server into an exfiltration proxy. Use the server's own credential.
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
