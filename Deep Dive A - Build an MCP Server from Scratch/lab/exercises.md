# Exercises: extend ticket-desk safely

These exercises follow the lab in the video (build, inspect, break, fix) and go one step further. Each one keeps the rule of thumb: few tools, tight schemas, a person confirms every action.

Work in a copy of the lab directory or on a practice branch. The tests import `server.py`, so keep that filename. Review your changes with `git diff`. The shipped tests will tell you when you change the tool list, which is the point of exercise 4. All examples below are Python; the TypeScript equivalents are noted where they differ.

Start in the [Python lab](README.md#python) folder. Check that the virtual environment is active, `python -m pytest -q` passes, and `npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/list` prints two tools.

## 1. Add a read-only search tool with a tight schema

Before the `if __name__ == "__main__":` block, add `search_tickets(query)` that returns tickets whose title contains the query. Keep it read-only and keep the schema tight: a short string, a small character set, at most ten results.

Requirements

- `query` is 2 to 60 characters and matches `^[A-Za-z0-9 ._-]+$`, so unsupported characters are rejected before the function runs. This format check cannot detect whether a phrase is trustworthy.
- The tool is annotated `read_only_hint=True, open_world_hint=False` and has a title.
- The description says what it does and that it is read-only. Nothing else. The description is prompt input to the model, so write it like code.
- It returns a list of `Ticket`, so the output schema is generated from the return type.

Hints

- Reuse `TICKETS`, `Ticket` and the `Annotated[str, Field(...)]` pattern from `TicketId`.
- Compare lower-cased strings; slice the result to ten.
- In TypeScript, `inputSchema: z.object({ query: z.string().min(2).max(60).regex(/^[A-Za-z0-9 ._-]+$/) })`.

Check it

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/call --tool-name search_tickets --tool-arg query=printer
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/call --tool-name search_tickets --tool-arg "query='; DROP TABLE tickets; --"
```

The first call returns `TCK-1002`. The second is rejected by the schema with `isError: true`, and the Inspector exits with code 5.

<details>
<summary>Solution</summary>

```python
Query = Annotated[
    str,
    Field(min_length=2, max_length=60, pattern=r"^[A-Za-z0-9 ._-]+$", description="Words to look for in ticket titles"),
]


@mcp.tool(
    title="Search tickets",
    annotations=ToolAnnotations(read_only_hint=True, open_world_hint=False),
)
def search_tickets(query: Query) -> list[Ticket]:
    """Return tickets whose title contains the query (case-insensitive). Read-only. At most 10 results."""
    q = query.lower()
    hits = [Ticket(**t) for t in TICKETS.values() if q in t["title"].lower()]
    return hits[:10]
```

`python -m pytest -q` now fails one shipped test, `test_lists_tools_with_annotations`, because it asserts the tool list is exactly `{"get_ticket", "close_ticket"}`. That is a tool-list gate doing its job. Update the expected set in the test on purpose, in the same change as the new tool, so a reviewer sees both.
</details>

## 2. Write a test for the new tool

Append the test below to `test_server.py`. It checks three things: the annotation is read-only, a normal query finds `TCK-1002`, and an injection string is a tool error, not a crash.

Hints

- The existing test file already imports `pytest`, `Client` and `mcp` and provides the `anyio_backend` fixture.
- A list return value arrives as `r.structured_content["result"]`.
- The bad query sets `r.is_error`; with `raise_exceptions=True`, a schema rejection is still returned as a tool error, not raised.

<details>
<summary>Solution</summary>

```python
@pytest.mark.anyio
async def test_search_is_read_only_and_tight():
    async with Client(mcp, raise_exceptions=True) as c:
        tools = {t.name: t for t in (await c.list_tools()).tools}
        assert tools["search_tickets"].annotations.read_only_hint is True
        r = await c.call_tool("search_tickets", {"query": "printer"})
        assert r.structured_content["result"][0]["id"] == "TCK-1002"
        r = await c.call_tool("search_tickets", {"query": "'; DROP TABLE tickets; --"})
        assert r.is_error
```
</details>

## 3. Walk the decline path by hand

Start with a fresh server so the ticket is open. A decline preserves the current status. Compare this run with the [five attempts in the lab](README.md#check-the-result).

1. Start `npx @modelcontextprotocol/inspector@2.19.0 --web --protocol-era modern python server.py`. Connect to Python in Servers and check that the Protocol panel shows MODERN.
2. In the Tools tab, call `close_ticket` with `ticket_id=TCK-1002` and a resolution of at least five characters.
3. Read the ID and proposed resolution in the form. Decline it. The result says `TCK-1002 NOT closed: the user did not confirm.`
4. Call `get_ticket` with `TCK-1002` and confirm the status is still `open`.
5. Call `close_ticket` again, check the box and accept. Read the ticket and its resource again. Both should show `closed`. The application audit entry includes the ticket ID and status. The resolution stays out of that entry.

Then reproduce the bug from the video. In `ts/server.ts`, comment out the three lines that check `view.kind === 'elicit' && view.action !== 'accept'`, run `npm test` from `ts/` and check that the test fails on the repeated prompt. The test now stops at a second request, before the SDK reaches its retry limit. Restore those lines and confirm the test passes. In Python the SDK resolver handles decline and cancel for you: `case _:` in `close_ticket` is the equivalent, and removing it would make every non-accept answer fall through to nothing, so keep it.

**What if the client cannot display a form?** Try the Client without forms option in the [browser exercise](https://kinvecta.github.io/ai-training/sessions/a/playground/#ticket-form). Inspector 2.19.0 in CLI mode also lacks form support. Expect `-32021` and zero prompts. A decline takes one prompt.

## 4. Add a tool-list snapshot gate

A changed tool description should fail the build until someone reviews it, like a firewall rule change. Build that gate twice: as a shell diff you could run in CI, and as a test.

**Record a baseline.** Use the exact server files and SDK version you intend to test. After exercise 1 you should see three tools. The unmodified lab has two. Check the list before accepting either baseline.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/list --format json > tools.candidate.json &&
  python -m json.tool tools.candidate.json
```

Review each tool and its schemas. If the candidate is correct, save and commit the reviewed baseline. Keep an existing baseline until you have reviewed the changes.

```bash
python -m json.tool tools.candidate.json > tools.snapshot.json &&
  git add tools.snapshot.json
```

**Compare the next run.** This is the same check used in the example release workflow. A difference produces a diff and a nonzero exit status.

```bash
npx @modelcontextprotocol/inspector@2.19.0 --cli --protocol-era modern python server.py --method tools/list --format json |
  python -m json.tool | diff -u tools.snapshot.json - && echo "tool list unchanged"
```

**Test version.** Save the solution below as `test_snapshot.py` beside `test_server.py`. This version compares selected fields, so it uses a separate baseline. Generate it with `UPDATE_SNAPSHOT=1 python -m pytest -q -k tool_list_matches_snapshot`, review it and commit it with the test. Run `python -m pytest -q -k tool_list_matches_snapshot` without the variable to check it. A missing baseline must fail in CI.

Append `Training revision 2.` to the `get_ticket` docstring. Confirm that the comparison fails and identifies the changed description. Restore the original text and run the comparison again. A snapshot detects changes, even harmless ones. It takes a reviewer to decide whether they are appropriate.

<details>
<summary>Solution (test version)</summary>

```python
import json
import os
import pathlib
import pytest
from mcp import Client
from server import mcp

SNAPSHOT = pathlib.Path(__file__).parent / "tools.snapshot.pytest.json"


@pytest.fixture
def anyio_backend():
    return "asyncio"


def _tool_list_as_dict(tools):
    return sorted(
        (
            {
                "name": t.name,
                "description": t.description,
                "title": t.title,
                "inputSchema": t.input_schema,
                "outputSchema": t.output_schema,
                "annotations": t.annotations.model_dump(exclude_none=True) if t.annotations else None,
            }
            for t in tools
        ),
        key=lambda d: d["name"],
    )


@pytest.mark.anyio
async def test_tool_list_matches_snapshot():
    async with Client(mcp, raise_exceptions=True) as c:
        live = _tool_list_as_dict((await c.list_tools()).tools)
    if os.environ.get("UPDATE_SNAPSHOT") == "1" and not os.environ.get("CI"):
        SNAPSHOT.write_text(json.dumps(live, indent=2, sort_keys=True) + "\n")
    assert SNAPSHOT.is_file(), "Review and commit a tool snapshot first"
    assert live == json.loads(SNAPSHOT.read_text()), (
        "tools/list changed. If this is intended, review the diff before updating the snapshot."
    )
```

The snapshot covers the names, titles, descriptions, input and output schemas and annotations. It can catch a renamed field. A behavioral test still needs to check whether a lookup returns the right ticket.
</details>

## 5. Review a tool definition like a reviewer

No code for this one. Read `close_ticket` in both languages and answer:

1. Why does `confirm` not appear in the model's input schema, and what would go wrong if it did?
2. A reviewer proposes setting `destructiveHint` to false because staff can reopen a ticket. Does that argument fit the annotation?
3. Why can a 500-character limit help a reviewer without establishing that the note is trustworthy?
4. What does the audit entry prove? What evidence would you add for a real ticket service?

<details>
<summary>Suggested answers</summary>

1. The SDK receives the response from the client (Python `Resolve`, TypeScript `inputResponses`). Exposing it as a tool argument would let the caller supply it directly. A client response alone cannot establish that a human approved the request.
2. The [MCP schema](https://modelcontextprotocol.io/specification/2026-07-28/schema#toolannotations) reserves false for additive changes. Closing replaces a status, so both servers set the hint to true. A host still needs permission checks.
3. The limit bounds the amount of text on screen. A short note can still contain misleading instructions. Check the facts against the record.
4. The application records the ticket ID and new status without copying the resolution into the audit line. A real service should also record the verified actor, time, operation, prior version and outcome in a protected log. This example cannot establish who approved the change.
</details>

## 6. Stretch: run it over HTTP and prove the Host check

Open two terminals in the Python lab folder with its virtual environment active. In the first, run the service with its default access settings.

```bash
uvicorn app:app --host 127.0.0.1 --port 8000
```

In the second, predict what happens if the same client sends a different Origin or Host. Run the [three checks](check_http.py) that also run inside the container in CI.

```bash
python check_http.py
```

| Request | Expected result | What it establishes |
|---|---|---|
| Local `tools/list` | 200 and both ticket tools | The service can answer an MCP request. |
| Change only Origin | 403 | The server rejects an unapproved web origin under the [HTTP transport rules](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http). |
| Change only Host | 421 | The Python implementation rejects the unapproved host. |

These checks establish how the local service handles HTTP. They cannot identify the user or authorize a ticket change. Stop the server with Ctrl+C before using port 8000 for [Deep Dive B](../../Deep%20Dive%20B%20-%20DevSecOps%20Containers%2C%20Scanning%20and%20CI-CD/).
