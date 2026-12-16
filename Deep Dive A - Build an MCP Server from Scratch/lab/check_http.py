"""Read-only checks for the Python lab's default loopback endpoint and container."""

import json
from http.client import HTTPConnection

VERSION = "2026-07-28"


def list_tools(**extra_headers):
    """Repeat the same MCP request with one changed HTTP header."""
    meta = {
        "io.modelcontextprotocol/protocolVersion": VERSION,
        "io.modelcontextprotocol/clientInfo": {"name": "lab-check", "version": "1.0.0"},
        "io.modelcontextprotocol/clientCapabilities": {},
    }
    payload = {
        "jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {"_meta": meta}
    }
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "MCP-Protocol-Version": VERSION,
        "Mcp-Method": payload["method"],
        **extra_headers,
    }
    connection = HTTPConnection("127.0.0.1", 8000, timeout=5)
    try:
        connection.request("POST", "/mcp", json.dumps(payload), headers)
        response = connection.getresponse()
        return response.status, response.read()
    finally:
        connection.close()


def main():
    status, body = list_tools()
    if status != 200:
        raise SystemExit(f"Expected 200 for the local client, received {status}")
    result = json.loads(body)
    if result.get("id") != 1 or "error" in result:
        raise SystemExit("Expected a successful response to request 1")
    tools = sorted(item["name"] for item in result["result"]["tools"])
    if not {"close_ticket", "get_ticket"}.issubset(tools):
        raise SystemExit(f"Expected both ticket tools, received {tools}")
    print(f"Local client → {status} · {', '.join(tools)}")

    for header, value, expected in (
        ("Origin", "https://untrusted.example", 403),
        ("Host", "untrusted.example", 421),
    ):
        status, _ = list_tools(**{header: value})
        if status != expected:
            raise SystemExit(f"Expected {expected} for an unapproved {header}, received {status}")
        print(f"Unapproved {header} → {status}")


if __name__ == "__main__":
    main()
