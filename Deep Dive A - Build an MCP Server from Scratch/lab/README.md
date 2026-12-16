# Lab: ticket-desk, an MCP server from scratch

The code from [Deep Dive A](../README.md). **ticket-desk** is a minimal help-desk MCP server, written twice: in Python (`mcp` SDK 2.x) and in TypeScript (`@modelcontextprotocol/server` 2.x). Both versions expose the same four things:

| Primitive | Name | What it shows |
|---|---|---|
| Tool (read-only) | `get_ticket` | A tight input schema (`TCK-` plus four digits), structured output, and a tool error for bad input |
| Tool (action) | `close_ticket` | A change that requests confirmation through the client and leaves the ticket untouched on decline or cancel |
| Resource | `tickets://TCK-1002` | The app reads a specific ticket as JSON. The template variable is `ticket_id` in Python and `ticketId` in TypeScript. |
| Prompt | `triage_ticket` | A template asking the host to read a ticket and propose a plan. The template itself runs no tools. |

**Choose [Python](#python) or [TypeScript](#typescript).** Both routes start in the same folder. From the root of the repository, run this once in Bash or zsh.

```bash
cd "Deep Dive A - Build an MCP Server from Scratch/lab"
```

Setup downloads packages. The tests run in memory with fictional tickets and need no model, account, API key or external service. Only the ticket status changes. Restarting the server resets it. Nothing sends email or notifies a requester.

**Your goal.** A technician declines two requests to close the same printer ticket and sees `NOT closed` both times. Can the ticket be open the first time and closed the second? Use the tool and the resource to show what a refusal actually changes.

| File | What it is |
|---|---|
| `server.py` | The finished Python server (stdio by default) |
| [`check_http.py`](check_http.py) | Run this from another terminal while the Python HTTP server is running to verify the tool list and the Origin and Host checks. |
| `app.py` | The same server as a Streamable HTTP app for `uvicorn`, with Host-header checks |
| `test_server.py` | Six tests through an in-memory client, including the decline path in both protocol eras |
| `starter.py` | An empty server to start Part A of the video's lab from, if you want to type the tools yourself |
| `ts/` | The TypeScript version: `server.ts`, `stdio.ts`, `http.ts`, `test.ts` |
| [`exercises.md`](exercises.md) | Guided exercises that extend the server without touching the shipped code |

## Python

Use Python 3.10 or later. Start in `Deep Dive A - Build an MCP Server from Scratch/lab`, next to `server.py` and `requirements.txt`. Create the environment and install the SDK and test tools.

```bash
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt -r requirements-dev.txt
```

Run the full suite, then repeat just the confirmation tests with their output visible.

```bash
python -m pytest -q
python -m pytest -q -s -k close_requires_confirmation
```

Expect six passes, then two focused passes. The client in auto mode tries `server/discover`. The legacy client uses the earlier `initialize` handshake. The [Python SDK guide](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs/protocol-versions.md) explains the difference. [Compare the results](#check-the-result) before trying either optional route below.

**If you are writing the two tools in `starter.py`.** The tests import the finished `server.py`. They can pass while your starter is empty. Check the [Inspector prerequisites](#inspect-it-without-an-ai-app) first. Run the following from the active Python environment before and after each change.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python starter.py --method tools/list
```

Expect an empty list first, then `get_ticket`, then both tools. In the web Inspector command below, replace `python server.py` with `python starter.py`. Look up `TCK-1002`, decline a close and look it up again. Return to the finished server for the resource comparison. The two-tool starter has no resource template.

**Optional manual server.** The Inspector can start the standard input/output (stdio) server itself. If you run it by hand, it waits silently for protocol messages. Stop it with Ctrl+C.

```bash
python server.py
```

For Streamable HTTP instead, run the next command in the active environment. Keep it running while your client connects to `http://127.0.0.1:8000/mcp`. Use Ctrl+C when finished.

```bash
uvicorn app:app --host 127.0.0.1 --port 8000
```

Use the Inspector for protocol checks. A bare HTTP GET cannot list tools. By default `app.py` accepts loopback Host headers for `localhost` and `127.0.0.1`. Leave the allow-list in place.

## TypeScript

Start in `Deep Dive A - Build an MCP Server from Scratch/lab`, one level above `ts/`. The lab package targets Node 20 or newer. Choose a supported, patched version. Node 22.23.5 works with both the lab and the optional Inspector.

```bash
cd ts
npm ci
npm test
npm run typecheck
```

The test runs the client and server over an in-memory HTTP transport. Look for the five results in the test output. A successful type check exits without diagnostics. [Compare the results](#check-the-result) before trying either optional command.

**Optional manual server.** From `ts/`, choose one transport. For stdio, silence the npm banner to keep ordinary text off the protocol stream.

```bash
npm --silent run stdio
```

For Streamable HTTP, connect your client to `http://127.0.0.1:3000/mcp` after starting the server. The SDK's Express helper checks the Host and Origin headers on localhost. Stop either server with Ctrl+C.

```bash
npm run http
```

## Check the result

**Compare the first and last refusal.** Find the five attempts in the focused Python output (one sequence per mode) or in `npm test`. Each sequence starts with `TCK-1002` open and uses one running server process. The test client answers one form per attempt, then prints the status from `get_ticket` and from the JSON resource `tickets://TCK-1002`.

| In order | Reply contains | Both reads |
|---|---|---|
| 1. Decline | `NOT closed` | `open` |
| 2. Cancel | `NOT closed` | `open` |
| 3. Submit with the box unchecked | `NOT closed` | `open` |
| 4. Check the box and submit | `closed.` | `closed` |
| 5. Decline a new request | `NOT closed` | `closed` |

The reply describes one attempt. A refusal skips the write, so the ticket keeps its previous status. Checking the box and submitting is the only action that changes the ticket in this sequence. It also shows that the test can detect a successful write.

<!-- lab-figure state -->

**Try a restart.** Use the [web Inspector](#inspect-it-without-an-ai-app) with the finished server. Keep the same connection through the first three steps.

1. Call `get_ticket` with `ticket_id=TCK-1002`. Read the resource template with the same ID. Record both starting values.
2. Call `close_ticket` with that ID and the resolution `Replaced toner`. Verify the ticket ID and proposed resolution on the form. Check the box, submit and repeat both reads.
3. Request the same close again and decline. Record the reply and both fresh reads. Did the refusal undo the earlier change?
4. Stop the server process and launch it again. Repeat only the reads. Both return `open` because the new process loads the original tickets into memory.

Give a reviewer the values from steps 2 and 3. If you had restarted before checking the refusal, the fresh data would have hidden the earlier close. Running separate stdio CLI commands makes this mistake easy because each command starts a new process.

**When should the form stay hidden?** Predict the prompt count for `TCK-102`, `TCK-9999` and a declined request for `TCK-1002`. Find `unexpected_prompts` in [the Python test](test_server.py) and run `python -m pytest -q -s -k close_requires_confirmation` from the Python lab. Both modes should pass. The malformed ID and the missing ticket each trigger zero prompts. Declining a valid request takes one prompt and preserves the previous status.

**Explain the boundary.** The two reads check different interfaces to the same in-memory record. The application trusts the client to collect a decision. A client could supply it automatically. A production service must authenticate the caller, check authorization and verify approval for the exact proposed change. This lab does none of those production checks.

## Inspect it without an AI app

The [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) is optional. Check `node --version` even if you chose Python. Inspector [2.19.0](https://github.com/modelcontextprotocol/inspector/releases) requires Node `^22.23.4 || ^24.22.1 || >=26.12.1`. The first `npx` invocation may ask to install it. You can finish the lab using just the tests.

**Choose the protocol deliberately.** Inspector 2.19.0 defaults to legacy for these ad hoc connections. The commands below select [modern MCP](https://modelcontextprotocol.io/docs/tools/inspector/protocol-eras) explicitly so you can see the July 2026 confirmation exchange.

**Web Inspector.** Run one command for your language. Keep the terminal open. The Inspector launches the stdio server when you connect.

**Python.** Use the lab folder with the virtual environment active.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --web --protocol-era modern python server.py
```

**TypeScript.** Run from `ts/` after `npm ci`.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --web --protocol-era modern node --import tsx stdio.ts
```

1. In **Servers**, switch on the connection beside `python` or `node`. A read-only server list is normal for this launch. Check for **MCP 2026-07-28** on the server and **MODERN** in the Protocol panel. For an editable saved connection, choose **Server Settings → Protocol Era → modern**, then reconnect.
2. In **Tools**, select **Look up a ticket**, enter `TCK-1002` and choose **Execute Tool**. In **Resources → Templates**, select `ticket_resource` in Python or **Ticket JSON** in TypeScript. Enter the same ID and choose **Read Resource**. Both should show `open` on a new server.
3. In **Tools → Close a ticket**, enter the ID and `Replaced toner`, then choose **Execute Tool**. Review the form. Try **Decline**. The history can show **OK** while the reply says `NOT closed`. The call completed successfully. Did it change the record? Check both reads. In **Protocol**, look for two rounds of `tools/call` for one decision. To test `confirm=false` if **Submit** is disabled, check and then uncheck the box before submitting.
4. Follow the [restart experiment](#check-the-result). Re-run the lookup and refresh the resource after each choice so you see current values. Stop the Inspector with Ctrl+C before launching a different server.

**Command-line checks.** Each stdio command starts a fresh process. Use these for individual reads. The examples use Python. For TypeScript, run them in `ts/` with `node --import tsx stdio.ts` in place of `python server.py`. For a running HTTP server, substitute its loopback URL followed by `--transport http`.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/list
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/call --tool-name get_ticket --tool-arg ticket_id=TCK-1002
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method resources/read --uri tickets://TCK-1002
```

**Try a missing record.** Change `TCK-1002` to `TCK-9999` in the last two commands and run each separately. Both exit with code 5. The tool returns `isError: true`. The CLI labels the resource error `jsonRpcCode: -32602`. Compare those fields with the protocol messages below.

<!-- lab-figure errors -->

Under the [July 2026 resource rules](https://modelcontextprotocol.io/specification/2026-07-28/server/resources), the missing resource produces JSON-RPC error `-32602`. Earlier versions of this exercise returned an empty object. A client could mistake that for a valid ticket with no priority. Check the error before reading any fields.

**Why does a CLI close fail?** Inspector 2.19.0's CLI does not advertise form elicitation. A valid `close_ticket` request for an existing record returns `-32021` (missing capability) and exits with code 5. No one declined the request. Use the web Inspector or the tests to observe a decision.

Without an operating-system keychain the Inspector stores secrets in an unencrypted file under `~/.mcp-inspector/`, so be careful on shared machines.

## Connect it to an AI app

Most MCP hosts take a JSON entry like this. Use absolute paths, because the host does not share your shell's `PATH` or working directory, and restart the app after editing. The exact file and key names vary by app, so check its docs.

Claude Desktop (`claude_desktop_config.json`, found under Settings, Developer, Edit Config):

```json
{
  "mcpServers": {
    "ticket-desk": {
      "command": "/absolute/path/to/lab/.venv/bin/python",
      "args": ["/absolute/path/to/lab/server.py"]
    }
  }
}
```

Use the interpreter from the virtual environment. This example needs no credentials.

Claude Code uses local scope by default. Choose one transport. For stdio, replace both paths with absolute paths on your machine. The `--` separates Claude's options from the server command.

```bash
claude mcp add --transport stdio ticket-desk -- /absolute/path/to/lab/.venv/bin/python /absolute/path/to/lab/server.py
```

For HTTP, start the Python HTTP server first, then run this command in another terminal.

```bash
claude mcp add --transport http ticket-desk-remote http://127.0.0.1:8000/mcp
```

VS Code (`.vscode/mcp.json` in the workspace; the top-level key is `servers`, and sandboxing is available on macOS and Linux):

```json
{
  "servers": {
    "ticket-desk": {
      "type": "stdio",
      "command": "/absolute/path/to/lab/.venv/bin/python",
      "args": ["/absolute/path/to/lab/server.py"],
      "sandboxEnabled": true
    }
  }
}
```

If the host says the server failed but it runs by hand, look at the host's log for the server's stderr: the usual causes are a relative path, a missing environment variable, or something printing to stdout.

## Troubleshooting

| Symptom | What to check | Success looks like |
|---|---|---|
| Python cannot import `MCPServer` | In the active lab environment run `python -m pip show mcp`. Compare the version with `requirements.txt`. Install the listed requirements with that same interpreter. | The full suite reports six passes. |
| There is no prompt after `python server.py` | This is a stdio server. Stop the manual run and let the Inspector launch it. | `tools/list` returns `get_ticket` and `close_ticket`. |
| Inspector reports an engine mismatch | Check Node in the same terminal. The SDK and Inspector have different minimum versions. | The Inspector starts under a supported version. |
| You see a fresh open ticket after closing it | Separate stdio invocations start fresh processes. Use the same Inspector connection or test client for both calls. | A second lookup in the same process returns `closed`. |
| HTTP returns 421 | Check the URL and port against `MCP_ALLOWED_HOSTS`. Use the loopback URL above for this lab. | The Inspector lists both tools without broadening the allow-list. |

## Safety notes

- Logging goes to stderr. On stdio, anything printed to stdout corrupts the protocol.
- Use fictional notes. The form displays the resolution for review. Only the status changes. The audit line includes the ticket ID and status and leaves out the note. Never ask for passwords, tokens or keys through a [form](https://modelcontextprotocol.io/specification/2026-07-28/client/elicitation).
- Keep the HTTP server on localhost. Never pass a client's token through to another API.
- Check the Python requirements and the TypeScript lockfile for the versions in this checkout. The Python files pin direct dependencies only. Update and scan them before you reuse this code.

Continue with [six server exercises](exercises.md) or [Deep Dive B](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) to package the service and review a release decision.
