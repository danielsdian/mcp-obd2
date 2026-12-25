# 0004: server in TypeScript

Status: proposed, waiting for the maintainer's confirmation.

## Context

The maintainer's other MCP connectors use TypeScript, the official MCP SDK and zod.

## Decision

Write ingest and MCP server in TypeScript on Node.js 22 or newer.

## Consequences

Same tooling and CI as the other projects. Reusing `@danielsdian/mcp-core` is still to evaluate, including its license terms for dual licensing.
