# Elarumi QoL - ES-001

**Version:** 0.6.2  
**Platform:** Minecraft Bedrock Edition  
**Type:** Behavior pack with JavaScript Script API

Elarumi QoL is an independent, vanilla-inspired Bedrock utility add-on with a redesigned section-based menu, player dashboard, configurable coordinates HUD, read-only inventory overview, nearby-player finder, last-death coordinates and world information.

**NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.**\n\nElarumi QoL is an independent community-made project. It is not affiliated with, endorsed by, sponsored by, certified by, or approved by Mojang or Microsoft.

## Official downloads and verification

Only trust packages linked from the official GitHub Releases page:

- Official releases: https://github.com/ItsElarumi/elarumi-qol/releases
- Repository: https://github.com/ItsElarumi/elarumi-qol

Do not install repackaged files or downloads from unofficial mirrors. Each CI build is scanned locally with ClamAV, receives a SHA-256 checksum, and is submitted for a GitHub build-provenance attestation. When the `VIRUSTOTAL_API_KEY` Actions secret is configured, CI first checks VirusTotal for an existing report using the package SHA-256; this lookup does not upload the package. If no report exists, the package is not submitted automatically. Submission is available only through a manually started workflow on `main`, with the `submit_to_virustotal` input explicitly enabled, and only after local ClamAV scans pass. VirusTotal submissions may be shared with its security partners, so review its terms and sample-sharing policy before enabling this option. Verify the checksum and attestation before installation. A clean malware scan is not a guarantee that software is completely safe; SHA-256 verifies file integrity, while the attestation helps verify build origin.

## Privacy, terms and security

- [Trust & Release Status](TRUST.md) — current build, SHA-256, scan results, provenance and official download guidance.
- [Privacy Policy](PRIVACY.md) — what the add-on reads locally, what it does not collect, retention, and third-party data flows.
- [Terms of Service](TERMS.md) — permitted use, downloads, disclaimers and limitations.
- [Security Policy](SECURITY.md) — how to report vulnerabilities privately.
- [Trust and verification roadmap](TRUST-AND-VERIFICATION.md) — realistic Microsoft/Minecraft publishing and verification routes.
- [Licence notice](LICENSE-NOTICE.txt).

**Data collection summary:** Elarumi QoL has no Elarumi account system, analytics, advertising, telemetry, remote database, or Elarumi-operated server. Player names, coordinates, direction, nearby-player information and inventory summaries are read locally for in-game features. Last-death coordinates and preferences are saved in Minecraft world/player dynamic properties. The add-on does not send this gameplay data to Elarumi.

**Third parties:** Minecraft/Microsoft process platform data under their own policies. GitHub hosts the repository and runs CI. ClamAV scans files on the GitHub-hosted runner. If configured, VirusTotal receives a SHA-256 hash for a report lookup. Full .mcpack submission to VirusTotal is a separate manual opt-in only; submitted samples may be shared with VirusTotal security partners. See [PRIVACY.md](PRIVACY.md) for the complete breakdown.

## Elarumi Messaging (development preview)

A separate web companion is being built under [messaging/](messaging/). It is not live and is not included in the current 0.6.2 add-on. The planned web service uses Microsoft sign-in, a Cloudflare Worker and D1, direct messages, blocks, reports, and account/conversation deletion.

**Important:** Microsoft sign-in verifies a Microsoft account, not ownership of a self-entered Minecraft gamertag. Gamertags remain labelled self-reported. Dedicated-server messaging is a later phase and will stay disabled until a trusted Minecraft identity-binding method is available. See [messaging setup and limitations](messaging/README.md) and the [privacy policy](PRIVACY.md).

## What's new in 0.6.2

- Added official-download warnings and a security verification notice.
- CI scans the source pack and finished .mcpack with ClamAV.
- CI generates a SHA-256 checksum and GitHub/Sigstore build-provenance attestation.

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

1. Download Elarumi-QoL-0.6.2.mcpack only from the official Releases page above. Verify its SHA-256 checksum and build attestation first, then import it into Minecraft.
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

GitHub Actions checks JavaScript syntax, manifest version consistency, required pack files, parser safeguards and v0.6.2 feature markers. It creates a SHA-256 checksum, optionally performs a VirusTotal hash-only lookup, scans source and package locally with ClamAV, and publishes a build-provenance attestation. VirusTotal file submission is a separate manual opt-in on the `main` branch; it is never automatic. To enable hash lookups, add an API key as the repository Actions secret `VIRUSTOTAL_API_KEY`. To submit a public release package, manually run **Validate Bedrock Pack** on `main` and set **Submit this main-branch package to VirusTotal** to `true`. Automated checks do not replace in-game testing.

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
