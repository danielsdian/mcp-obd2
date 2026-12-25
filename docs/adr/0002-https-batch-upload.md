# 0002: offline buffer and HTTPS batch upload

Status: proposed.

## Context

The phone loses network on the road, and analysis happens after the trip.

## Decision

Write to a local database first, then upload batches over HTTPS. `(session.id, seq)` makes resending safe.

## Consequences

No live queries in the MVP. WebSocket or MQTT can be reconsidered if live data becomes a goal.
