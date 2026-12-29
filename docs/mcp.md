# MCP server

The server answers over stdio today. Streamable HTTP with authentication comes with the MVP. Telemetry is read-only; the only planned writes are to the [maintenance and fuel log](#log-tools-planned), after a preview and a confirmation. Nothing writes to the car. Answers are short and paginated. The assistant replies in whatever language the user writes in.

Every tool definition follows [tool definition quality](tdqs.md).

## Tools (planned)

| Tool | Returns |
| :---- | :---- |
| `collection_status` | Last upload, last session and supported PIDs |
| `list_trips` | Trips in a period, with duration, maximums and trouble code count |
| `trip_summary` | Statistics and alerts of one trip |
| `get_series` | Series of one PID in a trip, resampled |
| `list_dtcs` | Trouble codes in a period, with first and last occurrence |
| `get_trend` | How a metric changes between trips |

## Log tools (planned)

Maintenance and fuel history, kept in the database ([ADR 0005](adr/0005-maintenance-and-fuel-log.md)).

| Tool | Access | Does |
| :---- | :---- | :---- |
| `list_service_history` | read | Services and quotes, filtered by period, odometer or part |
| `list_refuelings` | read | Refuelings in a period |
| `fuel_report` | read | km/L and cost per km, tank to tank, by fuel; per-trip OBD-II estimates apart, when the car supports it |
| `add_service_record` | write | A service and its items, optionally closing a quote |
| `add_quote` | write | A quote and its items |
| `add_refueling` | write | Date, odometer, litres, amount, gasoline or ethanol, full tank or not |
| `add_odometer_reading` | write | Date and odometer |
| `void_record` | write | Marks a wrong record as void |

Every write tool is called twice: the first call returns a preview and writes nothing, the second sends the preview id with `confirm: true`. Write tools are annotated as not read-only, so the client can ask the user to approve them.

## Resources (implemented)

| Resource | Content |
| :---- | :---- |
| `obd2://pids` | PID catalog, units and groups |
| `obd2://thresholds` | Thresholds used by the alerts |

## Prompts (planned)

| Prompt | Use |
| :---- | :---- |
| `analyze_last_trip` | Plain-language summary, by priority |
| `prepare_for_mechanic` | Measured data and trouble codes to take to the shop |

## Shape of an insight

| Field | Example (fictitious) |
| :---- | :---- |
| `priority` | attention |
| `measured` | Long term fuel trim beyond +10% for 180 s, peak 12.5% |
| `hypothesis` | Possible lean mixture, such as an intake air leak; not confirmed |
| `next_step` | Compare with other trips and ask for an intake leak test if it persists |

## Starting thresholds

A generic starting point, **to calibrate** with data from the car itself. Not the manufacturer's specification. Implemented in `server/src/insights.ts`, one session at a time.

| Signal | Priority | Condition |
| :---- | :---- | :---- |
| Coolant | critical | above 110 °C for more than 30 s |
| Coolant | attention | above 105 °C for more than 2 min |
| Long term fuel trim | attention | beyond ±10% for at least 2 min |
| Control module voltage (PID `42`) with the engine running | attention | below 13.0 V or above 15.0 V for more than 1 min |
| New pending trouble code | preventive | any code |

A gap of more than 90 s between samples breaks a streak. Some cars vary the charging voltage on purpose, so that threshold can raise false positives. The adapter's own reading (`ATRV`) is not judged: it is not calibrated against PID `42`.

### Engine state (planned)

Fuel trims and temperatures mean different things depending on what the engine is doing, so insights separate the samples by state before judging them *(Phase 0)*:

| State | Derived from | Use |
| :---- | :---- | :---- |
| Off | Engine speed is zero | Trims and temperature do not represent operation and are ignored |
| Idle | Engine running, vehicle speed zero | Judged apart from driving |
| Driving | Engine running, vehicle speed above zero | Judged apart from idle |

- Fuel trim is judged as short term plus long term, per state. A value seen only at idle is reported as such.
- An insight states the state and how long it was observed, and says when a state is missing from the data.
- The current rule looks only at the long term trim and does not separate states yet.
