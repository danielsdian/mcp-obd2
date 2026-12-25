// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Property-based (fuzz) tests: random input must never crash the validation or the rules. */
import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { parseBatch } from "../src/ingest.js";
import { evaluate } from "../src/insights.js";

const sample = fc.record({
  ts: fc.integer({ min: 0, max: 100_000 }).map((s) => new Date(s * 1000).toISOString()),
  pid: fc.constantFrom("05", "07", "0C", "42", "ATRV", "ZZ"),
  value: fc.double({ noNaN: true, noDefaultInfinity: true, min: -1000, max: 20_000 }),
});

describe("properties", () => {
  it("parseBatch answers any JSON without throwing", () => {
    fc.assert(
      fc.property(fc.jsonValue(), (body) => {
        expect(typeof parseBatch(body).ok).toBe("boolean");
      }),
    );
  });

  it("insights are ordered by priority and do not depend on the sample order", () => {
    const order = ["critical", "attention", "preventive"];
    fc.assert(
      fc.property(fc.array(sample, { maxLength: 200 }), (samples) => {
        const insights = evaluate(samples);
        const ranks = insights.map((i) => order.indexOf(i.priority));
        expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
        const byTime = [...samples].sort((a, b) => a.ts.localeCompare(b.ts));
        const distinct = new Set(samples.map((s) => `${s.pid}@${s.ts}`)).size === samples.length;
        if (distinct) expect(evaluate(byTime)).toEqual(insights);
      }),
    );
  });
});
