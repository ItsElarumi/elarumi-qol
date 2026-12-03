# Privacy Policy — Elarumi QoL

**Effective date:** 3 December 2026  
**Last reviewed:** 3 December 2026  
**Publisher:** Elarumi (independent creator; project: Elarumi QoL)

This policy explains what the Elarumi QoL Minecraft Bedrock add-on does and does not collect. It applies to the add-on code distributed in this repository. It is not a privacy policy for Minecraft, Microsoft, Mojang, GitHub, VirusTotal, or other third-party services.

## Short version

**Elarumi QoL does not intentionally collect, transmit, sell, or share personal data.** The add-on has no account system, analytics, advertising, telemetry, remote database, or Elarumi-operated server. Its features read gameplay information locally so that they can display it to the player.

## Data handled locally by the add-on

| Data | Why it is accessed | Where it goes |
|---|---|---|
| Minecraft player name | Displayed in the player dashboard and nearby-player list | Read in the running Minecraft world; not sent to Elarumi |
| Player position, dimension and direction | Coordinates, compass and dashboard features | Read locally for display; not sent to Elarumi |
| Inventory contents and item totals | Read-only inventory overview | Read to calculate a summary; not transmitted or stored by the add-on |
| Nearby players and approximate distance | Nearby-player finder | Read from the current world and displayed in-game; not transmitted or retained by Elarumi |
| Last death dimension and coordinates | Last Death Coordinates feature | Stored as a Minecraft player dynamic property in that world's save data, so it can be shown after respawn |
| User preferences | Remember HUD, welcome message and display preferences | Stored as a Minecraft world dynamic property in the local/world save |

These values may be included in the Minecraft world save or synchronized by Minecraft/Realms according to the platform features and settings you use. Elarumi does not receive those saves.

## What we do not collect

The add-on does not intentionally collect or send:
- Microsoft, Xbox, or Minecraft account credentials, email addresses, profile IDs, or payment details.
- IP addresses, precise device location, device identifiers, contacts, photos, microphone or camera data.
- Chat messages, voice communications, browsing history, or unrelated files.
- Gameplay analytics, crash telemetry, advertising identifiers, or usage profiles.
- Inventory contents, player locations, or world data to an Elarumi-operated server.

The add-on does not include an Elarumi login, cloud sync, advertising SDK, analytics SDK, or remote tracking pixel.

## Third-party services and data flows

Third parties operate their own services and policies. Their processing is outside Elarumi's control.

