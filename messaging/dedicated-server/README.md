# Dedicated-server integration (phase 2)

This adapter is intentionally a design/implementation boundary, not a claim that Minecraft identity has already been verified.

## Why it is separate

Microsoft OIDC proves that a person controls a Microsoft account. It does not, by itself, prove that a particular Bedrock gamertag or server player session is owned by that account. A player-entered gamertag is only a claim.

The normal Bedrock client Script API does not expose a trusted Microsoft OAuth token or an authoritative Microsoft-account-to-Xbox-XUID binding. Never mark a player as Minecraft-verified because they typed a gamertag, joined a world, or entered a web code.

## Required trust contract

A production adapter must receive an authoritative player identifier from a trusted server-side source and bind it to an authenticated Microsoft identity through a documented, permitted identity flow. The server must authenticate to the Worker using a per-server secret stored outside the behavior pack.

Until that contract is implemented:
- Web users may message other web users after Microsoft sign-in.
- A Minecraft gamertag may be displayed as unverified / self-reported.
- Dedicated-server DMs remain disabled.
- No server secret, OAuth token, or shared signing key may be embedded in a .mcpack, client script, world dynamic property, or public repository.

## Planned server API

The future adapter will use authenticated server-to-server requests to:
1. Register a server installation and rotate/revoke its credential.
2. Submit short-lived join-session assertions from an authoritative identity source.
3. Resolve a verified account to an online player session.
4. Deliver a message only to the intended live session.
5. Apply blocks, mutes, per-server rate limits, and audit metadata without retaining message bodies unnecessarily.

The API must fail closed if the identity source cannot prove the account link.
