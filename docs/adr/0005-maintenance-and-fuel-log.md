# 0005: maintenance and fuel log, with confirmed writes to the database

Status: proposed.

## Context

Telemetry alone does not say what was already done to the car. A coolant reading means more when the history shows when the water pump was replaced. The owner wants to keep that history, fuel consumption included, and to feed it from invoices, work orders, quotes and fuel receipts through the assistant.

This is the first data that reaches the server through MCP, which so far was designed to only read.

## Decision

1. **A log next to the telemetry.** Tables for services, service and quote items, quotes, refuelings and odometer readings ([schema](../../server/db/schema.sql)).
2. **MCP gains write tools for the log only** ([list](../mcp.md#log-tools-planned)). They never reach the car, the app, the telemetry tables or the device tokens. The read-only rule for the car ([ADR 0001](0001-read-only-allow-list.md)) does not change.
3. **Preview, then confirm.** The first call writes nothing: it validates and returns what would be saved, with a preview id. A second call with that id and `confirm: true` writes exactly that content. The id works once and expires.
4. **No editing and no deleting.** A wrong record is voided, also with preview and confirmation, and entered again.
5. **Only extracted fields.** The assistant reads the document in the conversation and sends structured fields. The server stores no file, image or raw text, and has no column for plate, VIN, tax ID, personal address or location. Free-text fields that look like a plate, VIN or CPF are rejected.
6. **Fuel consumption is measured tank to tank**; OBD-II only estimates it per trip.

## Fuel consumption

**Reference: tank to tank.** Between two full-tank refuelings A and B:

- distance = odometer at B minus odometer at A;
- litres = every refueling after A, up to and including B;
- km/L = distance / litres, and cost per km = amount paid for those litres / distance.

No figure is given for an interval with a refueling marked `previous_missed`, or with a distance that is not positive.

The car is flex-fuel, so an interval counts as gasoline or as ethanol only when every refueling from the one before A through B used that fuel. Otherwise it is reported as mixed, and not compared with the others. Accuracy depends on filling up the same way each time.

Fictitious example: full at 50,000 km; 20 L without filling up at 50,250 km; 30 L to full at 50,500 km. Result: 500 km / 50 L = 10 km/L.

**Estimate: per trip from OBD-II.** It depends on what the engine computer answers, which is **to verify** in [Phase 0](../plan.md#phase-0-validate-the-hardware-no-code):

- PID `5E` (engine fuel rate), if supported, gives the flow directly. It is not in the PID catalog yet.
- Otherwise PID `10` (mass air flow) with PID `0D` (speed) allows an estimate that assumes an air-fuel ratio and a fuel density, both of which change with the ethanol content (PID `52`, if supported, or the last refuelings).
- With neither, estimating from manifold pressure, temperature and engine speed needs a guessed volumetric efficiency and is much less precise.

An estimate is always labelled as such, never mixed with the tank-to-tank figure.

## Consequences

- "The MCP server only reads" is no longer true of the design: it only reads telemetry, and writes the log after confirmation. Today no tool is implemented.
- The database role of the MCP server needs `insert` on the log tables, `update` of `voided_at` and of `quote.service_id`, and nothing but `select` on the telemetry tables.
- The preview step stops accidental and malformed writes. It cannot prove that a person read the preview: that rests on the MCP client asking for approval of write tools, which are annotated as not read-only.
- Text extracted from a document is untrusted input. It is stored as data and never followed as an instruction.
- The assistant sees the whole document, including anything personal on it; the minimization above covers what the server keeps.
- The pattern check on free text is best effort.