### Minecraft / Microsoft / Mojang
The add-on runs inside Minecraft Bedrock and uses the Minecraft Script API. Minecraft and platform services may process account, device, gameplay, diagnostic, multiplayer, purchase, and synchronization data under Microsoft's and Mojang's own terms and privacy statements. This is platform processing, not data collected by Elarumi. Review the [Microsoft Privacy Statement](https://privacy.microsoft.com/privacystatement) and [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines).

### GitHub and GitHub Actions
The source code, issues, releases, build artifacts, workflow logs, and build metadata are hosted or processed by GitHub. GitHub Actions runs automated validation and malware scans on GitHub-hosted runners. GitHub receives the normal repository and workflow information required to provide those services. See [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-privacy-statement).

### ClamAV
CI installs ClamAV and downloads malware signatures from its configured update infrastructure. The source pack and built package are scanned on the GitHub-hosted runner. The workflow does not intentionally upload the pack to the ClamAV project or its signature mirrors. See [ClamAV](https://www.clamav.net/).

### VirusTotal — hash lookup
If the repository Actions secret `VIRUSTOTAL_API_KEY` is configured, CI sends the package's SHA-256 hash to VirusTotal's API to check whether a report already exists. A hash lookup sends the hash, not the package contents. VirusTotal receives the hash and the request metadata needed to answer it. If a report exists, the workflow does not upload the file.

### VirusTotal — optional file submission
A package is **not** submitted automatically. Submission requires a person with repository workflow access to manually run the workflow on the `main` branch and explicitly set the submission input to true. If submitted, the complete .mcpack file is sent to VirusTotal and may be retained, analysed, and shared with VirusTotal's security partners and customers under VirusTotal's terms and policies. Do not enable submission for private, confidential, or unreleased material. See [VirusTotal Terms of Service](https://docs.virustotal.com/docs/terms-of-service) and [VirusTotal Privacy Policy](https://www.virustotal.com/gui/privacy).

### GitHub build provenance / Sigstore
For eligible main-branch push builds, GitHub Actions can create a build-provenance attestation. This records verifiable build metadata such as repository, workflow, commit and artifact digest. It does not contain Minecraft player data. See [GitHub artifact attestations](https://docs.github.com/en/actions/security-for-github-actions/using-artifact-attestations).


## Elarumi Messaging web companion (development preview)

A separate Microsoft-authenticated messaging companion is being developed in the repository's `messaging/` directory. It is **not part of the current 0.6.2 add-on and is not live or accepting users**. This section describes the intended data flows if the service is deployed; the live policy must be reviewed again before public launch.

If deployed as currently designed, the service would process:
- A pseudonymous hash derived from the Microsoft OpenID Connect issuer and subject, to recognise the same signed-in account. The raw Microsoft subject and Microsoft password are not stored.
- The Microsoft account display name returned in the sign-in ID token, plus a user-selected messaging handle.
- An optional Minecraft gamertag entered by the user. It is self-reported and is **not** proof of Minecraft account ownership.
- Direct-message contents and timestamps, stored in Cloudflare D1 so recipients can retrieve messages.
- Block relationships and abuse reports, including the category and any details the reporter chooses to submit.
- A random session token in a Secure, HttpOnly, SameSite cookie; only its hash is stored in D1. Cloudflare may process normal request/network metadata to operate and protect the service.

The planned sign-in flow redirects users to Microsoft's own identity service. Elarumi does not ask for or receive Microsoft passwords. The Worker validates the ID-token signature and relevant claims before creating a session. The service requests basic OpenID Connect sign-in/profile claims; it does not request mailbox, contacts, files, or Xbox permissions.

Users will be able to delete an individual conversation or delete their messaging account. Account deletion is designed to cascade to the account's stored messages, profile, blocks, reports, and sessions. A deployed service must also run a retention/expiry process for stale OAuth state and rate-limit records and publish a contact route for moderation and privacy requests. The preview must not be opened to the public until retention, moderation operations, backups, incident response, and deletion behaviour have been tested.

The web companion and any future dedicated-server integration are separate from the current add-on. Dedicated-server messaging will remain disabled until a trusted and documented Minecraft identity binding is available. Microsoft web sign-in alone does not verify a Minecraft gamertag.

## Data retention and deletion

Elarumi does not operate a user-data database for this add-on and therefore has no Elarumi-held gameplay profile to retrieve or delete. Local settings and last-death coordinates remain in the relevant Minecraft world save until changed or the world data is deleted. You can remove the behavior pack from a world and manage or delete that world using Minecraft's own controls. Take a world backup before making changes.

GitHub, Microsoft/Mojang, and other third parties retain data under their own policies and account controls. Contact the relevant provider for access or deletion requests relating to its services.

## Children

Elarumi QoL is a general gameplay utility and is not designed to collect information from children. The add-on has no Elarumi account or direct messaging feature. Parents and guardians should review Minecraft's account, multiplayer, and privacy settings and Microsoft's privacy information.

## Security

We use repository-controlled source code, automated validation, local ClamAV scans, SHA-256 checksums, and GitHub build attestations where available. These measures reduce risk but cannot guarantee that software is vulnerability-free or safe in every environment. See [SECURITY.md](SECURITY.md) for reporting instructions.

## Changes to this policy

If the add-on's data practices or third-party integrations change, this policy will be updated in the repository with a revised review date. The policy version included with a release should be checked alongside that release.

## Contact

For general questions or policy corrections, open a GitHub issue at [Elarumi QoL Issues](https://github.com/ItsElarumi/elarumi-qol/issues). Do not post private personal information or sensitive security vulnerability details in a public issue.
