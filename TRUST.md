# Elarumi QoL — Trust & Release Status

**Project:** Elarumi QoL (ES-001)  
**Current pack version:** 0.6.2  
**Platform:** Minecraft Bedrock Edition  
**Status page last checked:** 3 December 2026

> **NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.** Elarumi QoL is an independent community-made project.

## Official project locations

- **Source repository:** https://github.com/ItsElarumi/elarumi-qol
- **GitHub Releases:** https://github.com/ItsElarumi/elarumi-qol/releases
- **Build and validation history:** https://github.com/ItsElarumi/elarumi-qol/actions/workflows/validate.yml
- **Privacy policy:** [PRIVACY.md](PRIVACY.md)
- **Terms of service:** [TERMS.md](TERMS.md)
- **Security reporting:** [SECURITY.md](SECURITY.md)
- **Verification roadmap:** [TRUST-AND-VERIFICATION.md](TRUST-AND-VERIFICATION.md)

Only download packages linked from the official repository or its Releases page. Do not trust reuploads, unofficial mirrors, direct messages, or files claiming to be newer unless the version and checksum are published through an official Elarumi channel.

## Current verified CI build

### Build v0.6.2 — GitHub Actions run #42

- **Result:** Successful
- **Workflow:** Validate Bedrock Pack
- **Commit:** 369e58d2332456163d952ff2840d7fd97f49a4a3
- **Build run:** https://github.com/ItsElarumi/elarumi-qol/actions/runs/47204525499
- **Build artifact:** Elarumi-QoL-0.6.2 (download it from the Artifacts section at the bottom of the run page)
- **SHA-256:** 1825a809e8b44ac28a9224f1357959fe3796d3a10997d38f7a00f0a9d16c9d3d
- **Build provenance:** [View GitHub attestation](https://github.com/ItsElarumi/elarumi-qol/attestations/76024343)

### Automated checks recorded for this build

| Check | Result |
|---|---|
| JavaScript syntax validation | Passed |
| Manifest and command validation | Passed |
| Package build | Passed |
| ClamAV source-pack scan | Passed — 0 infected files reported |
| ClamAV finished-package scan | Passed — 0 infected files reported |
| VirusTotal SHA-256 lookup | No existing report found |
| VirusTotal file upload | Not performed |
| GitHub build-provenance attestation | Created successfully |
| Workflow overall | Passed |

The VirusTotal lookup queried the package hash only; the .mcpack was **not uploaded**. A missing VirusTotal report is not a clean bill of health. ClamAV reporting zero detections does not prove that a file is harmless or vulnerability-free. These checks reduce risk but cannot guarantee safety.

### Verify the downloaded package

Download the artifact from the run above, extract the artifact ZIP, then run the following command in the folder containing the .mcpack and checksum file:

```bash
sha256sum -c Elarumi-QoL-0.6.2.mcpack.sha256
```

On Windows PowerShell, calculate the hash with:

```powershell
Get-FileHash .\Elarumi-QoL-0.6.2.mcpack -Algorithm SHA256
```

Compare the displayed hash with the SHA-256 value above. Do not install the file if it differs. The checksum file is included in the CI artifact.

## Published release status

The repository's changelog records the project's version history, currently through **0.6.2**: [CHANGELOG.md](CHANGELOG.md).

**Important:** A successful CI build is not the same as a published GitHub Release. The current v0.6.2 package is available as a workflow artifact from run #42. The GitHub Releases page is the canonical location for future tagged public releases; if it does not yet show a release, do not mistake a CI artifact or an old repository file for a current published release.

For every future public release, this page should be updated with:
1. Version and release date.
2. Direct link to the GitHub Release asset.
3. SHA-256 checksum generated from that exact asset.
4. Relevant successful CI run and malware-scan summary.
5. GitHub build-provenance attestation link, where available.
6. Any known issues or compatibility limitations.

## What the security checks mean

- **SHA-256** helps confirm that a downloaded file matches the published build. It does not establish that the file is safe.
- **ClamAV** scans the source pack and built package against its available signatures. Detection coverage is not exhaustive.
- **VirusTotal** hash lookups do not upload the package. File submission is a separate manual opt-in and can share samples with VirusTotal security partners; it is not enabled by default.
- **GitHub build provenance** provides evidence about where and how a package was built. It is not a Microsoft/Mojang endorsement or a security certification.
- **In-game testing** remains separate from automated CI checks. Automated success does not mean every feature has been verified in Minecraft on every supported device or game version.

## Report a security issue

Please follow [SECURITY.md](SECURITY.md). Avoid posting exploit details, private information, API keys, or sensitive logs in public issues.

## Independence and verification

Elarumi QoL is not Microsoft-verified, Mojang-approved, Marketplace-certified, or an official Minecraft add-on. No such status is claimed. See [TRUST-AND-VERIFICATION.md](TRUST-AND-VERIFICATION.md) for the legitimate publishing and partner-program routes.
