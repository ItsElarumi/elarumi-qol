# Elarumi QoL — ES-001

**Version:** 0.2.0  
**Platform:** Minecraft Bedrock Edition  
**Type:** Behavior pack with JavaScript Script API

Elarumi QoL is an independent, vanilla-inspired utility add-on. It provides player information, a configurable coordinates HUD, an inventory overview, player utilities and read-only world information.

It is not affiliated with, endorsed by, or sponsored by Mojang or Microsoft.

## Features in 0.2.0

- Chat command `!elarumi` opens the main menu.
- Player information: name, dimension, coordinates, online player count and rotation.
- Inventory overview: occupied slots, item-type count and largest item totals.
- Player utilities: show coordinates in chat and open inventory overview.
- World information: current dimension, online players, world time and day.
- Per-world settings stored in world dynamic properties.
- Toggles for coordinates HUD, welcome message, dimension label and inventory overview.
- Coordinates action bar updates once per second.

## Safety and scope

This version is informational and read-only. It does not move, delete, create or duplicate items; teleport players; or change time, weather, difficulty, game mode or world rules.

The add-on uses the stable `@minecraft/server` and `@minecraft/server-ui` module dependencies declared in `manifest.json`. Its minimum engine version is declared as 1.21.80. If your installed Bedrock version is older or reports an unsupported dependency, update Minecraft or use a compatible API build before testing.

## Install the .mcpack

1. Close Minecraft.
2. Double-click `Elarumi-QoL-0.2.0.mcpack`.
3. Let Minecraft import the pack.
4. Create a new test world (Creative is recommended).
5. Open **Behavior Packs → My Packs**.
6. Activate **Elarumi QoL**.
7. Enter the world and type `!elarumi` in chat.

No experimental toggles are intentionally required for the declared stable API dependencies. If the game prompts for any, check the error message and report it rather than enabling unrelated experiments.

## Editable development install

Extract the source ZIP. Copy the `behavior_pack` directory into the Bedrock development behavior packs folder.

Typical packaged-app path:

`%LOCALAPPDATA%\Packages\Microsoft.MinecraftUWP_8wekyb3d8bbwe\LocalState\games\com.mojang\development_behavior_packs\`

The package folder can differ between Minecraft installations. Use the actual `com.mojang` data directory for your installation.

## Test checklist

- [ ] Pack imports successfully.
- [ ] Pack can be activated in a new test world.
- [ ] World loads without script errors.
- [ ] `!elarumi` opens the main menu.
- [ ] Player information shows expected values.
- [ ] Inventory overview reports occupied slots and item totals.
- [ ] Coordinates HUD can be disabled and re-enabled.
- [ ] Settings persist after leaving and rejoining the world.
- [ ] World information opens.
- [ ] Multiplayer: each player can open their own menu.
- [ ] No unexpected content log errors.

## Project structure

```text
elarumi-studio-es001-v0.2.0/
├── README.md
├── CHANGELOG.md
├── LICENSE-NOTICE.txt
├── .gitignore
└── behavior_pack/
    ├── manifest.json
    └── scripts/
        └── main.js
```

## Development notes

- Inventory inspection uses the player's `minecraft:inventory` component and does not modify the container.
- Settings are stored as a JSON string in world dynamic properties.
- HUD updates are scheduled once per second rather than every tick.
- UI forms are provided by `@minecraft/server-ui`.
- Keep the header and module UUIDs unchanged when publishing updates to this same pack; increment version numbers for future releases.

## Licence

All rights reserved by the project author unless a separate licence is added. Do not redistribute or incorporate third-party assets without checking their licences.
