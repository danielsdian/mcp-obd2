# Android collector

The Android app does not exist yet; it comes after [Phase 0](../docs/plan.md). What is here is `core/`, a pure Kotlin module with the logic that needs no phone:

| File | Does |
| :---- | :---- |
| `CommandAllowList` | Refuses anything outside the [allowed commands](../docs/obd2.md#allowed-commands) |
| `PidDecoder` | Turns Mode 01 response bytes into values |
| `DtcDecoder` | Turns Mode 03, 07 and 0A responses into trouble codes |

```bash
gradle check   # tests, coverage minimum and code style
```

Needs JDK 17+ and Gradle 8.14+. The Android SDK is not required for `core`.

Not handled yet: multi-frame responses, and anything that has to be measured on the real adapter.

## MVP scope for the app

- connect to the adapter over BLE and reconnect on its own;
- grouped polling, only with allowed commands;
- offline buffer and [batch upload](../docs/data-format.md);
- foreground service, with no interaction while driving.

Details in [Architecture](../docs/architecture.md#android-components).
