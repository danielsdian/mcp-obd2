# Adapters, PIDs and polling

Reference vehicle: Jeep Renegade 1.8, 2015/2016, automatic.

## Adapters

| Adapter | Use | To verify |
| :---- | :---- | :---- |
| Vgate iCar Pro BLE 4.0 | Main | GATT service and characteristic UUIDs (for example with nRF Connect), real rate, sleep mode |
| Engie (white) | Spare | Whether it answers ELM327 commands outside its original app |

With BLE the app connects directly over GATT, usually without pairing in Android settings.

The adapter may stay powered with the car off. Until its consumption is measured, unplug it if the car will sit for days.

## Standard PIDs (Mode 01, SAE J1979)

`A` and `B` are the data bytes of the response. Not every PID is supported by the engine computer: the app reads the support maps (`0100`, `0120`, `0140`) first.

| PID | Quantity | Formula | Unit | Group |
| :---- | :---- | :---- | :---- | :---- |
| `04` | Calculated load | A × 100 / 255 | % | fast |
| `0C` | Engine speed | (256A + B) / 4 | rpm | fast |
| `0D` | Vehicle speed | A | km/h | fast |
| `11` | Throttle | A × 100 / 255 | % | fast |
| `06` | Short term fuel trim, bank 1 | A × 100 / 128 − 100 | % | medium |
| `07` | Long term fuel trim, bank 1 | A × 100 / 128 − 100 | % | medium |
| `0B` | Intake manifold pressure | A | kPa | medium |
| `0E` | Timing advance | A / 2 − 64 | ° | medium |
| `10` | Mass air flow | (256A + B) / 100 | g/s | medium |
| `42` | Control module voltage | (256A + B) / 1000 | V | medium |
| `05` | Coolant temperature | A − 40 | °C | slow |
| `0F` | Intake air temperature | A − 40 | °C | slow |
| `2F` | Fuel level | A × 100 / 255 | % | slow |
| `46` | Ambient temperature | A − 40 | °C | slow |
| `52` | Ethanol in the fuel | A × 100 / 255 | % | slow |
| `5C` | Oil temperature | A − 40 | °C | slow |

Starting intervals, to adjust after Phase 0: fast 1 s, medium 5 s, slow 30 s.

Trouble codes: Modes `03` (stored), `07` (pending) and `0A` (permanent), at the start and end of a session. Malfunction light state from PID `01`. Freeze frame from Mode `02`.

`ATRV` returns the voltage measured by the adapter itself at the port, useful when PID `42` does not exist.

## Allowed commands

The app works with an allow-list, implemented in `android/core` (`CommandAllowList`). Any other command is refused, and a test fails if this list and the code differ.

- Adapter: `ATZ`, `ATI`, `ATE0`, `ATL0`, `ATS0`, `ATH0`, `ATAT1`, `ATSP0`, `ATDPN`, `ATRV`.
- Car: modes `01`, `02`, `03`, `07` and `0A`.

Mode `09` (which includes the VIN) and Mode `04` (clears trouble codes) are outside the MVP.

## Reconnection and failures

- BLE drop: retry with a growing interval, keeping the same session for a few minutes.
- Repeated `NO DATA` for a PID: stop polling it in that session.
- No answer from the car (ignition off): end the session.
- No network: keep in the buffer and upload later.

## Manufacturer PIDs

Transmission data, temperatures and counters specific to FCA/Stellantis use non-standard requests. They only come in with a reliable source, read-only and validated on the car.
