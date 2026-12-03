# Elarumi QoL — ES-001

**Version:** 0.6.1  
**Platform:** Minecraft Bedrock Edition  
**Type:** Behavior pack with JavaScript Script API

Elarumi QoL is an independent, vanilla-inspired Bedrock utility add-on with a redesigned section-based menu, player dashboard, configurable coordinates HUD, read-only inventory overview, nearby-player finder, last-death coordinates and world information.

It is not affiliated with, endorsed by, or sponsored by Mojang or Microsoft.

## What's new in 0.6.1

- Added an in-game Patch Notes tab to the main menu.
- Added `!elarumi updates`, `!elarumi patchnotes` and `!elarumi changelog` shortcuts.

- Added cardinal compass direction to the player dashboard.
- Added an optional compass indicator to the coordinates HUD, controlled by a persistent setting.
- Added compass direction utility and `!elarumi compass` / `!elarumi heading` commands.

- Redesigned the main menu into Player, Utilities, World Information, Settings and About.
- Added a dedicated Player section grouping dashboard, inventory, nearby players and death coordinates.
- Added Last Death Coordinates. The latest player death location is saved on the player entity and can be viewed after respawning.
- Added !elarumi death and !elarumi lastdeath direct commands.
- Preserved existing settings, pack UUIDs, HUD behavior and read-only scope.

## Features

- Player dashboard: name, dimension, coordinates, online player count and rotation.
- Inventory overview: occupied slots, item-type count and largest item totals (read-only).
- Nearby Player Finder: other players within 64 blocks in the same dimension, sorted by approximate straight-line distance.
- Last Death Coordinates: most recent recorded death dimension and XYZ location.
- World information: current dimension, online players, world time and day.
- Per-world settings: coordinates HUD, welcome message, dimension label and inventory overview visibility.
- Coordinates action bar updates once per second and can include dimension and compass direction.

## Safety and compatibility

The add-on does not move, delete, create or duplicate items; teleport players; or change time, weather, difficulty, game mode or world rules. Death coordinates are stored as a dynamic property on the player entity and are not transmitted externally.

The pack declares @minecraft/server and @minecraft/server-ui version 2.0.0, with minimum engine version 1.21.80. Confirm compatibility in-game with your installed Bedrock release.

## Install

1. Import Elarumi-QoL-0.6.1.mcpack into Minecraft.
2. Create a new test world (Creative is recommended).
3. Activate Elarumi QoL under Behavior Packs → My Packs.
4. Enter the world and type !elarumi in chat.

## Commands

These are custom ! chat commands, not slash commands.

| Command | Action |
|---|---|
| !elarumi, !qol, !menu | Open the main menu |
| !elarumi help | Show command help |
| !elarumi player | Open Player section |
| !elarumi inventory | Open inventory overview |
| !elarumi utilities | Open Utilities |
| !elarumi world | Open world information |
| !elarumi nearby | Find nearby players |
| !elarumi death | Show last death coordinates |
| !elarumi compass | Show current compass heading |
| !elarumi updates | Open in-game patch notes |
| !elarumi settings | Open settings |
| !elarumi about | Open project information |

## Automated checks and in-game checklist

GitHub Actions checks JavaScript syntax, manifest version consistency, required pack files, parser safeguards and v0.6.1 feature markers. Automated checks do not replace in-game testing.

- [ ] Pack imports and activates.
- [ ] Main menu and six sections navigate correctly.
- [ ] Patch Notes page and update shortcuts open correctly.
- [ ] Player dashboard values are accurate.
- [ ] Inventory overview respects its setting.
- [ ] Nearby players are filtered by dimension and 64-block radius.
- [ ] Death coordinates are recorded and readable after respawn.
- [ ] HUD and welcome settings persist after rejoining.
- [ ] No unexpected content-log errors.

## Project structure

behavior_pack/manifest.json  
behavior_pack/scripts/main.js

## Licence

See LICENSE-NOTICE.txt. All rights reserved unless a separate licence is added.
