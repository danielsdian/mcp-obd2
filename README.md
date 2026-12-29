<img src="docs/assets/banner.png" alt="mcp-obd2: read-only OBD-II car telemetry over BLE" width="100%">

# mcp-obd2

[![CI](https://github.com/danielsdian/mcp-obd2/actions/workflows/ci.yml/badge.svg)](https://github.com/danielsdian/mcp-obd2/actions/workflows/ci.yml)
[![CodeQL](https://github.com/danielsdian/mcp-obd2/actions/workflows/codeql.yml/badge.svg)](https://github.com/danielsdian/mcp-obd2/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/danielsdian/mcp-obd2/badge)](https://scorecard.dev/viewer/?uri=github.com/danielsdian/mcp-obd2)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18806/badge)](https://www.bestpractices.dev/projects/18806)
[![OpenSSF Baseline](https://www.bestpractices.dev/projects/18806/baseline)](https://www.bestpractices.dev/projects/18806/baseline-1)
[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=danielsdian_mcp-obd2&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=danielsdian_mcp-obd2)
[![CodeFactor](https://www.codefactor.io/repository/github/danielsdian/mcp-obd2/badge)](https://www.codefactor.io/repository/github/danielsdian/mcp-obd2)
[![Codacy](https://app.codacy.com/project/badge/Grade/5ad386a69a3b4347b92d0ee6dc3d6d6e)](https://app.codacy.com/gh/danielsdian/mcp-obd2/dashboard)
[![CodeRabbit](https://img.shields.io/coderabbit/prs/github/danielsdian/mcp-obd2?label=CodeRabbit+reviews)](https://coderabbit.ai)
[![Glama](https://glama.ai/mcp/servers/danielsdian/mcp-obd2/badges/score.svg)](https://glama.ai/mcp/servers/danielsdian/mcp-obd2)
[![License: AGPL-3.0](https://img.shields.io/badge/license-AGPL--3.0-blue)](LICENSE)

Android collector and [Model Context Protocol](https://modelcontextprotocol.io) server for **read-only** OBD-II car telemetry over Bluetooth LE. The app reads the car through a BLE adapter, buffers offline and uploads over HTTPS; a self-hosted server stores the data in PostgreSQL so an assistant can turn trips into prioritized insights.

> **Status: early development.** Nothing here talks to a car yet. Anything that depends on measuring the real hardware is marked **to verify**.

## What exists today

| Part | Implemented | Not yet |
| :---- | :---- | :---- |
| [`android/`](android/README.md) | Command allow-list, PID and trouble code decoding (pure Kotlin) | App, BLE, buffer, upload |
| [`server/`](server/README.md) | Ingest validation, alert rules, MCP server with two resources, database schema, container image | HTTP ingest, storage, MCP tools, authentication, Docker Compose |

The latest [release](https://github.com/danielsdian/mcp-obd2/releases/latest) runs the server over stdio:

```bash
docker run -i --rm ghcr.io/danielsdian/mcp-obd2:v0.1.0
```

Release files and the image carry an SBOM and build provenance: see [how to verify them](docs/installation.md#releases).

## How it works (planned)

```mermaid
flowchart LR
  car["OBD-II port"] --> adp["BLE adapter"]
  adp <--> app["Android app<br/>collect and buffer"]
  app -- "HTTPS + device token" --> ing["Ingest"]
  subgraph vps["VPS (Docker, behind a reverse proxy)"]
    ing --> db[("PostgreSQL")]
    db <--> mcp["MCP server<br/>telemetry read-only"]
  end
  mcp <--> ai["Assistant"]
```

## Quick start

Requirements: Node.js 22+, JDK 17+ and Gradle 8.14+ for the Kotlin module.

```bash
git clone https://github.com/danielsdian/mcp-obd2.git
cd mcp-obd2/server && npm ci && npm run check
cd ../android && gradle check
```

Step by step, including the database tests: [Installation](docs/installation.md).

## Documentation

| Document | About |
| :---- | :---- |
| [Installation](docs/installation.md) | Set up, run and test |
| [Testing](docs/testing.md) | What is tested, where, and the CI jobs |
| [Architecture](docs/architecture.md) | Components, flow and trade-offs |
| [Plan](docs/plan.md) | Phases and next steps |
| [OBD-II](docs/obd2.md) | Adapters, PIDs, polling and allowed commands |
| [Data format](docs/data-format.md) | Upload contract and database |
| [MCP](docs/mcp.md) | Tools, resources, prompts and thresholds |
| [Tool definition quality](docs/tdqs.md) | How tool definitions are written and scored (TDQS, Glama) |
| [Interfaces](docs/INTERFACES.md) | Generated reference of what the server exposes |
| [Security and privacy](docs/security-and-privacy.md) | Rules for the car, the server and the data |
| [Assurance case](ASSURANCE_CASE.md) | Threats and how each one is handled |
| [Decisions](docs/adr/README.md) | Architecture decision records |
| [Roadmap](ROADMAP.md), [Changelog](CHANGELOG.md) | Where the project is going and what changed |

## Project rules

- Read-only on the car: no UDS and no writes. The only planned MCP writes go to the [maintenance and fuel log](docs/adr/0005-maintenance-and-fuel-log.md) in the database, after confirmation.
- No interaction while driving: collect in the background, analyse afterwards.
- No real data in the repository (trip logs, VIN, location, tokens, domains).
- OBD-II does not see everything: noise, suspension, brakes and leaks do not show up in PIDs.

## Contributing and security

See [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities privately, as described in [SECURITY.md](SECURITY.md).

## License

[AGPL-3.0](LICENSE). The maintainer wants to be able to offer a commercial license as well (dual licensing), so external contributions can only be accepted with a contributor license agreement (CLA), which does not exist yet.
