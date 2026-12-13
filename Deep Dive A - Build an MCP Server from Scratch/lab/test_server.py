import json

import pytest
from mcp import Client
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
    assert "confirm" not in tools["close_ticket"].input_schema["properties"]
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
    p = await client.get_prompt("triage_ticket", {"ticket_id": "TCK-1002"})
    assert "TCK-1002" in p.messages[0].content.text
    assert "Do not close" in p.messages[0].content.text


@pytest.mark.anyio
@pytest.mark.parametrize("mode", ["auto", "legacy"])
async def test_close_requires_confirmation(mode, monkeypatch):
    """An unanswered or unchecked request must leave both views of the ticket open."""
    ticket_id = "TCK-1002"
    monkeypatch.setitem(TICKETS[ticket_id], "status", "open")
    arguments = {"ticket_id": ticket_id, "resolution": "Replaced toner"}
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

    cases = [
        (ElicitResult(action="decline"), "open"),
        (ElicitResult(action="cancel"), "open"),
        (ElicitResult(action="accept", content={"confirm": False}), "open"),
        (ElicitResult(action="accept", content={"confirm": True}), "closed"),
    ]
    for answer, expected in cases:
        prompts = []

        async def respond(context, params):
            prompts.append(params.message)
            assert len(prompts) == 1, "the server asked again after a decision"
            return answer

        async with Client(mcp, mode=mode, elicitation_callback=respond) as c:
            result = await c.call_tool("close_ticket", arguments)
            assert len(prompts) == 1 and ticket_id in prompts[0]
            assert not result.is_error
            assert ("NOT closed" in result.content[0].text) == (expected == "open")
            lookup = await c.call_tool("get_ticket", {"ticket_id": ticket_id})
            resource = await c.read_resource(f"tickets://{ticket_id}")
            assert lookup.structured_content["status"] == expected
            assert json.loads(resource.contents[0].text)["status"] == expected
            print(mode, answer.action, result.content[0].text)
