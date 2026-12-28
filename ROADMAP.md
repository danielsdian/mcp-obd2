# Roadmap

Intentions, not promises. This covers the next 12 months, through December 2027. Items marked *(proposal)* only count once confirmed.

## Now

- Phase 0: record a real trip with an off-the-shelf app ([plan](docs/plan.md)).
- Tests, CI and documentation in place.
- v0.1.0 released, with container image, SBOM and provenance; SonarQube Cloud analysis on.

## Next

- MVP: Android app, HTTP ingest, storage, read-only telemetry MCP tools and Docker Compose.
- Maintenance and fuel log ([ADR 0005](docs/adr/0005-maintenance-and-fuel-log.md)).

## Later

- Extended FCA/Stellantis PIDs, live queries and trends across trips.

## Out of scope

The project does not intend to do these:

- UDS, ECU writes or remote control of the car.
- Raw commands from the model or the server to the car.
