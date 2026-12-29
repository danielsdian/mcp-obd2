# Server

TypeScript, Node.js 22+.

| File | Does |
| :---- | :---- |
| `src/ingest.ts` | Validates an [upload batch](../docs/data-format.md) |
| `src/insights.ts` | Applies the [alert thresholds](../docs/mcp.md#starting-thresholds) |
| `src/pids.ts` | PID catalog |
| `src/server.ts` | [MCP server](../docs/mcp.md), resources only for now |
| `src/harden.ts` | Removes the `__proto__` accessor at startup |
| `db/schema.sql` | Proposed PostgreSQL schema |
| `scripts/tdqs.mjs` | Scores the tool definitions with [TDQS](../docs/tdqs.md); `tdqs-report.mjs` holds what it decides and prints |
| `Dockerfile` | Container image of the server, over stdio |

```bash
npm ci
npm run check   # types, style, tests with coverage, build and docs/INTERFACES.md
```

To run the MCP server over stdio:

```bash
npm run build && node dist/index.js
```

Each [release](https://github.com/danielsdian/mcp-obd2/releases) publishes the container image (see [installation](../docs/installation.md#releases)). HTTP ingest, storage, authentication and Docker Compose are not written yet. `.env.example` lists the variable names they are expected to use.
