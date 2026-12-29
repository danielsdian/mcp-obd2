// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** scripts/tdqs-report.mjs: when the scorer skips, what it prints and what a failure does. */
import { describe, expect, it } from "vitest";
import { evaluate } from "../scripts/tdqs-report.mjs";

const KEY = "test-key-not-real";

const LINT = {
  findings: [{ tool: "get_trip", severity: "warning", rule: "no-output-schema", message: "No\n  output schema." }],
};

async function run(options: { tools?: unknown[]; apiKey?: string; fail?: object; failing?: string } = {}) {
  const calls: [string, string[], Record<string, string>][] = [];
  const out: string[] = [];
  const log: string[] = [];
  const errors: string[] = [];
  const score = {
    serverScore: { overallTier: "A", overallScore: 4.5, coherenceSummary: "Clear\n  set." },
    tools: [
      { name: "list_trips", tier: "A", tdqs: 4.8, justifications: { purpose: { score: 5, justification: "Good." } } },
      { name: "get_trip", tier: "B", tdqs: 3.9, justifications: { usage: { score: 3, justification: "When?" } } },
    ],
  };
  await evaluate({
    tools: options.tools ?? [{}, {}],
    apiKey: "apiKey" in options ? options.apiKey : KEY,
    site: "https://tdqs.invalid",
    cli: async (command: string, extra: string[], env: Record<string, string>) => {
      calls.push([command, extra, env]);
      if (options.fail && command === (options.failing ?? "score")) throw options.fail;
      return command === "lint" ? LINT : score;
    },
    report: (text: string) => out.push(text),
    log: (text: string) => log.push(text),
    logError: (text: string) => errors.push(text),
  });
  return { calls, out: out.join("\n"), log, errors };
}

describe("tdqs report", () => {
  it("skips when there are no tools", async () => {
    const { calls, out } = await run({ tools: [] });
    expect(calls).toEqual([]);
    expect(out).toContain("no tools yet");
  });

  it("still lints when the key is not set, and skips only the score", async () => {
    const { calls, out } = await run({ apiKey: "" });
    expect(calls).toEqual([["lint", ["--fail-on", "never"], {}]]);
    expect(out).toContain("`get_trip` **warning no-output-schema:** No output schema.");
    expect(out).toContain("score skipped, TDQS_API_KEY is not set");
  });

  it("gives the key to the hosted score only", async () => {
    const { calls } = await run();
    expect(calls).toEqual([
      ["lint", ["--fail-on", "never"], {}],
      ["score", ["--hosted", "https://tdqs.invalid"], { TDQS_API_KEY: KEY }],
    ]);
  });

  it("lists the lowest tool first and only the comments below 5", async () => {
    const { out } = await run();
    expect(out).toContain("`get_trip` **warning no-output-schema:** No output schema.");
    expect(out).toContain("Server: A 4.5 (2 tools)");
    const [lowest, highest] = ["| `get_trip` | B |", "| `list_trips` | A |"] as const;
    expect(out).toContain(lowest);
    expect(out).toContain(highest);
    expect(out.indexOf(lowest)).toBeLessThan(out.indexOf(highest));
    expect(out).toContain("**Coherence:** Clear set.");
    expect(out).toContain("`get_trip` **usage 3:** When?");
    expect(out).not.toContain("Good.");
  });

  it("treats a used up quota as a skip", async () => {
    const { out, log, errors } = await run({ fail: { stderr: "HTTP 429" } });
    expect(out).toContain("daily quota");
    expect([...log, ...errors]).toEqual([]);
  });

  it("turns a failure into a warning with the key redacted", async () => {
    const { out, log, errors } = await run({ fail: { stderr: "", message: `refused ${KEY}` } });
    expect(out).toContain("the evaluation failed");
    expect(log).toEqual(["::warning::TDQS evaluation failed"]);
    expect(errors).toEqual(["refused ***"]);
  });

  it("logs a failure as it is when there is no key to redact", async () => {
    const { errors } = await run({ apiKey: "", failing: "lint", fail: { stderr: "lint broke" } });
    expect(errors).toEqual(["lint broke"]);
  });
});
