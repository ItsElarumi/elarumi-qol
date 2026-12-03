#!/usr/bin/env python3
"""Validate the static messaging page references external assets and check its JavaScript."""
from pathlib import Path
import subprocess

html = Path("messaging/web/index.html").read_text(encoding="utf-8")
if "<script>" in html or "<style>" in html:
    raise SystemExit("Inline script/style is not allowed; keep assets external for the CSP.")
for asset in ("/app.js", "/style.css"):
    if asset not in html:
        raise SystemExit(f"Missing asset reference: {asset}")
script = Path("messaging/web/app.js")
if not script.is_file():
    raise SystemExit("Missing messaging/web/app.js")
subprocess.run(["node", "--check", str(script)], check=True)
print("Messaging HTML asset references and JavaScript syntax passed.")
