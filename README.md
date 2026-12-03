# Elarumi QoL — ES-001

**Version:** 0.4.2  
**Platform:** Minecraft Bedrock Edition  
**Type:** Behavior pack with JavaScript Script API

Elarumi QoL is an independent, vanilla-inspired utility add-on for Minecraft Bedrock. It provides player information, a configurable coordinates HUD, an inventory overview, world information, and a read-only nearby-player finder.

It is not affiliated with, endorsed by, or sponsored by Mojang or Microsoft.

## Features in 0.4.2

- Fixes whitespace parsing for help and direct-section chat commands.
- Applies the inventory overview setting consistently across menus and direct utilities.
- Returns to the main menu after saving settings.

- Chat commands `!elarumi`, `!qol` and `!menu` open the main menu.
- Direct section commands: `!elarumi player`, `inventory`, `utilities`, `world`, `nearby`, `settings` and `about`.
- `!elarumi help` lists the available commands.
- Player information: name, dimension, coordinates, online player count and rotation.
- Inventory overview: occupied slots, item-type count and largest item totals.
- Player utilities: show coordinates in chat, open inventory overview and find nearby players.
- Nearby Player Finder: lists other players within 64 blocks in the same dimension, ordered by approximate straight-line distance.
- World information: current dimension, online players, world time and day.
- Per-world settings stored in world dynamic properties.
- Toggles for coordinates HUD, welcome message, dimension label and inventory overview.
- Coordinates action bar updates once per second.

## Safety and scope

This release is informational and read-only. The Nearby Player Finder only reads player names, dimensions and positions already available in the current world session. It does not track players over time, send data externally, or modify player/world state.

It does not move, delete, create or duplicate items; teleport players; or change time, weather, difficulty, game mode or world rules.

The add-on declares `@minecraft/server` and `@minecraft/server-ui` dependencies at version `2.0.0`. Its minimum engine version is `1.21.80`. Compatibility must be confirmed in-game against your installed Bedrock release.

## Install

1. Open `Elarumi-QoL-0.4.2.mcpack` and let Minecraft import it.
2. Create a new test world (Creative is recommended).
3. Open **Behavior Packs → My Packs** and activate **Elarumi QoL**.
4. Enter the world and type `!elarumi`, `!qol` or `!menu` in chat.

## Commands

Enter these in the in-game chat (these are custom `!` chat commands, not `/` slash commands):

| Command | Action |
|---|---|
| `!elarumi`, `!qol`, `!menu` | Open the main menu |
| `!elarumi help` | Show command help |
| `!elarumi player` | Open player information |
| `!elarumi inventory` | Open inventory overview |
| `!elarumi utilities` | Open player utilities |
| `!elarumi world` | Open world information |
| `!elarumi nearby` | Find nearby players |
| `!elarumi settings` | Open settings |
| `!elarumi about` | Open project information |

## Automated checks

The repository includes a GitHub Actions workflow that checks JavaScript syntax, manifest structure/version consistency, required pack files, and command parser safeguards on pushes and pull requests. These checks do not replace testing inside Minecraft.

## Test checklist

- [ ] Pack imports and activates successfully.
- [ ] `!elarumi` opens the main menu.
- [ ] Player information and inventory overview show expected values.
- [ ] Nearby Player Finder lists same-dimension players within 64 blocks.
- [ ] Nearby Player Finder excludes the local player and players in other dimensions.
- [ ] HUD settings work and persist after rejoining.
- [ ] No unexpected content-log errors.

## Project structure

```text
behavior_pack/
├── manifest.json
└── scripts/main.js
```

## Licence

See `LICENSE-NOTICE.txt`. All rights reserved unless a separate licence is added. Do not redistribute or incorporate third-party assets without checking their licences.
