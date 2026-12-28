# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com).

## [0.1.2](https://github.com/danielsdian/mcp-obd2/compare/v0.1.1...v0.1.2) (2026-12-28)


### Fixed

* stop judging the adapter voltage with the control module thresholds ([#40](https://github.com/danielsdian/mcp-obd2/issues/40)) ([367b2ac](https://github.com/danielsdian/mcp-obd2/commit/367b2ac547a0ae6e15112388c0eb8949fe0a72d4e3d60f6f710e5854a7c9818d))

## [0.1.1](https://github.com/danielsdian/mcp-obd2/compare/v0.1.0...v0.1.1) (2026-12-27)


### Fixed

* patch Alpine packages and drop npm from the runtime image ([#22](https://github.com/danielsdian/mcp-obd2/issues/22)) ([c89d784](https://github.com/danielsdian/mcp-obd2/commit/c89d784169f2d9d46fb168092ee344537b7735e2cc3d3ce65d3af6c134798983))

## [0.1.0] - 2026-12-27

First release, a prototype: the server offers two static MCP resources and nothing has been validated on a car or an adapter.

### Added

- Architecture, plan and data documentation.
- Server: ingest validation, alert rules, PID catalog and an MCP server with two resources.
- Android: command allow-list, PID and trouble code decoders.
- Database schema, tests, CI and project documentation.
- Icon, banner and social preview.
- CodeQL advanced setup, including Kotlin (Kotlin held at 2.4.x until CodeQL supports 2.5).
- Public OpenSSF Scorecard report and badge.
- OpenSSF Best Practices (passing) and Baseline (level 1) badges.
- Auto-merge for the maintainer's pull requests and for minor and patch Dependabot updates.
- Release workflow for version tags: container image and npm package with build provenance.
- Releases carry a CycloneDX SBOM and `SHA256SUMS`, and the container image is scanned with Trivy.
- SonarQube Cloud analysis with server and Kotlin coverage.
- Written policies for secrets, access reviews, code review and dependency and static analysis findings, and a list of small tasks for newcomers.
- The server removes the `__proto__` accessor at startup, and the repeatable build check also covers the npm package.

### Changed

- Releases are built and attested by a reusable workflow (SLSA Build Level 3), and the image build sets up QEMU for arm64.
- Every commit needs a DCO sign-off, not only commits from forks.
- Coding style, secure design argument, continuity arrangement and a 12-month roadmap are documented.
- The build is checked to be repeatable, and the server can be packed and installed with npm.

[0.1.0]: https://github.com/danielsdian/mcp-obd2/releases/tag/v0.1.0
