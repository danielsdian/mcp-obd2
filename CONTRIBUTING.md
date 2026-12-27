# Contributing

Thank you for your interest in **mcp-obd2**. Fixes, tests, documentation and results measured on real hardware are welcome.

## Before you start

- Read the [README](README.md) and the rules in [`AGENTS.md`](AGENTS.md). They apply to people and to AI assistants.
- Large changes (a new tool, a new transport, anything that writes to the car) start with an issue, to agree on the approach first.
- **Never** put real data in issues, tests or pull requests: no VIN, plate, location, trip CSV, token or domain. Use made-up values.
- Everything in the repository is in English.

## License of contributions

The project is distributed under the [GNU AGPL-3.0](LICENSE), and the maintainer intends to be able to offer commercial licenses as well (dual licensing).

- **External code contributions are not accepted for merge yet**, because they need a contributor license agreement (CLA) that does not exist. Issues are welcome.
- **DCO sign-off:** every commit needs `Signed-off-by: Your Name <email>` (`git commit -s`) with the author's or committer's e-mail, declaring the [Developer Certificate of Origin](https://developercertificate.org/). CI checks it on every pull request and again on `main` after the merge. Pull requests opened by Dependabot are exempt. A sign-off in the name of an AI assistant is not accepted: commits made by assistants are signed off by the person who submits them, before the pull request is marked ready for review. The sign-off does not replace the CLA.
<!-- REUSE-IgnoreStart -->
- New source files start with the SPDX header (`SPDX-License-Identifier: AGPL-3.0-only`) and a copyright line.
<!-- REUSE-IgnoreEnd -->

## Development

Requirements and setup: [Installation](docs/installation.md). What is tested and how: [Testing](docs/testing.md).

```bash
cd server && npm ci && npm run check
cd ../android && gradle check
```

## Flow

1. Fork and create a branch from `main`.
2. Validate locally with the commands above.
3. Update the documentation in the same pull request.
4. Open the pull request to `main` with a [Conventional Commits](https://www.conventionalcommits.org) title and fill in the template.

## Review and merge

`main` requires a pull request with a branch up to date with `main`, the CI checks (DCO included), CodeQL results, the SonarQube Cloud quality gate, signed commits and a linear history (squash or rebase). How it gets merged depends on the author:

- **External contributors:** the maintainer reviews and merges, keeping the `Signed-off-by` lines in the squash message.
- **Maintainer's account, agents included:** [`auto-merge.yml`](.github/workflows/auto-merge.yml) merges (squash) once the required checks pass. Drafts are left alone until marked as ready.
- **Dependabot:** minor and patch updates are merged the same way; major updates wait for the maintainer.

### Code review

Review happens on the pull request, against this list:

- the change does what the title says and fits the [architecture](docs/architecture.md);
- new features and fixes come with tests;
- nothing writes to the car or widens the command allow-list without an issue and a decision record;
- no secrets or real vehicle data;
- input is validated, and errors do not echo received values;
- new dependencies are justified and their license is allowed;
- documentation and [CHANGELOG](CHANGELOG.md) are up to date.

To be accepted, a pull request needs the required checks green, the DCO sign-off and every review comment answered. The maintainer reviews external contributions before merging them. With a single maintainer there is no second reviewer for the maintainer's own pull requests: the author reads the whole diff against the list above before marking the pull request ready, which lets it merge. Dependabot's minor and patch updates merge on green checks without a review.

## Small tasks for newcomers

Code from others is not merged yet (see [license of contributions](#license-of-contributions)), so these are done by opening an issue. None needs to know the code, and none may include a VIN, plate or location.

- Report which standard PIDs your car supports: model, year, engine and the answers to `0100`, `0120` and `0140`.
- Report how your ELM327 adapter handles the [adapter commands](docs/obd2.md#allowed-commands): make and model, the answers to `ATI` and `ATDPN`, and anything that fails.
- Report a trouble code that your scan tool shows differently from this project's decoder, with the raw answer to mode `03`, `07` or `0A`.
- Point out a documentation step that is wrong or unclear.

## Coding style

| Language | Style | Enforced by |
| :---- | :---- | :---- |
| TypeScript and JavaScript | [Biome](https://biomejs.dev) recommended rules and formatter ([`server/biome.json`](server/biome.json)), TypeScript `strict` | The `lint` and `server` jobs in CI |
| Kotlin | [ktlint](https://pinterest.github.io/ktlint/) default style (`ktlint_official`), based on the [Kotlin coding conventions](https://kotlinlang.org/docs/coding-conventions.html) | `gradle check` |

Contributions follow these styles; CI fails otherwise. An exception is rare and explained in a comment where it happens. `npm run format` in `server/` and `gradle ktlintFormat` in `android/` fix most findings.

## Test policy

- **Every new feature** comes with tests in the same pull request.
- **Every bug fix** comes with a test that fails without the fix.
- CI requires at least 90% of statements, functions and lines and 80% of branches covered in the server, and 90% of lines in `android/core`.

## Dependencies

Every new dependency needs a reason in the pull request and a license compatible with AGPL-3.0 and with dual licensing (MIT, Apache-2.0, BSD or ISC). Test-only tools that are never distributed may use other licenses, such as JUnit (EPL-2.0).

## Bugs, ideas and security

Use the issue templates. Security problems are never reported in public issues: follow [SECURITY.md](SECURITY.md).

## Code of conduct

Participation follows the [Code of Conduct](CODE_OF_CONDUCT.md).
