# Security and privacy

Rules the project follows. What is already enforced by code and tests is in the [assurance case](../ASSURANCE_CASE.md); how to report a vulnerability is in [SECURITY.md](../SECURITY.md).

## Car

- Read-only, with the [allow-list](obd2.md#allowed-commands) in the app.
- No UDS and no raw command coming from the server.
- If Mode 04 is ever adopted: explicit confirmation on the phone, car stopped (speed and engine speed at zero) and trouble codes saved first. Clearing erases the freeze frame and the readiness monitors.

## Road

Nothing requires touching or looking at the phone while moving. Detailed alerts wait until after the trip.

## Server (planned)

- TLS at the reverse proxy.
- Ingest: one revocable token per device; the database stores only its hash. This route cannot depend on a browser login.
- MCP: authentication required. Using the existing SSO (Authelia) as the OAuth provider for the Claude connector is **to verify**.
- PostgreSQL with no exposed port.
- A read-only database role for the MCP server.

## Data

- No VIN and no GPS in the MVP.
- On the phone, the token is protected by the Android Keystore.
- No CSV, dump or token in the repository.
