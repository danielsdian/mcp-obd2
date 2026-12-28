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

## Database

The proposed schema is in [`server/db/schema.sql`](../server/db/schema.sql). Retention of raw samples is configurable; per-trip summaries can be kept longer.

The maintenance and fuel log ([ADR 0005](adr/0005-maintenance-and-fuel-log.md)) is in the same database and is not part of the upload: it comes in through MCP. It is kept until the owner removes it, apart from the retention of samples. `odometer_history` is a view over readings, services and refuelings.
