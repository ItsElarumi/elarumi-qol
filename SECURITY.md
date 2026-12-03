# Security Policy

## Supported versions

Security fixes are prioritised for the latest version published on the official [GitHub Releases page](https://github.com/ItsElarumi/elarumi-qol/releases). Older versions may not receive fixes.

## Reporting a vulnerability

Please do not publish exploit instructions, private data, or an unpatched vulnerability in a public issue.

If GitHub private vulnerability reporting is enabled for this repository, use [Report a vulnerability privately](https://github.com/ItsElarumi/elarumi-qol/security/advisories/new). If that page is unavailable, open a minimal public issue asking for a private contact route; do not include exploit details until a private channel is agreed.

Include, where safe:
- Affected release or commit.
- Minecraft Bedrock version and platform.
- A concise impact description.
- Reproduction steps that do not harm other users or worlds.
- Any suggested mitigation.

Please allow reasonable time to investigate and prepare a fix before public disclosure. We will acknowledge reports when practical, assess impact, and publish fixes or mitigations through the repository.

## Current security controls

- JavaScript syntax and manifest/feature validation in GitHub Actions.
- ClamAV scans of the source pack and built .mcpack.
- SHA-256 checksums for release artifacts.
- GitHub build-provenance attestations on eligible main-branch builds.
- VirusTotal hash-only lookups when configured; full sample submission is a separate manual opt-in.

These controls are defence-in-depth, not a guarantee of safety or a formal security certification.
