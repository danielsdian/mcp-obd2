# Plan

## Phase 0: validate the hardware (no code)

With an off-the-shelf app (Car Scanner) and the Vgate adapter:

- [ ] Connect and record a short trip, with someone else driving or without touching the phone on the way. So far only a parked session.
- [x] Note the detected protocol ([connection](obd2.md#connection-and-discovery)).
- [ ] Note the supported PIDs.
- [ ] Measure the real read rate on a trip.
- [x] Read trouble codes (without clearing them).
- [x] Export the CSV and keep it **outside** the repository ([format](data-format.md#csv-import-planned)).

Result: the list of PIDs and the rate that define the MVP polling.

## MVP

- [ ] App: BLE connection, reconnection, grouped polling and offline buffer.
- [ ] App: batch upload with a per-device token.
- [ ] Server: HTTP ingest, storage and Docker Compose.
- [ ] Server: read-only telemetry MCP tools with authentication.
- [ ] Server: maintenance and fuel log tools ([ADR 0005](adr/0005-maintenance-and-fuel-log.md)); they do not depend on the adapter.
- [ ] Trip summary and alerts (critical, attention, preventive).

Already in place: [database schema](../server/db/schema.sql), upload validation, alert rules, command allow-list, decoding and tests.

Done when a real trip shows up in the assistant without exporting any file by hand.

## Later

- Extended FCA/Stellantis PIDs (need a reliable source and validation on the car).
- Live queries.
- Comparison between trips and long-term trends.
- [Commands back](architecture.md#commands-back-open), if approved.
