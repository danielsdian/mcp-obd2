# Assurance case

Why the project can be trusted to read a car and keep its history without endangering the car, the driver or their privacy. It separates what is **enforced today** from what is **planned**, because most of the system is not written yet.

## Threats

| Asset | Threat | Example |
| :---- | :---- | :---- |
| The car | A command that changes something | A bug or a remote party clears codes or writes to a module |
| The driver | Distraction | An alert that asks for a tap while driving |
| Privacy | Exposure of identity or movement | VIN or location stored or returned |
| History | Access or forgery by third parties | Someone uploads or reads trips without a token |
| The assistant | Guesses presented as facts | A fuel trim value reported as a diagnosis |

## Trust boundaries

```mermaid
flowchart LR
  car["Car bus"] --- adp["BLE adapter (untrusted input)"]
  adp --- app["Android app"]
  app -->|"1 HTTPS, device token"| srv["Server"]
  srv -->|"2 read-only MCP"| ai["Model (untrusted input)"]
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

## Planned, not yet enforced

- The app routes every command through the allow-list (there is no app yet).
- TLS, per-device tokens stored as hashes, authenticated MCP, database with no exposed port and a read-only role.
- Token protected by the Android Keystore.
- Nothing requires interaction while driving.

## Limits

- The allow-list restricts what this software sends. It cannot control other apps connected to the same adapter.
- A BLE adapter may accept connections from any nearby device; unplug it when not in use until this is measured.
- OBD-II does not show noise, suspension, brake or leak problems.
