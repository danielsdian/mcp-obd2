// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** MCP contract: what a client sees. */
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { describe, expect, it } from "vitest";
import { THRESHOLDS } from "../src/insights.js";
import { createServer } from "../src/server.js";
import { VERSION } from "../src/version.js";
import { read } from "./helpers.js";

async function connect() {
  const client = new Client({ name: "contract", version: "0" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([createServer().connect(a), client.connect(b)]);
  return client;
}

describe("MCP contract", () => {
  it("tells the model to separate measured data from hypotheses", async () => {
    expect((await connect()).getInstructions()).toContain("measured data from hypotheses");
  });

  it("registers no tools, so nothing can write", async () => {
    const client = await connect();
    expect(client.getServerCapabilities()?.tools).toBeUndefined();
  });

  it("serves the two documented resources", async () => {
    const client = await connect();
    const { resources } = await client.listResources();
    expect(resources.map((r) => r.uri).sort()).toEqual(["obd2://pids", "obd2://thresholds"]);
    for (const r of resources) expect(read("docs/mcp.md")).toContain(r.uri);

    const { contents } = await client.readResource({ uri: "obd2://thresholds" });
    expect(JSON.parse((contents[0] as { text: string }).text)).toEqual(THRESHOLDS);
  });

  it("uses the same version as package.json", () => {
    expect(JSON.parse(read("server/package.json")).version).toBe(VERSION);
  });
});
