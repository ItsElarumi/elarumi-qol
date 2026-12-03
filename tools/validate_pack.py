import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
manifest = json.loads((ROOT / "behavior_pack/manifest.json").read_text())
script = (ROOT / "behavior_pack/scripts/main.js").read_text()

assert manifest["format_version"] == 2
assert manifest["header"]["version"] == [0, 6, 2]
assert manifest["modules"][0]["version"] == [0, 6, 2]
assert manifest["modules"][0]["entry"] == "scripts/main.js"
assert (ROOT / "behavior_pack/scripts/main.js").is_file()
assert {d["module_name"] for d in manifest["dependencies"]} == {
    "@minecraft/server", "@minecraft/server-ui"
}
assert r"/\\s+" not in script, "Whitespace parser is over-escaped"
assert script.count(r"/\\s+") == 0
assert script.count(r"/\s+") == 2, "Expected both command parsing sites"
for feature in ("Last Death Coordinates", "entityDie", "DEATH_KEY", "showPlayerMenu", "compassDirection", "showCompassInHud", 'case "compass"', 'showPatchNotes', 'Patch Notes', 'case "updates"', 'OFFICIAL DOWNLOADS ONLY', 'github.com/ItsElarumi/elarumi-qol/releases'):
    assert feature in script, f"Missing v0.6.2 feature: {feature}"
print("Elarumi QoL v0.6.2 manifest, parser and feature checks passed.")
