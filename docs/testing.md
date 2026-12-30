# Testing

| Suite | Where | Covers |
| :---- | :---- | :---- |
| Alert rules | `server/test/insights.test.ts` | Each threshold, gaps in the data, ordering |
| Upload contract | `server/test/ingest.test.ts` | The documented example, rejected fields, limits |
| Property tests | `server/test/properties.test.ts` | Random input with fast-check |
| MCP contract | `server/test/server.test.ts` | Instructions, resources, no tools |
| Tool definitions | `server/test/tool-definitions.test.ts` | Name, description, parameters, output schema and annotations of every tool |
| PID catalog | `server/test/catalog.test.ts` | Catalog, `docs/obd2.md` and test vectors agree |
| Process hardening | `server/test/harden.test.ts` | The `__proto__` accessor is removed |
| Repository rules | `server/test/repository.test.ts` | SPDX headers, no secrets or VIN, pinned Actions, links |
| DCO script | `server/test/dco.test.ts` | Which sign-offs are accepted |
| Database | `server/test/db/schema.test.ts` | The schema on a real PostgreSQL |
| Allow-list and decoding | `android/core/src/test/` | Refused commands, shared vectors, documented list |

[`testdata/pid-vectors.tsv`](../testdata/pid-vectors.tsv) is read by both the Kotlin and the TypeScript tests. All values are made up: **nothing has been validated on a car or an adapter yet**.

## CI jobs

| Job | Does |
| :---- | :---- |
| `server (22, 24, 26)` | Types, tests and build on each Node.js version |
| `coverage` | Server coverage minimums and `docs/INTERFACES.md` up to date |
| `database` | Schema tests on PostgreSQL 18 |
| `android core` | Kotlin tests, coverage minimum and ktlint |
| `repeatable build` | Server, npm package and Kotlin module built twice give identical files (`scripts/check-repeatable-build.sh`) |
| `lint` | Biome formatter, zizmor and the container image build |
| `reuse` | SPDX/REUSE compliance |
| `DCO` | Sign-off on every commit of a pull request (Dependabot exempt) |
| `DCO (commit on main)` | The squash commit kept a person's sign-off |
| `dependency review` | New vulnerable dependencies |
| `analyze` (`codeql.yml`) | CodeQL on Actions, TypeScript and Kotlin |
| `SonarQube` (`sonarcloud.yml`) | Analysis with coverage; its quality gate is required to merge |
| `Codacy Static Code Analysis` (Codacy app) | Static analysis of the changes, including Biome lint rules and markdownlint, without coverage; required to merge |

Scorecard runs after merge and weekly, and publishes its score. CodeQL runs from `codeql.yml` on pull requests, pushes to `main` and weekly, with a manual Gradle build for Kotlin. Kotlin stays at 2.4.x until CodeQL supports a newer version.

The [OpenSSF Best Practices entry](https://www.bestpractices.dev/projects/18806) is a self-assessment, updated by hand when an answer changes.

`tdqs.yml` scores the tool definitions on tdqs.dev on each release, on demand from `main`, and when `server/src/`, the scorer or the server dependencies change on `main`; see [tool definition quality](tdqs.md).

`trivy.yml` scans the container image built from `main` weekly and when the Dockerfile, the server lockfile or the workflow changes; findings go to the Security tab.

`release.yml` publishes only when a release pull request is merged (see [installation](installation.md#releases)) and builds through the reusable `release-build.yml`; the `lint` job builds the container image on every change.

SonarQube Cloud analyzes every pull request and push to `main` with the coverage of both modules (`sonarcloud.yml`, signed in by OIDC, no stored token) and applies its quality gate.
