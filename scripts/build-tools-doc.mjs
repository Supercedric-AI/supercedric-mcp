// Rebuild docs/tools.md from what the two servers answer to tools/list.
//
//   node scripts/build-tools-doc.mjs                       from scripts/tools.json
//   CEDRIC_KEY=... node scripts/build-tools-doc.mjs        asks /mcp again first
//   CEDRIC_TOKEN=... node scripts/build-tools-doc.mjs      asks /mcp/dashboard again first
//
// scripts/tools.json keeps the last answer of each server, so the page can be
// rebuilt with no credentials. CEDRIC_KEY is an account's API key; CEDRIC_TOKEN
// is an access token of a dashboard sign-in (your MCP client holds one once
// you have signed in). Each refreshes its own half of scripts/tools.json.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = process.env.CEDRIC_URL ?? "https://supercedric.com";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "..", "docs", "tools.md");
const KEPT = path.join(HERE, "tools.json");

// The tools of each server, in the order the page shows them.
const DASHBOARD = [
  ["Start here", ["whoami"]],
  ["Demos and how they are used", ["list_demos", "get_demo_usage"]],
  ["Sessions", ["list_sessions", "get_session"]],
  ["Links, one for each place", ["list_links", "create_link"]],
  ["Requests to the Cedric team", ["request_change", "request_demo"]],
  ["People", ["list_people", "add_person"]],
];

// Only what a customer's key is for. The server lists a few more tools, for
// setting up live demos and organisations, which the Cedric team does; they are
// left out of the page.
const KEY = [
  ["Start here", ["whoami"]],
  ["Demos", ["list_demos", "get_demo", "create_demo", "update_demo", "get_live_map"]],
  ["What Cedric knows, and pictures", ["add_knowledge", "add_image"]],
  ["Sessions and insights", ["list_sessions", "get_session", "get_insights"]],
  ["Findings", ["list_findings", "update_finding"]],
];

// These two take every field of a demo: the page names their own parameters
// and points at the list of fields.
const TAKES_DEMO_FIELDS = { create_demo: [], update_demo: ["status"] };

async function listTools(address, bearer) {
  const res = await fetch(BASE + address, {
    method: "POST",
    headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
  });
  if (!res.ok) throw new Error(`${address} answered ${res.status}: ${await res.text()}`);
  return (await res.json()).result.tools;
}

