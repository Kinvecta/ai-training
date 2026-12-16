# Lab: ticket-desk, an MCP server from scratch

The code from [Deep Dive A](../README.md). **ticket-desk** is a minimal help-desk MCP server, written twice: in Python (`mcp` SDK 2.x) and in TypeScript (`@modelcontextprotocol/server` 2.x). Both versions expose the same four things:

| Primitive | Name | What it shows |
|---|---|---|
| Tool (read-only) | `get_ticket` | A tight input schema (`TCK-` plus four digits), structured output, and a tool error for bad input |
| Tool (action) | `close_ticket` | A change that requests confirmation through the client and leaves the ticket untouched on decline or cancel |
| Resource | `tickets://{ticket_id}` | A ticket as JSON, attached as context by the app |
| Prompt | `triage_ticket` | A template asking the host to read a ticket and propose a plan. The template itself runs no tools. |

**Start in this directory.** From the repository root, run `cd "Deep Dive A - Build an MCP Server from Scratch/lab"`. Choose one language. No model, account, API key or external ticket system is involved. Setup downloads packages, then the tests run in memory. The tickets are fictional. Restarting the server resets them. Nothing sends emails or notifies a requester.

**Your goal.** A technician sees `NOT closed` twice for the same printer ticket. Can the ticket be open the first time and closed the second? Use the tool and the resource to show what a refusal actually changes.

| File | What it is |
|---|---|
| `server.py` | The finished Python server (stdio by default) |
| `app.py` | The same server as a Streamable HTTP app for `uvicorn`, with Host-header checks |
| `test_server.py` | Six tests through an in-memory client, including the decline path in both protocol eras |
| `starter.py` | An empty server to start Part A of the video's lab from, if you want to type the tools yourself |
| `ts/` | The TypeScript version: `server.ts`, `stdio.ts`, `http.ts`, `test.ts` |
| [`exercises.md`](exercises.md) | Guided exercises that extend the server without touching the shipped code |

## Python

Start in `Deep Dive A - Build an MCP Server from Scratch/lab`. Requires Python 3.10+ (tested on 3.13).

```bash
python3 -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt -r requirements-dev.txt
python -m pytest -q          # 6 tests, in-memory client, no network
python -m pytest -q -s -k close_requires_confirmation
```

Expect six passing tests in the full run and two in the focused run, one per client mode. Auto mode tries discovery, while legacy mode uses the earlier handshake. The [SDK guide](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs/protocol-versions.md) explains why the same server handles both.

