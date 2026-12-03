import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "behavior_pack/manifest.json").read_text())
script = (ROOT / "behavior_pack/scripts/main.js").read_text()
assert manifest["format_version"] == 2
assert manifest["header"]["version"] == [0, 4, 2]
assert manifest["modules"][0]["version"] == [0, 4, 2]
assert manifest["modules"][0]["entry"] == "scripts/main.js"
assert (ROOT / "behavior_pack/scripts/main.js").is_file()
assert {d["module_name"] for d in manifest["dependencies"]} == {"@minecraft/server", "@minecraft/server-ui"}
assert "/\\\\s+" not in script, "Whitespace parser is over-escaped"
assert script.count(r"/\s+") == 2, "Expected both command parsing sites"
for command in ("!elarumi", "!qol", "!menu", "help", "nearby", "settings"):
    assert command in script, f"Missing command token: {command}"
print("Elarumi QoL manifest and command checks passed.")
