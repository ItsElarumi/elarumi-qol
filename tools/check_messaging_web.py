#!/usr/bin/env python3
"""Syntax-check the inline JavaScript in the Elarumi Messaging static client."""
from pathlib import Path
import re
import subprocess
import tempfile

html = Path("messaging/web/index.html").read_text(encoding="utf-8")
scripts = re.findall(r"<script(?:\\s[^>]*)?>([\\s\\S]*?)</script>", html, re.IGNORECASE)
if not scripts:
    raise SystemExit("No inline JavaScript block found in messaging/web/index.html")
with tempfile.NamedTemporaryFile("w", suffix=".js", encoding="utf-8") as handle:
    handle.write("\n;\n".join(scripts))
    handle.flush()
    subprocess.run(["node", "--check", handle.name], check=True)
print(f"Checked {len(scripts)} inline JavaScript block(s).")
