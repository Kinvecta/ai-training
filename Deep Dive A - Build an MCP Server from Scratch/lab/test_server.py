import json

import pytest
from mcp import Client, MCPError
from mcp.types import ElicitResult

from server import mcp, TICKETS


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture
async def client():
    async with Client(mcp, raise_exceptions=True) as c:
        yield c


@pytest.mark.anyio
async def test_lists_tools_with_annotations(client: Client):
    tools = {t.name: t for t in (await client.list_tools()).tools}
    assert set(tools) == {"get_ticket", "close_ticket"}
    assert tools["get_ticket"].annotations.read_only_hint is True
    assert tools["get_ticket"].output_schema is not None
    close = tools["close_ticket"]
    assert close.annotations.read_only_hint is False
    assert close.annotations.destructive_hint is True
    assert "confirm" not in close.input_schema["properties"]
    print(tools["get_ticket"].input_schema)
    print(tools["get_ticket"].output_schema)


@pytest.mark.anyio
async def test_get_ticket(client: Client):
    r = await client.call_tool("get_ticket", {"ticket_id": "TCK-1001"})
    assert r.structured_content["status"] == "open"
    print(r)


@pytest.mark.anyio
async def test_bad_id_is_tool_error(client: Client):
    r = await client.call_tool("get_ticket", {"ticket_id": "1001; DROP TABLE"})
    assert r.is_error
    print(r.content[0].text)
    r = await client.call_tool("get_ticket", {"ticket_id": "TCK-9999"})
    assert r.is_error
    print(r.content[0].text)


@pytest.mark.anyio
async def test_resource_and_prompt(client: Client):
    res = await client.read_resource("tickets://TCK-1002")
    assert "Printer" in res.contents[0].text
    with pytest.raises(MCPError) as missing:
        await client.read_resource("tickets://TCK-9999")
    assert missing.value.code == -32602
    p = await client.get_prompt("triage_ticket", {"ticket_id": "TCK-1002"})
    assert "TCK-1002" in p.messages[0].content.text
    assert "Do not close" in p.messages[0].content.text
    with pytest.raises(MCPError) as invalid:
        await client.get_prompt("triage_ticket", {"ticket_id": "not a ticket ID"})
    assert invalid.value.code == -32602


@pytest.mark.anyio
@pytest.mark.parametrize("mode", ["auto", "legacy"])
async def test_close_requires_confirmation(mode, monkeypatch, caplog):
    """Only checked approval changes the status. A later decline must preserve it."""
    ticket_id = "TCK-1002"
    monkeypatch.setitem(TICKETS[ticket_id], "status", "open")
    arguments = {"ticket_id": ticket_id, "resolution": "Replaced toner · Se cambió el tóner"}
    caplog.set_level("INFO", logger="ticket-desk")
    if mode == "auto":
        # Missing client support is different from a person declining the form.
        async with Client(mcp, raise_exceptions=False) as unattended:
            with pytest.raises(MCPError) as missing:
                await unattended.call_tool("close_ticket", arguments)
            assert missing.value.code == -32021
            assert TICKETS[ticket_id]["status"] == "open"

    # Neither a malformed ID nor a well-formed but missing ticket should prompt.
    unexpected_prompts = []

    async def decline_unexpected(context, params):
        unexpected_prompts.append(params.message)
        return ElicitResult(action="decline")

    async with Client(mcp, mode=mode, elicitation_callback=decline_unexpected) as c:
        for invalid in ("TCK-102", "TCK-9999"):
            result = await c.call_tool("close_ticket", {**arguments, "ticket_id": invalid})
            assert result.is_error
            assert unexpected_prompts == []
            assert TICKETS[ticket_id]["status"] == "open"

    # One process, in order. The reply describes the attempt, the reads describe the record.
    cases = [
        (ElicitResult(action="decline"), "NOT closed", "open"),
        (ElicitResult(action="cancel"), "NOT closed", "open"),
        (ElicitResult(action="accept", content={"confirm": False}), "NOT closed", "open"),
        (ElicitResult(action="accept", content={"confirm": True}), "closed.", "closed"),
        (ElicitResult(action="decline"), "NOT closed", "closed"),
    ]
    for answer, reply, expected in cases:
        prompts = []

        async def respond(context, params):
            prompts.append(params.message)
            assert len(prompts) == 1, "the server asked again after a decision"
            return answer

        async with Client(mcp, mode=mode, elicitation_callback=respond) as c:
            result = await c.call_tool("close_ticket", arguments)
            assert len(prompts) == 1 and ticket_id in prompts[0]
            assert arguments["resolution"] in prompts[0]
            assert not result.is_error
            assert result.content[0].text.startswith(f"{ticket_id} {reply}")
            lookup = await c.call_tool("get_ticket", {"ticket_id": ticket_id})
            resource = await c.read_resource(f"tickets://{ticket_id}")
            tool_status = lookup.structured_content["status"]
            resource_status = json.loads(resource.contents[0].text)["status"]
            assert tool_status == expected
            assert resource_status == expected
            print(mode, answer.action, result.content[0].text,
                  f"get_ticket={tool_status} tickets://{ticket_id}={resource_status}")

    assert caplog.messages.count(f"AUDIT close_ticket {ticket_id} status=closed") == 1
    assert arguments["resolution"] not in caplog.text
