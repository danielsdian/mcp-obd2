# Security policy

This project reads data from a car and stores trip history, so safety and privacy come first.

## Supported versions

There is no release yet. Only `main` receives fixes.

## Reporting a vulnerability

**Do not** open a public issue. Use GitHub's [private vulnerability reporting](https://github.com/danielsdian/mcp-obd2/security/advisories/new). Portuguese or English.

Include the commit, what is affected, steps to reproduce and the impact. Never send real tokens, VINs or locations.

- Acknowledgement within **72 hours**.
- Fix or documented assessment within **14 days** for high and critical (CVSS 7.0 or higher), **60 days** for medium (4.0 to 6.9).
- Fixed vulnerabilities are published as [GitHub Security Advisories](https://github.com/danielsdian/mcp-obd2/security/advisories).

## What counts as a vulnerability

- Any way to make the app send a command outside the [allow-list](docs/obd2.md#allowed-commands).
- Any way to write to the car, or for the server to send raw commands to the app.
- Access to the stored data, or uploading data, without a valid token.
- VIN, location or token showing up in responses, errors, logs or the repository.

The threat model is in the [assurance case](ASSURANCE_CASE.md).

## Automated checks

| Check | When | Effect |
| :---- | :---- | :---- |
| Dependabot (npm, Gradle, Actions) | Weekly and on alerts | Updates follow the deadlines above |
| `dependency-review.yml` | Every pull request | Fails on a new dependency with a moderate or higher vulnerability |
| CodeQL (GitHub default setup) | Switched on in the repository settings | Alerts in the Security tab; no run on this code yet (to verify after merge) |
| Secret scanning with push protection | Every push | Blocks known secret formats |
| OpenSSF Scorecard | Push to `main` and weekly | Results in the Security tab and in the [public report](https://scorecard.dev/viewer/?uri=github.com/danielsdian/mcp-obd2) |
| zizmor (lint job) | Every pull request and push | Fails on workflow weaknesses |
