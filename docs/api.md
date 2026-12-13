# Cedric from code

Reach Cedric from scripts, scheduled jobs and your own agents. The full reference, kept current with the service, is at [supercedric.com/docs](https://supercedric.com/docs); this page is the short version, with what an agent needs.

Base address: `https://supercedric.com`

| Address | What it is | Takes |
| --- | --- | --- |
| `POST /mcp/dashboard` | MCP server: your organisation's dashboard, as a person | A browser sign-in |
| `POST /mcp` | MCP server: the operations below, as tools | An API key |
| `/api/v1/...` | The same operations as plain HTTP and JSON | An API key |

## Authentication

- **Sign in from your assistant (OAuth 2.1 with PKCE).** Any MCP client given `https://supercedric.com/mcp/dashboard` discovers the sign-in by itself: it registers, opens your browser, you allow it once, and it keeps a token that refreshes quietly. The assistant then acts as you, with what you can open on the dashboard. Details in [clients.md](clients.md#how-the-sign-in-works).
- **API keys.** For scripts, scheduled jobs and agents with no browser, and the way into `/mcp` and `/api/v1`. Ask the Cedric team for one through the [contact page](https://supercedric.com/contact). A key opens only your own account's demos and sessions. Keep it on your server: anyone holding it can change your demos. If one leaks, tell us and we replace it.

```
Authorization: Bearer YOUR_KEY
```

A key never opens `/mcp/dashboard`, and a dashboard sign-in never opens `/mcp` or `/api/v1`.

## MCP: Cedric's tools for your agent

Both MCP addresses speak standard MCP over Streamable HTTP: `initialize`, `tools/list`, `tools/call`. Each request is one `POST` and each answer is plain JSON; there is no session to keep. The tools of each address are in [tools.md](tools.md).

List the tools:

```bash
curl -X POST https://supercedric.com/mcp \
  -H "Authorization: Bearer $CEDRIC_KEY" \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc": "2.0", "id": 1, "method": "tools/list"}'
```

Call one:

```bash
curl -X POST https://supercedric.com/mcp \
  -H "Authorization: Bearer $CEDRIC_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0", "id": 2, "method": "tools/call",
    "params": { "name": "get_insights", "arguments": { "days": 7 } }
  }'
```

A tool's answer is JSON, as text, in `result.content[0].text`. A tool that cannot do what was asked answers with one readable sentence and `isError: true`.

With the official MCP SDKs, see [examples/node/mcp-client.mjs](../examples/node/mcp-client.mjs) and [examples/python/mcp_client.py](../examples/python/mcp_client.py).

Every tool has a `title` in `tools/list`, and labels: `readOnlyHint` when it only reads, `destructiveHint` when it can replace what was there. A parameter the tool does not have is refused by name, never dropped. On the dashboard address, the three tools that send an email (`request_change`, `request_demo`, `add_person`) carry `openWorldHint`.

## The HTTP API

The same operations as the key's MCP tools, at `https://supercedric.com/api/v1`. Answers are JSON. A refused request answers with a status and one readable sentence, such as `{"error": "max_minutes must be a whole number from 1 to 20"}`.

| Status | Meaning |
| --- | --- |
| 200, 201 | Done. 201 when something was created. |
| 400 | The request is not valid. |
| 401 | The key is missing or not valid. |
| 404 | No demo, session or finding with that id in your account. |

Wherever a demo is asked for (`:demo`, `?demo=`), its id or its exact name works.

### Demos

| Request | MCP tool | What it does |
| --- | --- | --- |
| `GET /api/v1/me` | `whoami` | Your account's name and its limits. |
| `GET /api/v1/demos` | `list_demos` | Your demos: id, name, product, status, link, number of screens, language, longest call. `?archived=1` includes archived ones. |
| `GET /api/v1/demos/:demo` | `get_demo` | One demo in full, with its link, preview link and embed snippet. `?knowledge=1` adds what Cedric knows. |
| `POST /api/v1/demos` | `create_demo` | Create a demo from the [fields below](#demo-fields). Most teams leave this to the Cedric team. |
| `PATCH /api/v1/demos/:demo` | `update_demo` | Change any field; send only what changes. `status` takes `active`, `paused` (stops new calls at once) or `archived`. |
| `POST /api/v1/demos/:demo/knowledge` | `add_knowledge` | Add to what Cedric knows: `text`, `urls` (public pages to read, up to 8), or both. `"replace": true` replaces it all. |
| `POST /api/v1/images` | `add_image` | Store a picture for a screen (PNG, JPEG or WebP, 1.5 MB at most; the file as the body over HTTP, as base64 in the tool). Answers with its `url`. |
| `GET /api/v1/demos/:demo/map` | `get_live_map` | The map of a live sandbox demo. |

Keep Cedric's answers current when your pricing page or help centre changes:

```bash
curl -X POST https://supercedric.com/api/v1/demos/YOUR_DEMO/knowledge \
  -H "Authorization: Bearer $CEDRIC_KEY" -H "Content-Type: application/json" \
  -d '{"text": "From 1 January the Team plan is 49 euros a seat a month."}'
```

Or have him read the pages again, in place of what he knew:

```bash
curl -X POST https://supercedric.com/api/v1/demos/YOUR_DEMO/knowledge \
  -H "Authorization: Bearer $CEDRIC_KEY" -H "Content-Type: application/json" \
  -d '{"urls": ["https://yourproduct.com/pricing", "https://yourproduct.com/faq"], "replace": true}'
```

Pause a demo:

```bash
curl -X PATCH https://supercedric.com/api/v1/demos/YOUR_DEMO \
  -H "Authorization: Bearer $CEDRIC_KEY" -H "Content-Type: application/json" \
  -d '{"status": "paused"}'
```

### Demo fields

All optional on a change. On a change, `screens` and `links` replace the whole list.

| Field | What it is |
| --- | --- |
| `name` | Your own label for the demo. |
| `product` | What is presented, the way Cedric says it: "Lumen, an invoicing app for freelancers". |
| `audience` | Who the visitors are and what they care about. |
| `goal` | What a good call achieves: "they understand the three plans and book a call". |
| `opening` | What Cedric says first. |
| `knowledge` | Everything Cedric may answer from, as plain text, up to 60,000 characters. A visitor could read it, so put nothing private in it. |
| `knowledge_urls` | On creation: public pages to read into the knowledge, up to 8. |
| `links` | Pages Cedric can hand over as a card to click (pricing, sign up, help centre): `[{"label", "url"}]`, up to 30. |
| `screens` | For a snapshot demo: the recorded screens, in order, up to 60. The Cedric team builds these for you. |
| `sandbox` | For a live sandbox demo: where your product opens and what Cedric may do there. See [live sandbox demos](https://supercedric.com/docs/sandbox). |
| `language` | The language Cedric starts in, such as `en`, `fr` or `de` (32 in all). Visitors can switch during the call. |
| `max_minutes` | Longest call, 1 to 20 minutes. Default 8. |
| `max_sessions_per_day` | Calls a day on this demo, up to 500. Default 50. |
| `ask_email` | Ask the visitor for a work email before the call starts. |
| `headline`, `presenter` | The start card's line, and another name for the presenter if you want one (the voice stays the same). |
| `theme` | `dark` for a dark page. |
| `layout` | Kept for older settings; it changes nothing. |
| `cta_label`, `cta_url` | The button shown when the call ends, such as "Book a call", and where it goes. |
| `qualify` | Qualifying questions: what Cedric learns during the demo before a call with your team is offered. `{"questions", "ready_when", "ready_link", "other_link"}`: 1 to 5 questions, the rule for ready in plain words ("Monthly revenue of $50,000 or more"), the label of the link ready buyers are shown, and of the link everyone else is pointed to. Both are labels of the demo's `links`. `null` switches it off. The Cedric team sets these with you. |
| `slug` | A readable link, `/d/your-product`. Left out on a new demo, it is made from the demo's name; an empty one leaves only the private token link, which always works. |

`tools/list` on `/mcp` returns the complete schema of every field, including a screen's parts.

### Sessions and insights

Every call is a session: when it started, how long it ran, what was said, and a short summary.

| Request | MCP tool | What it does |
| --- | --- | --- |
| `GET /api/v1/sessions` | `list_sessions` | Newest first. `?demo=` for one demo, `?limit=` for how many (200 at most), `?since=` and `?before=` for a period (such as `2026-12-01T00:00:00Z`), `?visitor=` for one visitor (the `uid` or email their link gave), `?source=` for one `utm_source`. Each has its `id`, `demo_id`, `demo_name`, `status`, `started_at`, `duration_secs`, `visitor_email` when one was asked for or given, `screens_reached`, `summary`, `rating`, `device` and `country`, and what its link said: `visitor`, `source` and `page` ([know who used it](https://supercedric.com/docs/tracking)). On a demo with qualifying questions, also `ready` and `answers`. When the visitor booked a call in the calendar, `booked_at`. |
| `GET /api/v1/sessions/:session` | `get_session` | One session in full, with the conversation word for word. |
| `GET /api/v1/insights` | `get_insights` | Totals over a period: sessions started and completed, minutes, average and median length, emails left on the start card, stars, and on a demo with qualifying questions how many sessions were asked them (`qualifying`) and how many were offered a call (`ready`). `?demo=` and `?days=`. |

New leads into your CRM: ask the demo for an email (`ask_email`), then read the sessions since your last run on a schedule, and send each email and summary on. See [examples/node/sessions.mjs](../examples/node/sessions.mjs).

```bash
curl "https://supercedric.com/api/v1/sessions?demo=YOUR_DEMO&since=2026-12-01T00:00:00Z" \
  -H "Authorization: Bearer $CEDRIC_KEY"
```

### Findings

Each finished session is read for what the visitor ran into: a question Cedric could not answer, a step that confused them.

| Request | MCP tool | What it does |
| --- | --- | --- |
| `GET /api/v1/findings` | `list_findings` | The findings to deal with first, and per demo how many sessions ran into something. `?demo=`; `?handled=1` includes the ones dealt with. |
| `PATCH /api/v1/findings/:finding` | `update_finding` | `{"handled": true}` once you have mended it (if a later session runs into it, it comes back); `{"merge_into": "other id"}` when two findings are one. |

## Limits

| What | Limit |
| --- | --- |
| Screens in a snapshot demo | 60 |
| What Cedric knows | 60,000 characters |
| Public pages read in one request | 8 |
| Pages Cedric can hand over | 30 |
| Longest call | 1 to 20 minutes, default 8 |
| Calls a day on one demo | up to 500, default 50 |
| A picture | 1.5 MB |
| Sessions in one list | 200 |

## Not here

- **Putting a demo on your website** needs no key: one script tag, with the demo's link. See [embed a demo on your site](https://supercedric.com/docs/embed).
- **Saying who each visitor is** needs no key either: write it on the demo's link or on the embed. See [know who used your demo](https://supercedric.com/docs/tracking).
- **Nothing is sent to your system as it happens.** Read sessions on a schedule instead. If you need it pushed, [tell us](https://supercedric.com/contact) what and where.

Questions or a missing endpoint? [supercedric.com/contact](https://supercedric.com/contact).
