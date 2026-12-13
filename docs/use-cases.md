# What to do with Cedric from an assistant

Worked examples of an assistant (or a script) using Cedric's tools. Each one names the calls it makes; parameters are in [tools.md](tools.md).

Each example also says what it needs. **Sign-in** means the dashboard address, `https://supercedric.com/mcp/dashboard`, signed in as you. **API key** means `https://supercedric.com/mcp` with your account's key. How to connect either: [clients.md](clients.md).

In the examples, `organisation` and `demo` are left out: an assistant only needs them when you are in several organisations or have several demos.

## Which screen do visitors leave on?

You ask your assistant where people drop off. It reads how the demo was used over the last two weeks: sessions, minutes, the median session, and how many sessions reached each screen, and which pages it was used on.

```json
{ "name": "get_demo_usage", "arguments": { "days": 14 } }
```

The answer counts, for each screen of the demo, the sessions that got there, and how many got to the last one. The assistant can then open the sessions that stopped early and read why.

Needs: sign-in.

## Read me yesterday's sessions

The assistant lists the day's sessions, newest first, each with a one-line summary, then opens the ones worth reading.

```json
{ "name": "list_sessions", "arguments": { "since": "2026-12-09T00:00:00Z", "before": "2026-12-10T00:00:00Z" } }
{ "name": "get_session", "arguments": { "session": "ses_..." } }
```

`get_session` gives the conversation between the visitor and Cedric word for word, and the screens in the order the visitor saw them. Ask the assistant to quote visitors from it instead of paraphrasing.

Needs: sign-in.

## What do visitors ask about pricing?

No special tool: the assistant reads the sessions of the last month and collects every question about price, with the visitor's words and the session it came from. It is the kind of question the dashboard cannot answer and an assistant can.

```json
{ "name": "list_sessions", "arguments": { "limit": 100 } }
{ "name": "get_session", "arguments": { "session": "ses_..." } }
```

Needs: sign-in.

## Which place brings people?

You share one demo in a newsletter, an ad and your help centre. The assistant makes a short link for each, and later says what each one brought: clicks, sessions, minutes and stars.

```json
{ "name": "create_link", "arguments": { "name": "Weekly email" } }
{ "name": "list_links", "arguments": {} }
```

To know which person a session was, write them on the link you send (`?uid=`, `?email=`): see [know who used your demo](https://supercedric.com/docs/tracking). `list_sessions` then takes `visitor` for one person, and `source` for one link or campaign.

Needs: sign-in.

## Tell Cedric's team our Enterprise plan changed

You say it in your own words and the assistant sends it. The request reaches the Cedric team by email, from you, and the team answers by email.

```json
{ "name": "request_change", "arguments": {
    "text": "From 1 January the Enterprise plan starts at 20 seats, not 50. Cedric still says 50 on the pricing screen." } }
```

This sends an email, so most assistants show you the text and ask first.

Needs: sign-in.

## Ask for a demo of your product

Works for anyone who has signed in, in an organisation or in none yet. It is the first thing to do when Cedric does not present your product.

```json
{ "name": "request_demo", "arguments": {
    "website": "yourproduct.com",
    "text": "Show how a new user creates their first invoice. Visitors are freelancers. Sign-in is at app.yourproduct.com.",
    "call": true } }
```

`call` says you would like to talk about it first.

Needs: sign-in.

## Give a colleague access

```json
{ "name": "list_people", "arguments": {} }
{ "name": "add_person", "arguments": { "email": "sam@yourproduct.com" } }
```

They are told by email, sign in with that address, and see what you see. `list_people` also shows who was invited and has not signed in yet.

Needs: sign-in.

## Keep Cedric's answers current

Your pricing page changed. A script, or your coding agent as part of the same change, tells Cedric, so he does not quote last month's price in tomorrow's calls.

```json
{ "name": "add_knowledge", "arguments": {
    "demo": "Lumen tour",
    "text": "From 1 January the Team plan is 49 euros a seat a month." } }
```

Or have him read the public pages again, in place of what he knew:

```json
{ "name": "add_knowledge", "arguments": {
    "demo": "Lumen tour",
    "urls": ["https://yourproduct.com/pricing", "https://yourproduct.com/faq"],
    "replace": true } }
```

The same over HTTP, for a job with no agent: `POST /api/v1/demos/:demo/knowledge`, in [api.md](api.md#demos).

Needs: API key.

## New leads into your CRM

Set the demo to ask for a work email before the call (`ask_email`), then read the sessions since your last run on a schedule. Each session carries the email (`visitor_email`, typed by the visitor or given by the link you sent), how long the visitor stayed, how many screens they reached and a summary of what they wanted.

```json
{ "name": "update_demo", "arguments": { "demo": "Lumen tour", "ask_email": true } }
{ "name": "list_sessions", "arguments": { "demo": "Lumen tour", "since": "2026-12-01T00:00:00Z" } }
```

A complete script: [examples/node/sessions.mjs](../examples/node/sessions.mjs) and [examples/python/sessions.py](../examples/python/sessions.py).

Needs: API key.

## Mend what visitors ran into

Each finished session is read once for what went wrong: a question Cedric could not answer, something he got wrong, a visitor who got stuck. The agent takes the list, fixes what it can, and marks each one handled.

```json
{ "name": "list_findings", "arguments": { "demo": "Lumen tour" } }
{ "name": "add_knowledge", "arguments": {
    "demo": "Lumen tour",
    "text": "Invoices can be sent in French and German as well as English." } }
{ "name": "update_finding", "arguments": { "finding": "fnd_...", "handled": true } }
```

A handled finding is watched: if a later session runs into it again, it comes back.

Needs: API key.

## A Monday report

Totals for the week: calls, minutes, the median call, emails left, the stars visitors gave, the questions visitors asked, and for one demo how many reached each screen.

```json
{ "name": "get_insights", "arguments": { "demo": "Lumen tour", "days": 7 } }
```

Needs: API key. With a sign-in, `get_demo_usage` gives the same picture for one demo.

## Pause a demo during a release

```json
{ "name": "update_demo", "arguments": { "demo": "Lumen tour", "status": "paused" } }
{ "name": "update_demo", "arguments": { "demo": "Lumen tour", "status": "active" } }
```

`paused` stops new calls at once; `active` opens the demo again.

Needs: API key.
