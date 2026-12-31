# Security policy

This project reads data from a car and stores trip history, so safety and privacy come first.

## Supported versions

Only the latest [release](https://github.com/danielsdian/mcp-obd2/releases) and `main` receive fixes.

## Reporting a vulnerability

**Do not** open a public issue. Use GitHub's [private vulnerability reporting](https://github.com/danielsdian/mcp-obd2/security/advisories/new). Portuguese or English.

Include the commit, what is affected, steps to reproduce and the impact. Never send real tokens, VINs or locations.

- Acknowledgement within **72 hours**.
- Fix or documented assessment within **14 days** for high and critical (CVSS 7.0 or higher), **60 days** for medium (4.0 to 6.9).
- Fixed vulnerabilities are published as [GitHub Security Advisories](https://github.com/danielsdian/mcp-obd2/security/advisories).

## Secrets and credentials

| Secret | Used for | Stored in |
| :---- | :---- | :---- |
| `GITHUB_TOKEN` | Workflows; issued by GitHub for each job and expires with it | Not stored |
| `AUTO_MERGE_TOKEN` | Enabling auto-merge so that CI also runs on `main` | GitHub Actions and Dependabot encrypted secrets |
| `RELEASE_PLEASE_CLIENT_ID`, `RELEASE_PLEASE_APP_PRIVATE_KEY` | GitHub App that opens the release pull request and creates the tag; the workflow mints a short-lived token limited to contents and pull requests | GitHub Actions encrypted secrets |
| `CODACY_PROJECT_TOKEN` | Codacy API token of this repository (full Codacy API v2 access to it), used only to upload coverage; valid for at most one year | GitHub Actions encrypted secrets |

The server and the app have no credentials yet. Per-device upload tokens are planned, and the server will store only their hashes.

- **Storing:** only in GitHub encrypted secrets or in a local `.env` that is never committed. Never in code, issues, pull requests or logs; push protection and a repository test guard against it.
- **Access:** only the maintainer (see [sensitive access](GOVERNANCE.md#sensitive-access)). Workflows are read-only by default and each job adds only what it needs. Pull requests from forks get no secrets.
- **Rotation:** a token created by the maintainer is limited to the repositories and permissions it needs, and is replaced at least every 12 months.
- **Exposure:** revoke the secret first, then create a new one, remove it from where it leaked and check what it could have reached.

## Dependency and code findings

**Dependencies.** Vulnerabilities follow the deadlines above, and licenses follow the [dependency rules](CONTRIBUTING.md#dependencies). No release is published with an open dependency vulnerability of moderate severity or higher, a dependency flagged as malware or one with a license that is not allowed. The only exception is a finding that does not affect this project, with the reason written when the alert is dismissed and in the release notes.

**Static analysis** (CodeQL, SonarQube Cloud, zizmor, Codacy with Biome, ktlint) runs on every pull request.

Merging requires all of these:

- passing zizmor, Biome format, Codacy and ktlint checks;
- a passing SonarQube Cloud quality gate;
- no CodeQL error, and no CodeQL security alert rated high or critical.

Medium security alerts are fixed or assessed within 60 days, lower ones when that code is next changed. A false positive or a finding that cannot be exploited is dismissed, or suppressed in the code, with a written reason.

## What counts as a vulnerability

- Any way to make the app send a command outside the [allow-list](docs/obd2.md#allowed-commands).
- Any way to write to the car, or for the server to send raw commands to the app.
- Access to the stored data, or uploading data, without a valid token.
- VIN, location or token showing up in responses, errors, logs or the repository.

The threat model is in the [assurance case](ASSURANCE_CASE.md).

## Automated checks

| Check | When | Effect |
| :---- | :---- | :---- |
| Dependabot (npm, Gradle, Actions, Docker) | Weekly and on alerts | Updates follow the deadlines above |
| `dependency-review.yml` | Every pull request | Fails on a new dependency with a moderate or higher vulnerability |
| CodeQL (`codeql.yml`: Actions, TypeScript, Kotlin) | Every pull request, push to `main` and weekly | Alerts in the Security tab |
| SonarQube Cloud (`sonarcloud.yml`) | Every pull request and push to `main` | Quality gate required to merge |
| Trivy (`trivy.yml`, `release-build.yml`) | Container image: weekly, when it changes and at each release | Findings in the Security tab |
| Secret scanning with push protection | Every push | Blocks known secret formats |
| OpenSSF Scorecard | Push to `main` and weekly | Results in the Security tab and in the [public report](https://scorecard.dev/viewer/?uri=github.com/danielsdian/mcp-obd2) |
| zizmor (lint job) | Every pull request and push | Fails on workflow weaknesses |
