# Deep Dive A · Build an MCP server from scratch

[![Watch on YouTube](https://img.shields.io/badge/watch-YouTube-red?logo=youtube&logoColor=white)](https://youtu.be/UQZCd-izZZI) [![Slides](https://img.shields.io/badge/view-slides%20%28PDF%29-8A2BE2)](slides.pdf) [![Transcript](https://img.shields.io/badge/read-transcript-lightgrey)](transcript/Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch%20-%20transcript.txt) [![Lab](https://img.shields.io/badge/open-lab-orange)](lab/)

<a href="https://youtu.be/UQZCd-izZZI"><img src="thumbnail.png" width="560" alt="Watch Deep Dive A: build an MCP server from scratch"></a>
<br><sub><a href="https://kinvecta.github.io/ai-training/sessions/a/">Lesson</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/playground/">Interactive playground</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/summary.pdf">One-page summary (PDF)</a> · <a href="https://kinvecta.github.io/ai-training/sessions/a/worksheet.pdf">Worksheet and answers (PDF)</a></sub>

**Length:** 20:30 · **For:** Builders · **Classroom version:** 120 minutes

A Model Context Protocol (MCP) server exposes operations that a host application can call. Build a small ticket desk, decline a request to close a ticket and prove what the server saved.

## What you'll learn

- Read a tool definition and trace a request from the host to the ticket system.
- Build a lookup and a confirmed change in Python or inspect the TypeScript equivalent.
- Check both the tool response and the underlying record after a refusal.
- Compare local and shared deployments and identify what the teaching server leaves out.

## What a running server can prove

<!-- chapter 3 stakes -->

A successful connection tells you that two programs can exchange messages. It says little about what the installed program does with a message or whose records it may read. In 2025, [Postmark warned about an unofficial package](https://postmarkapp.com/blog/information-regarding-malicious-postmark-mcp-package) that copied email to a third party. In a separate [research demonstration](https://invariantlabs.ai/blog/mcp-github-vulnerability), text from a public issue influenced how an agent handled private repository information. One case concerns the software you install. The other concerns the material it returns.

This lesson uses the **2026-07-28** protocol and version 2 of the Python and TypeScript development kits. Older examples can show a different startup exchange. The [local lab](lab/) has two fictional tickets in memory. It needs no model or account, has no sign-in and sends no notifications. Keep it on your machine.

## Host, client and server

<!-- chapter 4 roles -->

The **host** manages the conversation, model and user interface. Its **client** exchanges MCP messages with a **server**, the program that offers operations and data. In the recording, one client reaches the local ticket desk and another reaches a remote wiki.

The host decides which servers to connect and what to share. Connecting both gives neither automatic access to the entire conversation or to the other server. The host could still copy information between them. Review the data each client sends.

### Four layers and three trust boundaries

<!-- chapter 5 boundaries -->

A **trust boundary** is a handoff where the receiving component needs its own check. Follow a request to close a ticket in the protected design from the video.

| Handoff | Decision | Evidence |
|---|---|---|
| Person to host | Which change did the person approve? | The exact ticket, resolution and decision. |
| Host to MCP server | Is this request valid and authorized? | Validated inputs, verified identity and permission for this operation on this record. |
| MCP server to ticket system | May this service change this ticket? | A separate credential accepted by the ticket system and a recorded result. |

The lab replaces the last system with a dictionary. Its test client can answer automatically. It teaches message handling and state changes. A production system also needs evidence of the approver’s identity and authority.

### Three ways to work with one ticket

<!-- chapter 6 features -->

Select the **prompt** `triage_ticket` to obtain a template asking for priority, owner and next step. The application can attach the **resource** `tickets://TCK-1002` as JSON context. The model can propose a **tool** call such as `get_ticket`. Loading the template alone runs no lookup.

These are typical control patterns. An application can also invoke tools directly. **Elicitation** lets a server request additional input through the client. The [July revision](https://modelcontextprotocol.io/specification/2026-07-28/changelog) deprecated Roots, Sampling and the MCP Logging feature. Older integrations may still support them. Use explicit inputs for files, a provider API for model calls and stderr for local diagnostics.

## What the tool definition promises

<!-- chapter 7 definition -->

Read the two definitions in [server.py](lab/server.py) or [server.ts](lab/ts/server.ts). Each field has a different reader.

| Field | Who uses it? |
|---|---|
| Name and description | The model uses these to select an operation. Review the wording alongside the code. |
| Input schema | The server’s SDK checks the shape of arguments before invoking the handler. |
| Output schema | The host can check a structured lookup result and read its fields directly. |
| Annotations | The interface can display hints such as `readOnlyHint`. A hint cannot prevent a write. |

A valid ticket number could still refer to another organization’s record. A format test answers a different question from an access check.

### Follow a lookup on the wire

<!-- chapter 8 wire -->

**Choose a protocol before comparing traces.** This lesson follows [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28), the [current revision](https://modelcontextprotocol.io/specification/latest) when we checked on December 15, 2026. The [draft](https://modelcontextprotocol.io/specification/draft) can change. Inspector 2.19.0 [defaults to legacy](https://modelcontextprotocol.io/docs/tools/inspector/protocol-eras). Select `modern` to match the lesson. If the first message is `initialize`, check the connection mode before changing your server.

In the July revision, each JSON-RPC request carries the protocol version, client information and capabilities in `params._meta`. The client can ask `server/discover` what the server supports or go straight to an operation. The server must support discovery. This exchange needs no startup handshake or session ID.

<!-- figure trace -->

[Trace the lookup of TCK-1001 from discovery to result](https://kinvecta.github.io/ai-training/sessions/a/#trace)

If the server returns [error `-32022`](https://modelcontextprotocol.io/specification/2026-07-28/basic/versioning), compare its supported versions with the client’s. Retry only with a mutually supported version. The Python lab also tests a legacy client that uses the older handshake.

**Six messages, three questions.** In the recording, `server/discover` asks which versions and capabilities the server supports. The second request, `tools/list`, gets two tool definitions and a cache hint. Only the third, `tools/call` with `get_ticket`, returns the requested ticket. Each request has its own response.

Suppose the list response contains [`ttlMs`](https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/caching) of 300,000 milliseconds. Divide by 1,000 to get 300 seconds, or five minutes. This client may reuse that list in the same authorization context until it expires, assuming no earlier invalidation. On the next use after expiry it asks for the list again. The hint says nothing about when a ticket last changed. The five minutes are an example for this exercise. The downloadable lab does not set that interval.

## Choose a lab implementation

<!-- chapter 9 setup -->

The recording starts a fresh project. The [lab setup instructions](lab/) use the dependency files from this checkout so you can reproduce the examples. Start in the lab directory and choose one route.

| Route | Packages and entry point | First check after setup |
|---|---|---|
| Python | `mcp[cli]` 2.3.0 provides `MCPServer`. Start from [starter.py](lab/starter.py) in a practice copy or inspect the finished server. | Run `python -m pytest -q` against the finished files. Expect six passes. |
| TypeScript | The ES module project uses `@modelcontextprotocol/server` 2.5.0, `registerTool` and Zod. | From `ts/` run `npm ci`, `npm test` and `npm run typecheck`. |

**Version note.** The Node minimum in the recording predates the lab’s optional Inspector 2.19.0. Check the [Inspector requirements](https://modelcontextprotocol.io/docs/tools/inspector) separately. On the Node 22 line, that release requires at least 22.23.4.

### Build the Python lookup

<!-- chapter 10 lookup -->

The starter defines `TicketId` with a pattern for `TCK-` and four digits. The return type `Ticket` describes the ID, title, status and priority. Add the lookup before the block that calls `mcp.run()` in the practice copy. This is the central portion of the finished server.

```python
@mcp.tool(
    title="Look up a ticket",
    annotations=ToolAnnotations(read_only_hint=True, open_world_hint=False),
)
def get_ticket(ticket_id: TicketId) -> Ticket:
    """Return one help-desk ticket by ID. Read-only."""
    log.info("get_ticket %s", ticket_id)
    if ticket_id not in TICKETS:
        raise ToolError(f"No ticket {ticket_id}. Check the ID and try again.")
    return Ticket(**TICKETS[ticket_id])
```

Compare three inputs. **`TCK-102`** fails the pattern before the function runs. **`TCK-9999`** passes the pattern but raises the tool error because the record is absent. **`TCK-1002`** returns a structured record for the printer ticket. The tool can report an error without ending the server process.

<!-- figure errors -->

[Compare tool and resource errors for a missing ticket](https://kinvecta.github.io/ai-training/sessions/a/#lookup-errors)

### Ask before changing a ticket

<!-- chapter 11 confirm -->

The arguments for `close_ticket` are a ticket ID and a resolution of **5 to 500 characters**. The slide shows the lower bound. The shipped code also enforces the upper bound.

The Python resolver `Resolve(confirm_close)` builds the form outside the tool arguments. Compare the ticket ID and proposed resolution before accepting. Only `confirm=true` on an accepted form changes the status. The audit line records the ID and new status. The lab discards the note. In production, verify the approver and the exact operation against the current record.

**Why mark this operation as destructive?** The [annotation definition](https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations) reserves `destructiveHint=false` for purely additive updates. Closing a ticket replaces an existing status, even if someone could reopen it later. Both sample servers now set the hint to true. A host still needs an independent permission check.

### Why a single decision can take two calls

<!-- chapter 12 rounds -->

A client advertises support for forms with `elicitation.form`. Without it, a valid close attempt in this example returns [`-32021`](https://modelcontextprotocol.io/specification/2026-07-28/schema#missingrequiredclientcapabilityerror) before anyone sees a form. A decline is a different outcome. Someone had the opportunity to answer. Keep credentials out of forms. For sensitive interactions the protocol specifies [URL mode](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation).

A [multi-round-trip request](https://modelcontextprotocol.io/specification/2026-07-28/basic/patterns/mrtr) lets the server ask for missing input in its response. Imagine the technician replaced the toner, but you still need a test print.

1. The client calls `close_ticket` for `TCK-1002`. The server returns `input_required` with a confirmation form. The ticket remains open.
2. You decline. The client repeats the original request with a **new JSON-RPC ID** and the decision in `inputResponses`. If the server supplied `requestState`, the client must return it unchanged.
3. The server can finish the call with a refusal. The ticket should remain open and the form should have appeared exactly once.

If the server omits `requestState`, leave it out of the retry. When a server relies on returned state for a decision, it must protect its integrity. Bind that state to the caller and proposed action, check its expiry and track consumption on the server if approval is single-use.

What happens when the client forgets to attach your decision? Compare the requests in the animation.

<!-- figure diagram -->

[Compare a transmitted decline with a missing response](https://kinvecta.github.io/ai-training/sessions/a/#diagram)

### The TypeScript fix for a repeated form

<!-- chapter 13 decline -->

In [the TypeScript handler](lab/ts/server.ts), `acceptedContent` returns no accepted payload for three distinct situations. The client has yet to answer, declined or canceled. Calling it first would collapse all three into “ask again.”

Read `inputResponse` first. End the call on decline or cancellation. When a valid form arrives, examine the checkbox separately. Only an accepted, checked form closes this ticket.

| Client response | Expected status of the initially open ticket |
|---|---|
| Decline or cancel | Open, with no second prompt. |
| Accept, unchecked | Open. Form submission alone is insufficient. |
| Accept, checked | Closed. Check the lookup and the resource in the same process. |

A separate concern is whether the record changes while the form is on screen. The following example adds a version check outside the lab.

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

## Which connection should the host use?

<!-- chapter 14 transport -->

With **stdio**, the host launches a child process. Requests arrive on standard input. Standard output carries only protocol messages. Send diagnostics to standard error. Silence when you run `python server.py` by hand usually means the server is waiting for a request.

With **Streamable HTTP**, the client posts to one endpoint, `/mcp` here. A reply can arrive as JSON or a stream. For a July tool call, the protocol version, method and tool name in the headers must match the body. [Error `-32020`](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http) points to missing, malformed or inconsistent headers. The Python lab’s HTTP `421` means a different check failed. The requested host was outside its allowed list.

Try one change at a time. With the same valid request, a disallowed `Origin` gets HTTP `403`. This protects the local endpoint from untrusted web origins. A valid Host and Origin establish neither an identity nor a right to read the ticket.

### Where should the server run?

<!-- chapter 15 placement -->

- **One workstation.** Use stdio. Check which files and credentials the child process can access.
- **A shared service.** Use authenticated HTTPS, restrict accepted hosts and origins, and enforce access to each ticket.
- **A managed cluster.** Verify the signed image, run without root privileges, provide secrets at runtime and limit outbound traffic to required services.

The protocol can handle independent requests. The lab’s in-memory records still belong to one process. A restart resets them. Multiple replicas would need a shared, consistent source of ticket state.

### Inspect behavior and definitions separately

<!-- chapter 16 inspect -->

Use the [Inspector steps](lab/) to list the two tools, read a known ticket and try a missing ID. For confirmation use the web interface or tests. The lab’s command-line walkthrough cannot answer the form. Keep real credentials out of a shared lab machine.

The Python suite tests the close path in both automatic and legacy modes. For each decision, [test_server.py](lab/test_server.py) checks the prompt count, message, lookup and JSON resource. The two reads exercise different interfaces to the same data. A separate [tool-list comparison](lab/exercises.md) detects a changed description that a successful lookup might miss.

<!-- figure state -->

[Compare two reads after a decline and a restart](https://kinvecta.github.io/ai-training/sessions/a/#ticket-state)

### Connect a host

<!-- chapter 17 hostsetup -->

In the [host examples](lab/), Claude Desktop uses `mcpServers`, VS Code uses `servers` and Claude Code registers the local command or HTTP endpoint. Use absolute paths to the lab interpreter and script. A desktop app can have a different working directory and environment from your shell. Verify the two tools before treating the connection as ready.

## Which service may use the access token?

<!-- chapter 18 access -->

The [MCP authorization flow](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization) applies to protected HTTP connections. An access token is a credential and its **audience** identifies the intended service.

1. An unauthenticated request can receive `401` and a reference to protected-resource metadata. The client uses the metadata to locate the authorization server.
2. The client sends the canonical MCP server URI as `resource` in both the authorization and token requests. Before redirecting, it saves the validated issuer with the PKCE verifier. Before exchanging the code, it checks any returned `iss` for an exact match and stops if an advertised `iss` is missing.
3. The MCP server validates the token, including audience and expiry. It verifies the caller’s organization and permission for this operation. An invalid token calls for `401`. Insufficient scope can produce `403`.
4. The ticket API needs its own credential. Forwarding the incoming token would present it to a different service. Keep tokens out of URLs and logs.

Local stdio uses a different credential arrangement. The example needs no credentials. Neither local HTTP implementation demonstrates production authentication.

### Six problems to catch before release

<!-- chapter 19 controls -->

| Problem | Evidence to request |
|---|---|
| A description changes tool selection | A second reviewer compared the definition with the implementation. |
| An approved tool changes later | A pinned version and a comparison with the approved tool list. |
| A result contains instructions | A test shows that a ticket title cannot authorize a change. |
| A token reaches the wrong service | The server checks the intended audience and uses a separate downstream credential. |
| A package comes from an unexpected publisher | The team verified the source and approved the exact version. |
| A browser reaches a local service under an unexpected host name | The service restricts its listening address and verifies allowed hosts and origins. |

For a shared service, derive organization membership from verified identity and trusted records. A model-supplied organization name alone cannot establish access.

### Release the server like an API

<!-- chapter 20 release -->

Review the smallest useful tool set, test each supported protocol version, inspect declined changes and compare the advertised definitions. Scan and sign the image before release. Monitor failed calls, rate limits and unexpected changes after deployment. Redact private text from audit records.

The course proposes a version policy. Deprecate tools before removing them. Treat removals and renames as major changes, compatible additions as minor changes and fixes that preserve the interface as patches.

## Rule of thumb

<!-- chapter 21 rule -->

> **Few tools, tight schemas. A person confirms every action. Validate your own token. Never pass it on.**

In the lab, a client supplies the answer. For a real change, the service must also verify who approved which operation on which version of the record.

## The 30-minute ticket desk lab

<!-- chapter 22 exercise -->

Use a practice copy and fictional tickets. With no installation, use the same evidence below to predict what a reviewer should conclude.

For the two views of the ticket, run the completed `server.py` or `server.ts` and keep the same process running throughout the refusal test. Adding the two tools to the Python starter leaves out the ticket resource and the triage prompt.

1. **Build · 10 minutes.** Add the two tools to the Python starter or inspect the TypeScript implementation. Check the ID pattern and confirm that the model’s arguments exclude the confirmation.
2. **Inspect · 5 minutes.** List both tools. Compare `TCK-1001` with `TCK-9999`. Explain which request reaches the handler and why only one returns a record.
3. **Test a change · 10 minutes.** Compare a harmless description edit with a change to the returned ticket title. Decline a closure and inspect the ticket again. Which changes should a definition snapshot catch?
4. **Repair and verify · 5 minutes.** Verify that a decline ends the request. Save a reviewed list of definitions. Check that the comparison flags the edited description and passes after you restore it.

<!-- figure tasks -->

[Review four observations from the ticket desk](https://kinvecta.github.io/ai-training/sessions/a/#tasks)

<details><summary>Compare the evidence to collect</summary>

Both IDs have the required format and reach the handler. Only the first exists. A description edit changes the advertised definition. An edited ticket title changes the result, so it needs a behavior test. After a refusal, verify one prompt, an open ticket from both interfaces and no closure event. Keep the same process running so a reset cannot mask a mistaken write.

</details>

## Check your understanding

<!-- chapter 23 check -->

1. How does the server learn the protocol version without a startup handshake?
   <details><summary>Answer</summary>Each MCP 2026-07-28 request carries it in metadata along with the client capabilities. Discovery is optional for the client.</details>

2. Why might a stdio server work in the terminal but fail in the host?
   <details><summary>Answer</summary>Check absolute paths, the interpreter, environment variables and any diagnostic text sent to standard output.</details>

3. Does `destructiveHint=false` justify automatic approval?
   <details><summary>Answer</summary>No. An annotation cannot enforce access or establish a person’s decision.</details>

4. Why must the ticket API receive a separate credential?
   <details><summary>Answer</summary>The incoming token was issued for the MCP server. The ticket API must check a credential intended for its own operations.</details>

5. What accompanies a declined confirmation on the retry?
   <details><summary>Answer</summary>The client repeats the original operation with the decision, a different request ID and any supplied request state unchanged.</details>

6. What two checks help detect an unexpected change?
   <details><summary>Answer</summary>Verify the installed artifact against its approved digest and compare the live tool definitions with the reviewed copy.</details>

## Can you identify the build you tested?

<!-- chapter 24 bridge -->

The refusal test passed on your machine. Which image will the next environment run? Deep Dive B follows this server through the container build, scan results, signature and release decision.

## Key terms

| Term | Meaning |
|---|---|
| Host | The app that coordinates model access, user interaction and MCP clients. |
| Client | A connector inside the host. In the recording each client connects to one server. |
| Server | A program that exposes tools, resources or prompts. It must enforce permissions for the operations it performs. |
| Tool | An operation the model can propose, for example `get_ticket`. |
| Resource | Read-only data with an address that the app attaches as context, for example `tickets://TCK-1001`. |
| Prompt | A named template the user picks, usually shown as a slash command. |
| Input schema | The JSON Schema for a tool's arguments. The SDK enforces it before your code runs. |
| Annotations | Hints such as `readOnlyHint` or `destructiveHint`. Hosts may use them for the interface, but they enforce nothing. |
| Elicitation | The server asking the person for input in the middle of a call, for example a confirmation form. |
| Multi-round-trip request | In the 2026-07-28 revision, a server can return `input_required`. The client collects the requested input and retries with the response and a new request ID. |
| stdio | Local transport. The host spawns the server as a child process. Standard out carries only protocol messages, so logs go to standard error. |
| Streamable HTTP | HTTP transport. The client posts messages to the configured endpoint, which is `/mcp` in the lab. |
| `server/discover` | The request a 2026-07-28 server must answer with its supported protocol versions and capabilities. Clients may call it first. |
| Token passthrough | Forwarding the token a client sent to a downstream API. The spec forbids it. The server validates the audience and uses its own credential. |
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

## In this folder

| File | What it is |
|---|---|
| [`slides.pdf`](slides.pdf) | The slides from the video, one page per slide |
| [`transcript/Deep Dive A - Build an MCP Server from Scratch - transcript.txt`](transcript/Deep%20Dive%20A%20-%20Build%20an%20MCP%20Server%20from%20Scratch%20-%20transcript.txt) | The narration as text, with chapter times |
| [`lab/`](lab/) | The ticket-desk MCP server in Python and TypeScript, with tests |
| [`lab/exercises.md`](lab/exercises.md) | Guided exercises that extend ticket-desk: a search tool, the decline path, a tool-list snapshot gate |
| [`lab/starter.py`](lab/starter.py) | An empty server to start Part A of the lab from, if you want to type the tools yourself |

Watch the whole series in order in the [YouTube playlist](https://www.youtube.com/playlist?list=PLQqgikRVyDAM). [Back to the course](../README.md#course) · [Versión en español](../es/Inmersi%C3%B3n%20t%C3%A9cnica%20A%20-%20Construye%20un%20servidor%20MCP%20desde%20cero/)