**Writing your own tools in `starter.py`?** The tests import the finished `server.py`, so they can pass while your starter is empty. With the Inspector prerequisites below, run this command before you start and after each tool you add.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli python starter.py --method tools/list
```

Expect an empty list first, then `get_ticket`, then both tools. To check behavior, launch the web Inspector with `python starter.py` in place of `python server.py`. Look up `TCK-1002`, decline a close and look it up again. The two-tool starter has no resource template. Use the finished server for the comparison below.

For manual inspection, choose **one** transport. A desktop host normally launches the stdio process for you. Both commands wait for connections or input. Stop a manual run with Ctrl+C.

```bash
python server.py             # stdio
# Or, in a separate terminal with the environment active:
uvicorn app:app --host 127.0.0.1 --port 8000   # Streamable HTTP at http://127.0.0.1:8000/mcp
```

`app.py` only accepts `localhost` and `127.0.0.1` Host headers by default and answers anything else with `421 Misdirected Request` (the DNS-rebinding guard from the video). Set `MCP_ALLOWED_HOSTS` (comma-separated, for example `tickets.internal.example:*`) if you put it behind a proxy, and add authentication before it leaves your machine.

Use the Inspector for protocol checks. A bare HTTP GET does not list tools. Depending on the protocol revision and transport, the SDK may exchange multiple requests before returning the list.

## TypeScript

Start in `Deep Dive A - Build an MCP Server from Scratch/lab`. The lab package targets Node 20 or newer. Use a supported and patched runtime. Node 22.23.5 was used for the Inspector walkthrough.

```bash
cd ts
npm ci
npm test            # end-to-end test through an in-memory HTTP transport
npm run typecheck
# Optional manual server. Choose one and stop it with Ctrl+C.
# npm run stdio
# npm run http      # Streamable HTTP at http://127.0.0.1:3000/mcp
```

`http.ts` uses the SDK's Express helper, which also rejects unknown Host and Origin headers on localhost.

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

**Try a restart.** Use the web Inspector below with the finished server. Keep the same connection through the first three steps.

1. Call `get_ticket` with `ticket_id=TCK-1002`. Read the resource template with the same ID. Record both starting values.
2. Call `close_ticket` with that ID and the resolution `Replaced toner`. Check the box, submit and repeat both reads.
3. Request the same close again and decline. Record the reply and both fresh reads. Did the refusal undo the earlier change?
4. Stop the server process and launch it again. Repeat only the reads. Both return `open` because the new process loads the original tickets into memory.

Give a reviewer the values from steps 2 and 3. If you had restarted before checking the refusal, the fresh data would have hidden the earlier close. Running separate stdio CLI commands makes this mistake easy because each command starts a new process.

**When should the form stay hidden?** Predict the prompt count for `TCK-102`, `TCK-9999` and a declined request for `TCK-1002`. Find `unexpected_prompts` in [the Python test](test_server.py) and run `python -m pytest -q -s -k close_requires_confirmation` from the Python lab. Both modes should pass. The malformed ID and the missing ticket each trigger zero prompts. Declining a valid request takes one prompt and preserves the previous status.

**Explain the boundary.** The two reads check different interfaces to the same in-memory data. The application trusts the client to collect a decision. A client could supply it automatically. A production service must authenticate the caller, check authorization and verify approval for the exact proposed change. This lab does none of those production checks.

## Inspect it without an AI app

The [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) is optional. Version 2.19.0 declares Node `^22.23.4 || ^24.22.1 || >=26.12.1`. Check `node --version` and the [release notes](https://github.com/modelcontextprotocol/inspector/releases) first. Return from `ts/` to the Python lab and activate its virtual environment for these commands.

```bash
# Web UI: opens a browser, connect to the stdio command or to an HTTP URL
npx @modelcontextprotocol/inspector@2.19.0 python server.py

# List both tools, then look up an existing ticket and a missing one.
npx @modelcontextprotocol/inspector@2.19.0 --cli python server.py --method tools/list
npx @modelcontextprotocol/inspector@2.19.0 --cli python server.py --method tools/call --tool-name get_ticket --tool-arg ticket_id=TCK-1001
npx @modelcontextprotocol/inspector@2.19.0 --cli python server.py --method tools/call --tool-name get_ticket --tool-arg ticket_id=TCK-9999
```

`TCK-9999` has the right format but no matching record. The lookup prints a readable `isError` result and exits with code 5. For the TypeScript server, run the same commands from `ts/` (after `npm ci`) with `npx tsx stdio.ts` in place of `python server.py`, or start `npm run http` and pass `http://127.0.0.1:3000/mcp --transport http` as the target. Add `--format json` when you want to pipe the result into `jq`.

**Inspect the same ID two ways.** In the web Inspector, run `get_ticket` and read the `tickets://{ticket_id}` resource template for `TCK-1002`. Repeat with `TCK-9999`. Record which field tells you the request failed in each case.

<!-- lab-figure errors -->

Under the [July 2026 resource rules](https://modelcontextprotocol.io/specification/2026-07-28/server/resources), the missing resource produces JSON-RPC error `-32602`. Earlier versions of this exercise returned an empty object. A client could mistake that for a valid ticket with no priority. Check the error before reading any fields.

`close_ticket` asks the person a question (elicitation). The CLI mode cannot answer questions, so it refuses that call; use the web UI, where a form appears, or the tests.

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

Claude Code (local scope by default; `--` separates Claude's options from the server command):

```bash
claude mcp add --transport stdio ticket-desk -- /absolute/path/to/lab/.venv/bin/python /absolute/path/to/lab/server.py
claude mcp add --transport http ticket-desk-remote http://127.0.0.1:8000/mcp   # after starting uvicorn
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
- Keep resolution notes fictional. The teaching code logs their contents. Redact sensitive fields in a real audit trail.
- Keep the HTTP server on localhost. Never pass a client's token through to another API.
- Check the Python requirements and the TypeScript lockfile for the versions in this checkout. The Python files pin direct dependencies only. Update and scan them before you reuse this code.

Next: [exercises.md](exercises.md) extends the server step by step, and [Deep Dive B](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/) puts it in a container, scans it and ships it.
