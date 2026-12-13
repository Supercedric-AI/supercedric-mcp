# Installing the Supercedric MCP server (for AI agents)

Cedric is a remote MCP server. There is nothing to clone, build or run locally: you only add one entry to the client's MCP settings.

- Endpoint: `https://supercedric.com/mcp/dashboard`
- Transport: Streamable HTTP
- Auth: a browser sign-in (OAuth 2.1 with PKCE). The user signs in with Google or a code by email. No key.

## Steps

1. Add this entry to the MCP settings file (for Cline: `cline_mcp_settings.json`), keeping any servers already there:

```json
{
  "mcpServers": {
    "supercedric": {
      "type": "streamableHttp",
      "url": "https://supercedric.com/mcp/dashboard",
      "disabled": false
    }
  }
}
```

2. Reload the MCP servers. The client opens the browser: the user signs in as they do at https://supercedric.com/dashboard and allows the assistant. Anyone can sign in.
3. Call the `whoami` tool. It names the signed-in person and the organisations they can open, and confirms the connection works.

## With an API key instead

Only when the user has an API key from the Cedric team and wants to change demos from code, or the client cannot open a browser. It is a second address with its own tools:

```json
{
  "mcpServers": {
    "supercedric-api": {
      "type": "streamableHttp",
      "url": "https://supercedric.com/mcp",
      "headers": {
        "Authorization": "Bearer REPLACE_WITH_THE_KEY"
      },
      "disabled": false
    }
  }
}
```

Ask the user for the key and never commit it to a repository. No key yet: they ask for one at https://supercedric.com/contact.

## If something fails

- `401` with "Connect your assistant to your Cedric dashboard first.": the sign-in has not happened or has run out. Start the sign-in again from the client.
- `401` with "A valid API key is required": that is the key address, `/mcp`. Send the key, or use `/mcp/dashboard`.
- `whoami` lists no organisation, and answers carry a `sample` field: the user is signed in and no demo is shared with their address, so the tools show an invented company. Say that it is a sample, and offer `request_demo`, which asks the Cedric team for a demo of their product.
- `request_change`, `request_demo` and `add_person` send an email: confirm with the user first.

Setup for other clients (Claude, ChatGPT, Cursor, VS Code, Devin, Codex, Gemini CLI, Antigravity): [docs/clients.md](docs/clients.md). All tools: [docs/tools.md](docs/tools.md).
