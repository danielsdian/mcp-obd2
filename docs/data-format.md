# Data format

## Upload (`POST /v1/ingest`)

The HTTP route does not exist yet. Its body is already validated by `server/src/ingest.ts`, and the example below is checked by the tests.

Headers: `Authorization: Bearer <device token>`, `Content-Type: application/json`, `Content-Encoding: gzip` (optional).

```json
{
  "schema": 1,
  "session": {
    "id": "0b8a3c1e-6f2d-4a57-9d1c-2f7b5e9a4c10",
    "started_at": "2027-01-10T12:00:00Z",
    "ended_at": null,
    "adapter": "vgate-icar-pro-ble4",
    "protocol": "A6",
    "supported_pids": ["05", "0C", "0D"]
  },
  "seq": 1,
  "samples": [
    { "ts": "2027-01-10T12:00:01.000Z", "pid": "0C", "value": 850 },
    { "ts": "2027-01-10T12:00:01.200Z", "pid": "05", "value": 72 }
  ],
  "dtcs": [
    { "ts": "2027-01-10T12:00:00Z", "kind": "stored", "code": "P0300" }
  ]
}
```

Fictitious example.

## Rules

- The device is identified by its token, never by a field in the body.
- `(session.id, seq)` is the batch key: resending does not duplicate.
- Times in UTC (ISO 8601, ending in `Z`).
- `pid` is the Mode 01 code in uppercase hexadecimal. The adapter voltage uses `ATRV`.
- Unknown fields are rejected, so VIN or location cannot be sent by mistake.
- At most 5,000 samples and 200 trouble codes per batch.
- Responses: `200` with `{"accepted": n, "duplicate": false}`; `401` invalid token; `413` batch too large; `422` invalid format.

## CSV import (planned)

A Car Scanner recording exported as *CSV #1 (vertical layout)* can be a source of past sessions. Format seen in one export *(Phase 0)*:

- UTF-8, CRLF line ends, `;` as separator, every field in double quotes and a trailing `;` on each line.
- Columns: `SECONDS`, `PID`, `VALUE`, `UNITS`, `LATITUDE`, `LONGTITUDE` (spelled like this by the app).
- One value per line. `SECONDS` is the time of day in seconds, so the date and time zone come from the user.
- `PID` is a display name, not a Mode 01 code. The mapping is explicit and unknown names are skipped (names may vary with app version and language, **to verify**).
- Units follow the app's settings (pressure came in `psi`), so the importer converts them to the units of the [PID table](obd2.md#standard-pids-mode-01-sae-j1979).

Requirements:

- Drop `LATITUDE` and `LONGTITUDE` while reading: they are never stored, logged or uploaded.
- Do not import values the app computes itself (fuel used, distance, price, power) as readings from the car.
- Tests use made-up files only.

Fictitious example:

```text
"SECONDS";"PID";"VALUE";"UNITS";"LATITUDE";"LONGTITUDE";
"43200.0";"Engine RPM";"850";"rpm";"0.0";"0.0";
"43200.5";"Engine coolant temperature";"72";"℃";"0.0";"0.0";
```

## Database

The proposed schema is in [`server/db/schema.sql`](../server/db/schema.sql). Retention of raw samples is configurable; per-trip summaries can be kept longer.

The maintenance and fuel log ([ADR 0005](adr/0005-maintenance-and-fuel-log.md)) is in the same database and is not part of the upload: it comes in through MCP. It is kept until the owner removes it, apart from the retention of samples. `odometer_history` is a view over readings, services and refuelings.
