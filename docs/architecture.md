# Architecture

## Components

| Component | Responsibility |
| :---- | :---- |
| BLE adapter (Vgate iCar Pro) | Translates ELM327-style commands to the car bus |
| Android app | Connects, polls, buffers locally and uploads in batches |
| Ingest | Authenticates the device, validates and stores batches |
| PostgreSQL | History of sessions, samples and trouble codes; maintenance and fuel log |
| MCP server | Queries over the history; confirmed writes to the maintenance and fuel log only |

## Flow

1. The app finds the adapter and opens a session (a trip).
2. It reads the supported PIDs and the trouble codes, then polls by group.
3. Everything is written to the phone's local database first.
4. With network, it uploads batches during or after the trip. Resending is safe (idempotent).
5. The assistant queries the history through MCP tools.

## Decisions and trade-offs

| Topic | MVP choice | Alternative, and why it waits |
| :---- | :---- | :---- |
| Bridge | Native Kotlin app | Hybrid (Flutter, React Native): background BLE depends more on plugins |
| Transport | HTTPS in batches | WebSocket or MQTT: only worth it for live queries |
| Destination | Container on the VPS | Relay on the phone: no central history and no remote MCP |
| Direction | Car to server | Commands back: [open](#commands-back-open) |
| Server language | TypeScript ([ADR 0004](adr/0004-typescript-server.md), proposed) | Reuse `@danielsdian/mcp-core` (**to verify**) |

## Android components

- Foreground service of type `connectedDevice`, with a permanent notification.
- Expected permissions: `BLUETOOTH_SCAN`, `BLUETOOTH_CONNECT`, `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_CONNECTED_DEVICE`, `POST_NOTIFICATIONS`, `INTERNET`.
- `CompanionDeviceManager` to start collecting when the adapter appears (**to verify** on One UI).
- Room for the offline buffer and WorkManager for uploads.
- One UI battery settings so the app is not killed (**to verify**).

The logic that does not need Android lives in `android/core`, so it can be tested without a phone or the Android SDK.

## Commands back (open)

Under evaluation, outside the MVP. Proposal:

- Server to app: only high-level requests (sync now, read trouble codes again, change the interval).
- App to car: no write command. The only exception to consider is clearing trouble codes (Mode 04), confirmed on the phone with the car stopped.
