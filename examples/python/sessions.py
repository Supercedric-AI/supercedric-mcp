"""New leads from Cedric's sessions, over plain HTTP: every session since a
date, with the visitor's email (when the demo asks for one) and a summary.
Run it on a schedule and send each line on to your CRM.

    pip install -r requirements.txt
    CEDRIC_KEY=... python sessions.py 2026-12-01T00:00:00Z
"""

import os
import sys
from datetime import datetime, timedelta, timezone

import requests

BASE = os.environ.get("CEDRIC_URL", "https://supercedric.com")
since = sys.argv[1] if len(sys.argv) > 1 else (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%dT%H:%M:%SZ")

res = requests.get(
    f"{BASE}/api/v1/sessions",
    params={"since": since, "limit": 200},
    headers={"Authorization": f"Bearer {os.environ['CEDRIC_KEY']}"},
    timeout=30,
)
res.raise_for_status()

sessions = res.json()["sessions"]
print(f"{len(sessions)} sessions since {since}")
for s in sessions:
    who = s.get("visitor_email") or "no email"
    minutes = (s.get("duration_secs") or 0) / 60
    print(f"{s['started_at']}  {s['demo_name']}  {who}  {minutes:.1f} min, {s['screens_reached']} screens")
    if s.get("summary"):
        print(f"  {s['summary']}")
