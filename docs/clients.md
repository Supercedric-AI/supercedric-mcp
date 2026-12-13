# Connect an MCP client to Cedric

Cedric is a remote MCP server. For you and your colleagues, it is one address:

```
https://supercedric.com/mcp/dashboard
```

Give your client that address and sign in once in your browser, as you do on the [dashboard](https://supercedric.com/dashboard): with Google, or with a code sent to your email. From then on the client acts as you, with what you can see and do on the dashboard and nothing more. Anyone can sign in. If Cedric does not present your product yet, the tools that read show you a sample organisation, an invented company, and the `request_demo` tool asks the Cedric team for a demo of yours.

Two ways in:

- **Sign in from the client (for everyone).** The client opens your browser, you allow it once, and it keeps a token that refreshes on its own. Nothing secret to paste. This is the address above, and every client below uses it.
- **API key (for developers and automations).** A second address, `https://supercedric.com/mcp`, takes your account's key in a header and can change your demos. See [API keys](#api-keys).

The tools of each: [tools.md](tools.md).

## Claude Code

```bash
claude mcp add --transport http supercedric https://supercedric.com/mcp/dashboard
```

Then run `/mcp`, pick `supercedric` and choose **Authenticate**. Your browser opens to sign in.

## Cursor

Add it in `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (this one):

```json
{
  "mcpServers": {
    "supercedric": {
      "url": "https://supercedric.com/mcp/dashboard"
    }
  }
}
```

Turn it on under **Customize** in the sidebar, and sign in when asked.

## VS Code

Run **MCP: Add Server** from the Command Palette, choose **HTTP (HTTP or Server-Sent Events)**, paste the address, name it `supercedric` and pick **Global**. Or write it in `~/.copilot/mcp-config.json`:

```json
{
  "mcpServers": {
    "supercedric": {
      "type": "http",
      "url": "https://supercedric.com/mcp/dashboard",
      "tools": ["*"]
    }
  }
}
```

VS Code asks you to sign in when the server starts. An older `.vscode/mcp.json` (with `servers` in place of `mcpServers`) still works for editor-managed servers, which VS Code says it will remove in February 2027.

## Claude

**Customize → Connectors → + Add → Add custom connector**, paste the address, click **Continue**, then **Add**, then **Connect** and sign in. It works on every plan; a Free account can have one custom connector. On a Team or Enterprise plan, an owner adds it first, under **Organization settings → Connectors**, and each member then clicks **Connect**.

## ChatGPT

On the web, open [chatgpt.com/plugins](https://chatgpt.com/plugins), click **+**, then **Add custom MCP server**. Name it, paste the address as the Server URL, keep **OAuth**, confirm, and click **Create as a plugin**. Custom MCP servers are for Business, Enterprise and Edu workspaces, where an admin or owner adds them.

## Codex CLI

```bash
codex mcp add supercedric --url https://supercedric.com/mcp/dashboard
codex mcp login supercedric
```

`codex mcp login` opens your browser.

## Gemini CLI

Install the Supercedric extension, which adds the server and a short guide for the model:

```bash
gemini extensions install https://github.com/Supercedric-AI/supercedric-mcp
```

Or add only the server:

```bash
gemini mcp add --transport http supercedric https://supercedric.com/mcp/dashboard
```

Then run `/mcp auth supercedric` to sign in.

Google replaced Gemini CLI with Antigravity CLI for unpaid and Google One accounts in June 2026. If that is you, use the next section.

## Antigravity

```bash
agy mcp add --type http supercedric https://supercedric.com/mcp/dashboard
```

Or in `~/.gemini/config/mcp_config.json`:

```json
{
  "mcpServers": {
    "supercedric": {
      "serverUrl": "https://supercedric.com/mcp/dashboard"
    }
  }
}
```

## Devin (formerly Windsurf)

Windsurf's documentation is now Devin Desktop's. Open **Customize** from the Agents window and click **MCPs**, or write it in `~/.config/devin/mcp_config.json` (on Windows, `%APPDATA%\devin\mcp_config.json`):

```json
{
  "mcpServers": {
    "supercedric": {
      "url": "https://supercedric.com/mcp/dashboard",
      "transport": "http"
    }
  }
}
```

Click **Authenticate** to sign in, or run `devin mcp login supercedric`.

## Any other client

Add Cedric as an HTTP MCP server with the address above (some clients call it a custom connector or an integration). Any client that speaks Streamable HTTP MCP with OAuth discovers the sign-in by itself. No browser? Use an API key.

## API keys

For a script, a scheduled job, or an agent that should change demos, use the second address with your account's key:

```
https://supercedric.com/mcp
```

Ask the Cedric team for a key through the [contact page](https://supercedric.com/contact). A key opens only your own account's demos and sessions, and works for this address and for the [HTTP API](api.md). Anyone holding it can change your demos: keep it in your own configuration, never in one shared with people outside your team. If one leaks, tell us and we replace it.

Claude Code:

```bash
claude mcp add --transport http supercedric-api \
  https://supercedric.com/mcp \
  --header "Authorization: Bearer $CEDRIC_KEY"
```

The same header works in any client that accepts custom headers, for example Cursor:

```json
{
  "mcpServers": {
    "supercedric-api": {
      "url": "https://supercedric.com/mcp",
      "headers": { "Authorization": "Bearer ${env:CEDRIC_KEY}" }
    }
  }
}
```

The two addresses can sit side by side under two names, as above. A key never opens `/mcp/dashboard`, and a dashboard sign-in never opens `/mcp`.

## What a connected assistant can reach

- **With a sign-in:** the organisations you are in, read on every call. Someone taken out of an organisation loses it in their assistant at the same moment. The assistant reads demos, usage, sessions, links and people; it can make a named link for a demo, send a request to the Cedric team and add a colleague; it cannot change a demo. In no organisation yet, it reads the sample organisation, where nothing can be changed or sent.
- **With a key:** your account's demos and sessions, to read and to change.

**Plugins** in your dashboard lists every assistant you connected, with a button to disconnect each.

## How the sign-in works

You don't need this to connect. It is for anyone building or debugging an MCP client. Cedric is a standard OAuth 2.1 authorization server, following the MCP authorization spec, so a compliant client connects with no manual setup:

1. The client calls `https://supercedric.com/mcp/dashboard` with no token and gets `401` with a `WWW-Authenticate` header pointing at the resource metadata.
2. It reads `/.well-known/oauth-protected-resource/mcp/dashboard`, which names this origin as the authorization server, then `/.well-known/oauth-authorization-server` for the endpoints.
3. It registers itself (Dynamic Client Registration, RFC 7591). Public clients only: PKCE, no client secret.
4. It sends you to the authorization endpoint with a PKCE S256 challenge. You sign in, and allow the assistant on Cedric's own page, which names the assistant and where it goes back to.
5. It exchanges the code and the PKCE verifier for an access token and a refresh token, then calls `tools/list` and `tools/call` with `Authorization: Bearer ...`.

| Endpoint | Purpose |
| --- | --- |
| `/.well-known/oauth-protected-resource/mcp/dashboard` | Resource metadata (RFC 9728) |
| `/.well-known/oauth-authorization-server` | Server metadata (RFC 8414) |
| `/oauth/register` | Dynamic client registration |
| `/oauth/authorize` | Authorize and allow |
| `/oauth/token` | Code exchange and refresh |

All endpoints are under `https://supercedric.com`. The one scope is `dashboard`. A client registers between 1 and 10 redirect URIs, each https, an app's own scheme, or http on the same machine. A code works once, for 10 minutes, with its verifier. An access token lasts an hour; a refresh replaces both tokens and keeps the connection for 30 more days.

The server itself is plain: one `POST` in, one JSON answer out, with no session to keep. It answers `initialize`, `ping`, `tools/list` and `tools/call`, and a batch of them, for protocol versions `2025-06-18`, `2025-03-26` and `2024-11-05`.

## Troubleshooting

- **`401` with "Connect your assistant to your Cedric dashboard first."** The client has no token yet, or the connection was disconnected or ran out. Sign in again from the client.
- **The answers are about a company you don't know, and carry a `sample` field.** You are signed in, and no demo is shared with your address yet, so you are shown the sample organisation. Ask a colleague who has access to add you (`add_person`), or ask for a demo of your product with `request_demo`.
- **"The sample organisation is only to read."** `request_change`, `add_person` and `create_link` need an organisation of your own. `request_demo` works without one.
- **"... has no parameter ..."** The tool does not take that parameter; the answer lists the ones it takes.
- **The assistant asks before `request_change`, `request_demo` or `add_person`.** By design: each sends an email, and the tools are labelled so.
- **"You can open several organisations: say which one (...)."** Name the organisation by its slug or exact name; the answer lists the slugs. A demo is named by its id or exact name.
- **A tool you saw on the dashboard address is missing on the key address, or the other way round.** They are two servers with their own tools: see [tools.md](tools.md).
- **`401` with "A valid API key is required".** That is the key address, `/mcp`. Send `Authorization: Bearer <key>`, or use `/mcp/dashboard` to sign in instead.
- **The connection stopped working after a while.** Access tokens last an hour and a compliant client refreshes on its own. A connection not used for 30 days ends: sign in again from the client.
- **You want to cut an assistant off.** **Plugins** in your dashboard, then **Disconnect** next to it.
- **Registration or sign-in fails.** Check the address is exactly `https://supercedric.com/mcp/dashboard`, with https, then check your client's own MCP docs.
