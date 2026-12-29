#!/usr/bin/env node
// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * Scores the tool definitions with TDQS (docs/tdqs.md): exports what a client sees from the built
 * server, runs the local `tdqs lint` and then the hosted score on tdqs.dev. It only reads
 * definitions. With no tools there is nothing to score and it stops before using the key.
 * Run `npm run build` first.
 */
import { execFile } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { createServer } from "../dist/server.js";
import { evaluate } from "./tdqs-report.mjs";

const SERVER = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = join(SERVER, ".tdqs");
const CLI = join(SERVER, "node_modules/mcp-tdqs/bin/tdqs.js");
const SITE = "https://tdqs.dev"; // fixed here, never from an argument or the environment

function report(text) {
  console.log(text);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${text}\n`);
}

const client = new Client({ name: "tdqs", version: "0" });
const [a, b] = InMemoryTransport.createLinkedPair();
await Promise.all([createServer().connect(a), client.connect(b)]);
const tools = client.getServerCapabilities()?.tools ? (await client.listTools()).tools : [];
await client.close();

const definitions = join(OUTPUT, "tools.json");

async function cli(command, extra, env) {
  mkdirSync(OUTPUT, { recursive: true });
  writeFileSync(definitions, `${JSON.stringify(tools, null, 2)}\n`);
  const output = join(OUTPUT, `${command}.json`);
  const args = [CLI, command, "--file", definitions, "--server-name", "obd2", "--format", "json", "--output", output];
  // No shell and only the variables Node needs; the key reaches the hosted command alone.
  await promisify(execFile)(process.execPath, [...args, ...extra], {
    env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env },
    timeout: 12 * 60 * 1000,
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(readFileSync(output, "utf8"));
}

await evaluate({ tools, apiKey: process.env.TDQS_API_KEY, site: SITE, cli, report });
