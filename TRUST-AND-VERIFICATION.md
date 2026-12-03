# Trust and verification roadmap

**Current status (3 December 2026):** Elarumi QoL is an independent community-made Minecraft Bedrock add-on. It has not been approved, certified, endorsed, or verified by Microsoft or Mojang. Do not display a Microsoft, Mojang, Minecraft Marketplace, or Windows Verified badge unless the relevant organisation has formally granted it.

## What is already in place

- Public source repository and official release location.
- Automated JavaScript and pack validation.
- ClamAV scans of the source pack and built package in GitHub Actions.
- SHA-256 release checksums.
- GitHub build-provenance attestations on eligible main-branch builds.
- VirusTotal hash lookups when configured; file submission remains manual opt-in.
- Published privacy, terms, and vulnerability-reporting documents.

These are project security and transparency controls. They are not a Microsoft security certification or a guarantee that the add-on is free of vulnerabilities.

## Most relevant official route: Minecraft Partner Program

The Minecraft Partner Program is the official route for creators and studios seeking to publish content on Minecraft Marketplace. Minecraft describes criteria including a portfolio of original, high-quality content shared with the community, demonstrated Minecraft experience, ongoing creative work, and the ability to provide professional submission materials such as key art, screenshots, trailers, and descriptions.

Official information: https://www.minecraft.net/en-us/partner

A partner application and any Marketplace content submission must be completed by the creator through Minecraft's official process. Each content submission is reviewed for quality and suitability. Partner status is not a blanket security certification for every external download or repository.

### Preparation checklist

- [ ] Build a portfolio of original Minecraft content and public releases.
- [ ] Keep the add-on stable, documented, tested on supported Bedrock versions, and maintain a clear changelog.
- [ ] Prepare high-quality key art, screenshots, a short trailer, feature descriptions, and support information.
- [ ] Keep clear ownership and licensing records for all code, artwork, audio, fonts, and other assets.
- [ ] Review the current partner eligibility criteria and application availability on the official Minecraft page.
- [ ] Apply directly through the official Minecraft Partner process when ready.
- [ ] Only announce partner status or Marketplace approval after receiving formal confirmation.

## Microsoft Store and Windows publisher verification are different

A Microsoft Store developer account is for publishing eligible Windows apps through Partner Center. It does not certify a Minecraft .mcpack add-on. A .mcpack is a Minecraft content package, not a standalone Windows application. Do not submit it as if it were an ordinary Windows executable.

Official account information: https://learn.microsoft.com/en-us/windows/apps/publish/prepare-developer-account

Microsoft's SmartScreen reputation guidance concerns downloaded Windows files and publisher/file reputation. It is not a general verification programme for Minecraft add-ons. Code-signing options for a separate Windows companion app would need to be assessed independently.

- SmartScreen: https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation
- Code signing: https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options

## Microsoft brand and independence

Follow the [Minecraft Usage Guidelines](https://www.minecraft.net/en-us/usage-guidelines). The project must clearly identify its independent publisher and prominently state:

> NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.

Do not use Microsoft, Mojang, Minecraft Marketplace, or Windows certification marks in a way that implies approval. A GitHub attestation, antivirus result, or successful scan must never be described as Microsoft verification.
