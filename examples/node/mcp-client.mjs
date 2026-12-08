// Connect to Cedric with the official MCP TypeScript SDK, list his tools,
// and call two of them.
//
//   npm install
//   CEDRIC_KEY=... node mcp-client.mjs

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const BASE = process.env.CEDRIC_URL ?? "https://supercedric.com";

const transport = new StreamableHTTPClientTransport(new URL(`${BASE}/mcp`), {
  requestInit: { headers: { Authorization: `Bearer ${process.env.CEDRIC_KEY}` } },
});

const client = new Client({ name: "my-agent", version: "1.0.0" });
await client.connect(transport);

const { tools } = await client.listTools();
console.log(`${tools.length} tools:`, tools.map((t) => t.name).join(", "));

// A tool answers with JSON, as text.
const call = async (name, args = {}) => {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content.map((c) => c.text).join("\n");
  if (result.isError) throw new Error(`${name}: ${text}`);
  return JSON.parse(text);
};

// Your demos, then last week's totals.
const { demos } = await call("list_demos");
for (const d of demos) console.log(`${d.name}: ${d.link} (${d.status})`);

const week = await call("get_insights", { days: 7 });
console.log(JSON.stringify(week, null, 2));

await client.close();
