# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com). No release yet.

## Unreleased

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
- SonarQube Cloud analysis with server and Kotlin coverage.
- Written policies for secrets, access reviews, code review and dependency and static analysis findings, and a list of small tasks for newcomers.
- The server removes the `__proto__` accessor at startup, and the repeatable build check also covers the npm package.

### Changed

- Releases are built and attested by a reusable workflow (SLSA Build Level 3), and the image build sets up QEMU for arm64.
- Every commit needs a DCO sign-off, not only commits from forks.
- Coding style, secure design argument, continuity arrangement and a 12-month roadmap are documented.
- The build is checked to be repeatable, and the server can be packed and installed with npm.
