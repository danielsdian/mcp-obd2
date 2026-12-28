# Assurance case

Why the project can be trusted to read a car and keep its history without endangering the car, the driver or their privacy. It separates what is **enforced today** from what is **planned**, because most of the system is not written yet.

## Threats

| Asset | Threat | Example |
| :---- | :---- | :---- |
| The car | A command that changes something | A bug or a remote party clears codes or writes to a module |
| The driver | Distraction | An alert that asks for a tap while driving |
| Privacy | Exposure of identity or movement | VIN or location stored or returned |
| History | Access or forgery by third parties | Someone uploads or reads trips without a token |
| Maintenance log | Wrong or injected entries | Text in a scanned invoice tries to make the assistant save or void records |
| The assistant | Guesses presented as facts | A fuel trim value reported as a diagnosis |

## Trust boundaries

```mermaid
flowchart LR
  car["Car bus"] --- adp["BLE adapter (untrusted input)"]
  adp --- app["Android app"]
  app -->|"1 HTTPS, device token"| srv["Server"]
  srv <-->|"2 MCP: read, confirmed log writes (planned)"| ai["Model (untrusted input)"]
```

## Enforced today

| Claim | How | Where it is checked |
| :---- | :---- | :---- |
| Only read commands can pass the allow-list | `CommandAllowList` accepts fixed adapter commands and modes 01, 02, 03, 07 and 0A | `CommandAllowListTest` |
| Bad adapter bytes do not crash decoding | Decoders return nothing for anything unexpected | `PidDecoderTest`, `DtcDecoderTest` |
| Uploads cannot carry unexpected fields | Strict schema; unknown fields rejected; size limits | `ingest.test.ts`, `properties.test.ts` |
| Errors do not echo received values | Only paths and codes are returned | `ingest.test.ts` |
| Nothing can write through MCP | No tool is registered | `server.test.ts` |
| Measured data stays apart from hypotheses | Separate fields in every insight | `insights.test.ts` |
| No secrets or vehicle data in the repository | `.gitignore`, repository rules, push protection | `repository.test.ts` |
| Dependencies and Actions are controlled | Lockfile, pinned Actions, dependency review | `repository.test.ts`, `dependency-review.yml` |
| Released artifacts can be traced to the source | SLSA Build Level 3 provenance, SBOM and checksums; tags cannot be moved | `release-build.yml`, the verification step in `release.yml`, tag ruleset |

## Secure design principles

| Principle | How it applies today |
| :---- | :---- |
| Fail-safe defaults | The allow-list refuses every command it does not name; the upload schema rejects unknown fields |
| Economy of mechanism | A small allow-list, no MCP tools and two static resources; the server only speaks stdio |
| Least privilege | Workflows declare read-only tokens and each job adds only what it needs |
| Open design | All code is public under the AGPL-3.0; nothing relies on secrecy of the design |
| Least astonishment | Measured data and hypotheses are separate fields, and the server instructions state the limits of OBD-II |

Complete mediation is **planned**: there is no app yet to route every command through the allow-list.

## Common weaknesses

| Weakness | Countered by |
| :---- | :---- |
| Improper input validation (CWE-20) | Strict schema with types, formats and size limits; decoders return nothing for unexpected bytes |
| Uncontrolled resource consumption (CWE-400) | Limits on samples and trouble codes per batch; at most 20 errors returned |
| Sensitive data in error messages (CWE-209) | Errors carry only paths and codes, never received values |
| Prototype pollution (CWE-1321) | The `__proto__` accessor is removed at startup (`harden.ts`) and unknown upload fields are rejected |
| Hard-coded credentials (CWE-798) | Secret scanning with push protection and a repository test |
| Vulnerable or unwanted dependencies (CWE-1395) | Lockfile, Actions pinned by commit, dependency review, Dependabot and Trivy scans of the container image |
| SQL and command injection (CWE-89, CWE-78) | No code builds a query or runs a shell from input today; parameterized queries are **planned** with the storage layer |

## Planned, not yet enforced

- The app routes every command through the allow-list (there is no app yet).
- TLS, per-device tokens stored as hashes, authenticated MCP, database with no exposed port and an MCP role that only reads telemetry.
- Writes to the maintenance and fuel log need a preview and a confirmation, and cannot reach the car ([ADR 0005](docs/adr/0005-maintenance-and-fuel-log.md)).
- Token protected by the Android Keystore.
- Nothing requires interaction while driving.

## Limits

- The allow-list restricts what this software sends. It cannot control other apps connected to the same adapter.
- A BLE adapter may accept connections from any nearby device; unplug it when not in use until this is measured.
- OBD-II does not show noise, suspension, brake or leak problems.
