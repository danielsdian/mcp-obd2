// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** MCP server. Only static resources for now; the read-only tools come with the database layer. */
import { McpServer } from "@modelcontextprotocol/server";
import { THRESHOLDS } from "./insights.js";
import { PIDS } from "./pids.js";
import { VERSION } from "./version.js";

export const INSTRUCTIONS =
  "Read-only OBD-II telemetry of one car. Always separate measured data from hypotheses. " +
  "Thresholds are generic, not the manufacturer's specification. Noise, suspension, brakes and leaks " +
  "do not show up in OBD-II data.";

const RESOURCES = [
  { name: "pids", uri: "obd2://pids", description: "PID catalog with units and polling groups", data: PIDS },
  { name: "thresholds", uri: "obd2://thresholds", description: "Thresholds used by the alerts", data: THRESHOLDS },
] as const;

export function createServer(): McpServer {
  const server = new McpServer({ name: "obd2", version: VERSION }, { instructions: INSTRUCTIONS });
  for (const resource of RESOURCES) {
    server.registerResource(
      resource.name,
      resource.uri,
      { description: resource.description, mimeType: "application/json" },
      async (uri) => ({
        contents: [{ uri: uri.href, mimeType: "application/json", text: JSON.stringify(resource.data) }],
      }),
    );
  }
  return server;
}
