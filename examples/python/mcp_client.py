"""Connect to Cedric with the official MCP Python SDK (2.x), list his tools, and call two of them.

    pip install -r requirements.txt
    CEDRIC_KEY=... python mcp_client.py
"""

import asyncio
import json
import os

from mcp import ClientSession
from mcp.client.streamable_http import create_mcp_http_client, streamable_http_client

BASE = os.environ.get("CEDRIC_URL", "https://supercedric.com")


async def call(session, name, args=None):
    """A tool answers with JSON, as text."""
    result = await session.call_tool(name, args or {})
    text = "\n".join(c.text for c in result.content if c.type == "text")
    if result.is_error:
        raise RuntimeError(f"{name}: {text}")
    return json.loads(text)


async def main():
    http = create_mcp_http_client(headers={"Authorization": f"Bearer {os.environ['CEDRIC_KEY']}"})
    async with http, streamable_http_client(f"{BASE}/mcp", http_client=http) as (read, write):
        async with ClientSession(read, write) as session:
            await session.initialize()

            tools = (await session.list_tools()).tools
            print(f"{len(tools)} tools:", ", ".join(t.name for t in tools))

            # Your demos, then last week's totals.
            for d in (await call(session, "list_demos"))["demos"]:
                print(f"{d['name']}: {d['link']} ({d['status']})")

            week = await call(session, "get_insights", {"days": 7})
            print(json.dumps(week, indent=2))


asyncio.run(main())
