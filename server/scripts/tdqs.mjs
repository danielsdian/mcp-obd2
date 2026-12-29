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

if (tools.length === 0) {
  report("TDQS: the server lists no tools yet, so there is nothing to score.");
  process.exit(0);
}
if (!process.env.TDQS_API_KEY) {
  report("TDQS: skipped, TDQS_API_KEY is not set.");
  process.exit(0);
}

mkdirSync(OUTPUT, { recursive: true });
const definitions = join(OUTPUT, "tools.json");
writeFileSync(definitions, `${JSON.stringify(tools, null, 2)}\n`);

async function tdqs(command, extra, env) {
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

try {
  await tdqs("lint", ["--fail-on", "never"], {});
  const score = await tdqs("score", ["--hosted", SITE], { TDQS_API_KEY: process.env.TDQS_API_KEY });
  const overall = score.serverScore;
  report(`## TDQS\n\nServer: ${overall?.overallTier ?? "-"} ${overall?.overallScore ?? "-"} (${tools.length} tools)\n`);
  report("| Tool | Tier | Score |\n| :---- | :---- | :---- |");
  const worstFirst = [...(score.tools ?? [])].sort((x, y) => x.tdqs - y.tdqs);
  for (const tool of worstFirst) report(`| \`${tool.name}\` | ${tool.tier} | ${tool.tdqs} |`);

  // What to fix: the server coherence comment and every dimension comment below 5.
  const line = (text) =>
    String(text ?? "")
      .replace(/\s+/g, " ")
      .trim();
  report(`\n### Comments\n\n- **Coherence:** ${line(overall?.coherenceSummary)}`);
  for (const risk of overall?.shadowingRisks ?? []) {
    report(`- **Shadowing:** \`${risk.tool}\` and \`${risk.cheaperSibling}\`: ${line(risk.justification)}`);
  }
  for (const tool of worstFirst) {
    for (const [dimension, comment] of Object.entries(tool.justifications ?? {})) {
      if (comment?.score < 5) {
        report(`- \`${tool.name}\` **${dimension} ${comment.score}:** ${line(comment.justification)}`);
      }
    }
  }
} catch (error) {
  // The daily quota is shared with other repositories and is not a defect.
  if (/\b429\b/.test(error.stderr ?? "")) {
    report("TDQS: daily quota of tdqs.dev used up; run the workflow again after 00:00 UTC.");
    process.exit(0);
  }
  // Informative: a warning, so that an unreachable tdqs.dev never marks a release run as failed. A job
  // that calls a reusable workflow cannot use continue-on-error.
  console.log("::warning::TDQS evaluation failed");
  report("TDQS: the evaluation failed; see the job log.");
  console.error(String(error.stderr || error.message).replaceAll(process.env.TDQS_API_KEY, "***"));
}
