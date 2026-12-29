// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Every tool the server lists meets the definition rules, which run with each release build. */
import { Client, InMemoryTransport, type Tool } from "@modelcontextprotocol/client";
import { describe, expect, it } from "vitest";
import { createServer } from "../src/server.js";
import { MAX_DESCRIPTION, MAX_PARAMETER_DESCRIPTION, toolProblems } from "./tool-rules.js";

async function listTools(): Promise<Tool[]> {
  const client = new Client({ name: "definitions", version: "0" });
  const [a, b] = InMemoryTransport.createLinkedPair();
  await Promise.all([createServer().connect(a), client.connect(b)]);
  const tools = client.getServerCapabilities()?.tools ? (await client.listTools()).tools : [];
  await client.close();
  return tools;
}

const good: Tool = {
  name: "list_trips",
  description: "Lists the recorded trips of a period, newest first, with duration and trouble code count.",
  inputSchema: {
    type: "object",
    properties: { since: { type: "string", description: "First day, YYYY-MM-DD." } },
    additionalProperties: false,
  },
  outputSchema: { type: "object" },
  annotations: { readOnlyHint: true, destructiveHint: false },
};

describe("tool definitions", () => {
  it("meets the rules for every tool the server lists", async () => {
    const problems = (await listTools()).flatMap((t) => toolProblems(t).map((p) => `${t.name}: ${p}`));
    expect(problems).toEqual([]);
  });

  it("accepts a complete definition", () => {
    expect(toolProblems(good)).toEqual([]);
  });

  it("does not read parameters from data such as a default", () => {
    const since = { description: "First day.", default: { properties: { url: {} } } };
    const inputSchema: Tool["inputSchema"] = { type: "object", properties: { since }, additionalProperties: false };
    expect(toolProblems({ ...good, inputSchema })).toEqual([]);
  });

  it("does not read a definition named like a keyword as one", () => {
    const $defs = { properties: { type: "string", description: "Text." } };
    const inputSchema: Tool["inputSchema"] = { type: "object", $defs, additionalProperties: false };
    expect(toolProblems({ ...good, inputSchema })).toEqual([]);
  });

  it.each(["URLs", "SQLs", "targetURLs", "URLsToFetch", "url2"])("reports a target in the name %s", (name) => {
    const inputSchema: Tool["inputSchema"] = { type: "object", properties: { [name]: { description: "A." } } };
    expect(toolProblems({ ...good, inputSchema })).toContain(`parameter ${name} lets the model choose a target`);
  });

  it.each<[string, Partial<Tool>]>([
    ["name is not snake_case verb_object", { name: "Trips" }],
    ["description is missing or too short", { description: "Trips." }],
    ["description is over the ceiling", { description: "x".repeat(MAX_DESCRIPTION + 1) }],
    ["parameter since has no description", { inputSchema: { type: "object", properties: { since: {} } } }],
    [
      "parameter since description is too long",
      {
        inputSchema: {
          type: "object",
          properties: { since: { description: "x".repeat(MAX_PARAMETER_DESCRIPTION + 1) } },
        },
      },
    ],
    [
      "parameter sql lets the model choose a target",
      { inputSchema: { type: "object", properties: { sql: { description: "Query." } } } },
    ],
    [
      "parameter trips.amount has no description",
      {
        inputSchema: {
          type: "object",
          properties: { trips: { type: "array", description: "Trips.", items: { properties: { amount: {} } } } },
        },
      },
    ],
    [
      "parameter filter.url lets the model choose a target",
      {
        inputSchema: {
          type: "object",
          properties: { filter: { description: "Filter.", anyOf: [{ properties: { url: { description: "A." } } }] } },
        },
      },
    ],
    [
      "parameter sql lets the model choose a target",
      { inputSchema: { type: "object", $defs: { query: { properties: { sql: { description: "Query." } } } } } },
    ],
    [
      "parameter url lets the model choose a target",
      { inputSchema: { type: "object", $defs: { default: { properties: { url: { description: "A." } } } } } },
    ],
    [
      "parameter byDay.note has no description",
      {
        inputSchema: {
          type: "object",
          properties: { byDay: { description: "Per day.", additionalProperties: { properties: { note: {} } } } },
        },
      },
    ],
    [
      "parameter table_name lets the model choose a target",
      { inputSchema: { type: "object", properties: { table_name: { description: "Table to read." } } } },
    ],
    [
      "parameter baseURL lets the model choose a target",
      { inputSchema: { type: "object", properties: { baseURL: { description: "Base address." } } } },
    ],
    [
      "parameter point.url has no description",
      {
        inputSchema: {
          type: "object",
          properties: { point: { description: "Point.", prefixItems: [{ properties: { url: {} } }] } },
        },
      },
    ],
    ["the input accepts any key", { inputSchema: { type: "object", additionalProperties: true } }],
    ["the input accepts any key", { inputSchema: { type: "object" } }],
    ["the input accepts any key", { inputSchema: { type: "object", additionalProperties: { description: "More." } } }],
    [
      "parameter filter accepts any key",
      {
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: { filter: { type: ["object", "null"], description: "Filter." } },
        },
      },
    ],
    [
      "parameter filter accepts any key",
      {
        inputSchema: {
          type: "object",
          properties: { filter: { type: "object", description: "Filter.", additionalProperties: {} } },
        },
      },
    ],
    ["no output schema", { outputSchema: undefined }],
    ["readOnlyHint and destructiveHint must be set", { annotations: {} }],
    ["a read tool cannot be destructive", { annotations: { readOnlyHint: true, destructiveHint: true } }],
    ["a write tool needs preview_id and confirm", { annotations: { readOnlyHint: false, destructiveHint: false } }],
  ])("reports: %s", (problem, change) => {
    expect(toolProblems({ ...good, ...change })).toContain(problem);
  });
});
