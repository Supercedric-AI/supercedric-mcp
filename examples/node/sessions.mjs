// New leads from Cedric's sessions, over plain HTTP: every session since a
// date, with the visitor's email (when the demo asks for one) and a summary.
// Run it on a schedule and send each line on to your CRM.
//
//   CEDRIC_KEY=... node sessions.mjs 2026-12-01T00:00:00Z

const BASE = process.env.CEDRIC_URL ?? "https://supercedric.com";
const since = process.argv[2] ?? new Date(Date.now() - 24 * 3600 * 1000).toISOString();

const res = await fetch(`${BASE}/api/v1/sessions?since=${encodeURIComponent(since)}&limit=200`, {
  headers: { Authorization: `Bearer ${process.env.CEDRIC_KEY}` },
});
if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);

const { sessions } = await res.json();
console.log(`${sessions.length} sessions since ${since}`);
for (const s of sessions) {
  const who = s.visitor_email ?? "no email";
  const minutes = ((s.duration_secs ?? 0) / 60).toFixed(1);
  console.log(`${s.started_at}  ${s.demo_name}  ${who}  ${minutes} min, ${s.screens_reached} screens`);
  if (s.summary) console.log(`  ${s.summary}`);
}
