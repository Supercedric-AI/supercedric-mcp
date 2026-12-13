<p align="center">
  <a href="https://supercedric.com"><img src="assets/supercedric-logo.png" width="96" height="96" alt="Cedric"></a>
</p>

<h1 align="center">Supercedric MCP</h1>

<p align="center">
  Cedric demos your product live, by voice. This is how your AI assistant reads what happened.<br>
  <a href="https://supercedric.com">Website</a> ·
  <a href="docs/clients.md">Connect a client</a> ·
  <a href="docs/tools.md">Tools</a> ·
  <a href="docs/use-cases.md">Use cases</a> ·
  <a href="docs/api.md">API</a> ·
  <a href="https://supercedric.com/demo">Talk to Cedric</a>
</p>

[Cedric](https://supercedric.com) is an AI agent that demos, onboards and trains on any software. He learns a real product, uses it live on screen and explains each step by voice: a visitor opens a link, talks with him, and he [walks them through the product](https://supercedric.com/how-it-works) and answers their questions. You can [try one now](https://supercedric.com/demo).

This repo is how you reach Cedric from an AI assistant or from code. He is a remote MCP server, so Claude Code, Cursor, VS Code, Claude, ChatGPT, Codex CLI, Gemini CLI, Devin or your own agent can ask how your demos are used, read each session word for word, see where visitors went, make a link for each place you share a demo, and send a request to the Cedric team. With an API key, an agent can also keep what Cedric knows current and change a demo.

| | |
| --- | --- |
| **Endpoint** | `https://supercedric.com/mcp/dashboard` |
| **Transport** | Streamable HTTP |
| **Auth** | Sign in once in the browser (OAuth 2.1 with PKCE, nothing to paste) |
| **Account** | Anyone can sign in at [supercedric.com/dashboard](https://supercedric.com/dashboard), with Google or a code by email |
| **For developers** | A second address, `https://supercedric.com/mcp`, takes an API key: see [the two addresses](#the-two-addresses) |

## Quick start

Claude Code:

```bash
claude mcp add --transport http supercedric https://supercedric.com/mcp/dashboard
# then run /mcp, pick supercedric, and choose Authenticate
```

Cursor (`~/.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "supercedric": { "url": "https://supercedric.com/mcp/dashboard" }
  }
}
```

VS Code: run **MCP: Add Server** from the Command Palette, choose **HTTP**, and paste `https://supercedric.com/mcp/dashboard`.

Kiro, in one click:

[![Add to Kiro](https://kiro.dev/images/add-to-kiro.svg)](https://kiro.dev/launch/mcp/add?name=supercedric&config=%7B%22url%22%3A%22https%3A%2F%2Fsupercedric.com%2Fmcp%2Fdashboard%22%2C%22disabled%22%3Afalse%2C%22autoApprove%22%3A%5B%5D%7D)

Claude, ChatGPT, Codex CLI, Gemini CLI, Antigravity, Devin (formerly Windsurf) and API keys: see **[docs/clients.md](docs/clients.md)**.

Once connected, call `whoami`. It says who is signed in and which organisations they can open. No demo of your product yet? The tools that read show you a sample organisation, an invented company, so you can see what they answer, and `request_demo` asks the Cedric team for a demo of your own.

## The two addresses

| Address | Who it is for | Sign-in | What it can do |
| --- | --- | --- | --- |
| `https://supercedric.com/mcp/dashboard` | Everyone in your organisation | Your dashboard account, in a browser window. No key. | What you see on the dashboard: demos, usage, sessions, links, people, and requests to the Cedric team. It cannot change a demo. |
| `https://supercedric.com/mcp` | Developers and automations | The account's API key, in a header | The operations of the [API](docs/api.md) as tools: read sessions, insights and findings, and change your demos. |

Most people want the first one. A key never opens `/mcp/dashboard`, and a dashboard sign-in never opens `/mcp`.

## What your assistant can do with Cedric

On your dashboard (`/mcp/dashboard`), all eleven [tools](docs/tools.md#your-dashboard):

| Area | Tools |
| --- | --- |
| Who is signed in | `whoami` |
| Demos and how they are used | `list_demos`, `get_demo_usage` |
| Sessions, word for word | `list_sessions`, `get_session` |
| A link for each place you share a demo | `list_links`, `create_link` |
| Requests to the Cedric team | `request_change`, `request_demo` |
| People | `list_people`, `add_person` |

With your API key (`/mcp`), thirteen [tools](docs/tools.md#your-api-key):

| Area | Tools |
| --- | --- |
| Account | `whoami` |
| Demos | `list_demos`, `get_demo`, `create_demo`, `update_demo`, `get_live_map` |
| What Cedric knows, and pictures | `add_knowledge`, `add_image` |
| Sessions and insights | `list_sessions`, `get_session`, `get_insights` |
| What visitors ran into | `list_findings`, `update_finding` |

Every tool has a title, and says in `tools/list` whether it only reads, adds, or can replace what was there (`readOnlyHint`, `destructiveHint`), so your client can tell before calling. `request_change`, `request_demo` and `add_person` send an email, and are labelled as reaching outside, so most assistants ask before using them.

## What people do with it

- **"Which screen do visitors leave on?"** `get_demo_usage` gives how many sessions reached each screen of the demo, so the assistant can point at the step where people stop.
- **"Read me yesterday's sessions."** `list_sessions` gives each one's summary; `get_session` gives the conversation word for word, so the assistant quotes visitors instead of guessing.
- **"Make me a link for the weekly email."** `create_link` gives a short link to the demo under that name; `list_links` says how many people each one brought.
- **"Tell Cedric's team our Enterprise plan changed."** `request_change` sends it in your words. The team answers by email.
- **"Get us a demo of our other product."** `request_demo` takes its website and what Cedric should show.
- **Keep Cedric's answers current.** When the pricing page changes, a script calls `add_knowledge` with your API key and Cedric answers from the new page.
- **New leads into your CRM.** A scheduled job reads `list_sessions` since its last run and sends each email and summary on.
- **Mend what visitors ran into.** `list_findings` lists the questions Cedric could not answer; add the answer with `add_knowledge`, then mark the finding handled with `update_finding`.

More, with the calls spelled out: **[docs/use-cases.md](docs/use-cases.md)**.

## Use it from code

The official MCP SDKs connect to `https://supercedric.com/mcp` with an API key. Ask the Cedric team for one through the [contact page](https://supercedric.com/contact).

TypeScript ([examples/node/mcp-client.mjs](examples/node/mcp-client.mjs)):

```js
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const transport = new StreamableHTTPClientTransport(
  new URL("https://supercedric.com/mcp"),
  { requestInit: { headers: { Authorization: `Bearer ${process.env.CEDRIC_KEY}` } } },
);
const client = new Client({ name: "my-agent", version: "1.0.0" });
await client.connect(transport);

const { tools } = await client.listTools();
const result = await client.callTool({ name: "get_insights", arguments: { days: 7 } });
```

Python ([examples/python/mcp_client.py](examples/python/mcp_client.py)):

```python
from mcp import ClientSession
from mcp.client.streamable_http import create_mcp_http_client, streamable_http_client

http = create_mcp_http_client(headers={"Authorization": f"Bearer {key}"})
async with http, streamable_http_client("https://supercedric.com/mcp", http_client=http) as (read, write):
    async with ClientSession(read, write) as session:
        await session.initialize()
        result = await session.call_tool("get_insights", {"days": 7})
```

No agent of your own? The same operations are plain HTTP ([examples/node/sessions.mjs](examples/node/sessions.mjs), [examples/python/sessions.py](examples/python/sessions.py), [examples/curl/supercedric.sh](examples/curl/supercedric.sh)):

```bash
curl "https://supercedric.com/api/v1/sessions?since=2026-12-01T00:00:00Z" \
  -H "Authorization: Bearer $CEDRIC_KEY"
```

Requests, fields and limits: **[docs/api.md](docs/api.md)**.

## Try it on Glama

[![Supercedric MCP connector](https://glama.ai/mcp/connectors/io.github.Supercedric-AI/supercedric/badges/score.svg)](https://glama.ai/mcp/connectors/io.github.Supercedric-AI/supercedric)

The server is listed as a [Glama connector](https://glama.ai/mcp/connectors/io.github.Supercedric-AI/supercedric). There you can browse its tools, see its quality score, and try it online with the [MCP Inspector](https://glama.ai/mcp/inspector) before adding it to your assistant.

## In this repo

```
docs/clients.md              setup for every MCP client, API keys, how the sign-in works
docs/tools.md                every tool of both addresses, with its parameters
docs/use-cases.md            worked examples of what to ask and what to build
docs/api.md                  the MCP addresses, the HTTP API, fields and limits
examples/node/               MCP SDK client and a sessions reader (TypeScript SDK)
examples/python/             MCP SDK client and a sessions reader (Python SDK)
examples/curl/supercedric.sh the MCP tools and the API from the shell
scripts/tools.json           both servers' tools/list, whole, with every input schema
scripts/build-tools-doc.mjs  rebuilds docs/tools.md from it, or from the servers
server.json                  the MCP Registry entry
llms-install.md              install steps written for an AI agent
```

## Links

- Website: [Cedric, the AI agent that demos, onboards and trains on any software](https://supercedric.com)
- Talk to him: [the live demo](https://supercedric.com/demo), and [every public demo](https://supercedric.com/demos)
- [How it works](https://supercedric.com/how-it-works)
- Developer docs: [supercedric.com/docs](https://supercedric.com/docs)
  - [API reference](https://supercedric.com/docs/api)
  - [AI assistants (MCP)](https://supercedric.com/docs/mcp)
  - [Embed a demo on your site](https://supercedric.com/docs/embed)
  - [Know who used your demo](https://supercedric.com/docs/tracking)
  - [Live sandbox demos](https://supercedric.com/docs/sandbox)
- Dashboard: [supercedric.com/dashboard](https://supercedric.com/dashboard)
- Blog: [supercedric.com/blog](https://supercedric.com/blog)
- Privacy: [supercedric.com/privacy](https://supercedric.com/privacy)
- Contact: [supercedric.com/contact](https://supercedric.com/contact)

Cedric is operated by SFF S26 AG, Zurich, Switzerland. The examples and docs in this repo are MIT licensed; the Cedric service itself is not open source.
