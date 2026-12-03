# Elarumi Messaging

This folder contains the first implementation stage of the Elarumi messaging companion: a Cloudflare Worker API, D1 schema, and static web client.

## Important verification distinction

Microsoft sign-in authenticates a Microsoft account using OpenID Connect. It does not independently prove that a self-entered Minecraft gamertag belongs to that account. The web UI therefore labels gamertags as self-reported and unverified. Do not advertise this as Minecraft-account verification.

Microsoft identity is authenticated using the Microsoft identity platform authorization-code flow. The Worker validates the ID-token signature, issuer, audience, nonce, and expiry before creating a session. No Microsoft password is requested or handled by Elarumi.

## Components

- worker/src/index.js: OAuth/OIDC callback, session, profile, lookup, direct-message, block, and report API.
- worker/schema.sql: Cloudflare D1 tables and indexes.
- worker/wrangler.toml: deployment template; replace placeholders.
- web/index.html: static companion UI.
- dedicated-server/README.md: phase-two trust contract.

## Setup required before deployment

1. Register an app in Microsoft Entra with support for personal Microsoft accounts and a Web redirect URI: https://YOUR-MESSAGING-DOMAIN.example/auth/callback.
2. Configure the app to allow personal Microsoft accounts (the Worker uses the consumers authority).
3. Create a Cloudflare D1 database named elarumi-messaging.
4. Apply the schema using Wrangler D1 execute with the schema.sql file.
5. Set Worker secrets: MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET, and SESSION_SIGNING_SECRET (at least 32 random bytes).
6. Set the D1 database ID and public origin in wrangler.toml.
7. Deploy with Wrangler, then publish web/index.html on the same origin or configure a strict same-origin reverse proxy.

Do not commit secrets, real database IDs, OAuth tokens, or production session keys. The template is not production-ready until configured, tested, and reviewed. Use HTTPS only.

## Safety controls in this first stage

- Microsoft sign-in required for all API access.
- OIDC token validation before session creation.
- HttpOnly, Secure, SameSite=Lax session cookie; session token stored hashed.
- Short-lived OAuth state and PKCE verifier; one-time state consumption.
- 1,000-character message limit and a per-user send rate limit.
- Block and report endpoints.
- No public message history, email-address directory, analytics, or ad SDK.
- Message bodies are stored in D1 to support inbox delivery. Users must be told this before using the service; deletion and retention controls are a required pre-launch task.

## Current limits

- This is a web companion, not in-game chat.
- Gamertags are self-reported until a trusted Microsoft/Xbox identity binding is available.
- Account recovery, message deletion, moderation operations, retention jobs, abuse escalation, and full security testing are not yet implemented.
- Dedicated-server delivery is deliberately disabled until the identity contract in dedicated-server/README.md can be met.
