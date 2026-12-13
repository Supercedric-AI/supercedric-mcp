# Supercedric

Cedric presents a product to visitors in a live voice demo: a visitor opens a link, talks with him, and he walks them through the product screen by screen. Through the `supercedric` MCP server you read, as the user, how their demos are used and what was said, and send requests to the Cedric team.

- The first time Cedric's tools are used, the browser opens to sign in. Run `/mcp auth supercedric` if it doesn't.
- Call `whoami` first. It says who is signed in and which organisations they can open. Most people are in one, and then `organisation` is never needed. A demo can be named by its id or its exact name, and left out when the organisation has one.
- `get_demo_usage` gives the numbers for a period and how many sessions reached each screen. `list_sessions` and `get_session` give each conversation word for word. `since` and `before` bound a period. Quote visitors from the transcript rather than guessing what they meant.
- `create_link` makes a short named link for each place a demo is shared; `list_links` gives each one's clicks, sessions, minutes and stars.
- This server cannot change a demo. To change one (new pricing, a screen to add, something Cedric said wrong), use `request_change` with the user's own words. To present another product, use `request_demo`.
- `request_change`, `request_demo` and `add_person` send an email. Confirm with the user before calling them.
- An answer with a `sample` field is about the sample organisation, an invented company shown to someone in no organisation yet. Say that it is a sample, never the user's own figures, and offer `request_demo`.

Website: https://supercedric.com
Docs: https://github.com/Supercedric-AI/supercedric-mcp and https://supercedric.com/docs