function firstSentence(text) {
  const m = /^(.*?[.!?])(?=\s+[A-Za-z(]|$)/s.exec(text.trim());
  return (m ? m[1] : text.trim()).replace(/\s+/g, " ");
}

// On the dashboard address, reaching outside means an email. On the key address
// it means a public page read into what Cedric knows: that is a change like any other.
function effect(tool, outsideIsEmail) {
  const a = tool.annotations ?? {};
  if (a.readOnlyHint) return "Reads";
  if (a.openWorldHint && outsideIsEmail) return "Sends an email";
  return a.destructiveHint ? "Changes" : "Adds";
}

function parameters(tool) {
  const names = Object.keys(tool.inputSchema?.properties ?? {});
  const required = tool.inputSchema?.required ?? [];
  if (!names.length) return "none";
  const show = (n) => (required.includes(n) ? `\`${n}\`` : `\`${n}\`?`);
  const own = TAKES_DEMO_FIELDS[tool.name];
  if (own) {
    const shown = names.filter((n) => required.includes(n) || own.includes(n));
    return [...shown.map(show), "any of the [demo fields](api.md#demo-fields)"].join(", ");
  }
  return [...names.filter((n) => required.includes(n)), ...names.filter((n) => !required.includes(n))].map(show).join(", ");
}

const cell = (s) => s.replace(/\|/g, "\\|");

function tables(groups, tools, { addUnlisted, outsideIsEmail }) {
  const byName = new Map(tools.map((t) => [t.name, t]));
  const listed = new Set(groups.flatMap(([, names]) => names));
  const all = [...groups];
  const unlisted = tools.filter((t) => !listed.has(t.name)).map((t) => t.name);
  if (addUnlisted && unlisted.length) all.push(["Other", unlisted]);
  const out = [];
  let count = 0;
  for (const [title, names] of all) {
    const rows = names.map((n) => byName.get(n)).filter(Boolean);
    for (const n of names) if (!byName.has(n)) console.warn(`The server no longer lists ${n}.`);
    if (!rows.length) continue;
    count += rows.length;
    out.push(`### ${title}`, "", "| Tool | What it does | Effect | Parameters |", "| --- | --- | --- | --- |");
    for (const t of rows) out.push(`| \`${t.name}\` | ${cell(firstSentence(t.description))} | ${effect(t, outsideIsEmail)} | ${parameters(t)} |`);
    out.push("");
  }
  return { text: out.join("\n"), count };
}

const lists = JSON.parse(readFileSync(KEPT, "utf8"));
const { CEDRIC_TOKEN, CEDRIC_KEY } = process.env;
if (CEDRIC_TOKEN) lists.dashboard = await listTools("/mcp/dashboard", CEDRIC_TOKEN);
if (CEDRIC_KEY) {
  // Kept and shown: only the tools a customer's key is for.
  const shown = new Set(KEY.flatMap(([, names]) => names));
  lists.key = (await listTools("/mcp", CEDRIC_KEY)).filter((t) => shown.has(t.name));
}
if (CEDRIC_TOKEN || CEDRIC_KEY) writeFileSync(KEPT, JSON.stringify(lists, null, 2) + "\n");

const dashboard = tables(DASHBOARD, lists.dashboard, { addUnlisted: true, outsideIsEmail: true });
const key = tables(KEY, lists.key, { addUnlisted: false, outsideIsEmail: false });

const page = `# Supercedric MCP tools

Cedric has two MCP addresses, each with its own tools. Most people want the first: it is the dashboard, from your assistant.

| Address | Who it is for | Sign-in | Tools |
| --- | --- | --- | --- |
| \`https://supercedric.com/mcp/dashboard\` | Everyone in your organisation | Your dashboard account, in a browser window | ${dashboard.count} |
| \`https://supercedric.com/mcp\` | Whoever holds the account's API key | The key, in a header | ${key.count} |

Parameters marked \`?\` are optional. \`tools/list\` returns each tool's complete input schema.

**Effect** comes from each tool's labels in \`tools/list\`: **Reads** changes nothing, **Adds** makes something new and takes nothing away, **Changes** can replace what was there, **Sends an email** reaches a person outside the conversation, so most assistants ask before using it.

A tool that cannot do what was asked answers with one readable sentence and \`isError: true\`. A parameter the tool does not have is refused by name, with the ones it takes.

Generated by \`scripts/build-tools-doc.mjs\` from each server's \`tools/list\`, whose last answers are kept whole, with every input schema, in [scripts/tools.json](../scripts/tools.json).

## Your dashboard

\`https://supercedric.com/mcp/dashboard\`, signed in as a person. The assistant sees what that person sees on the dashboard and nothing more: their organisations only, and nothing that changes a demo. An organisation is named by its slug or exact name, a demo by its id or exact name, and either can be left out when there is only one.

Someone in no organisation yet is shown a sample organisation, an invented company, by the tools that read. Each such answer has a \`sample\` field saying so. Anyone can look at it by naming \`sample\` as the organisation; nothing can be changed or sent in it.

${dashboard.text}
## Your API key

\`https://supercedric.com/mcp\`, with \`Authorization: Bearer <key>\`. The same operations as the [API](api.md), as tools: the key opens only your own account's demos and sessions, and it can change them. A demo is named by its id or its exact name.

${key.text}
The key's server also lists a few tools for setting up live demos and organisations, which the Cedric team does for you. They are left out here.

How to connect either address: [clients.md](clients.md). Worked examples: [use-cases.md](use-cases.md).
`;

writeFileSync(OUT, page);
console.log(`docs/tools.md: ${dashboard.count} dashboard tools, ${key.count} key tools`);
