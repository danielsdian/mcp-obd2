// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
import { describe, expect, it } from "vitest";
import { evaluate, type Sample } from "../src/insights.js";

const at = (seconds: number): string => new Date(Date.UTC(2027, 0, 10, 12) + seconds * 1000).toISOString();

/** Samples of one PID every `step` seconds from 0 to `duration`. */
const run = (pid: string, value: number, duration: number, step = 10): Sample[] =>
  Array.from({ length: Math.floor(duration / step) + 1 }, (_, i) => ({ ts: at(i * step), pid, value }));

const rules = (samples: Sample[]) => evaluate(samples).map((i) => [i.rule, i.priority]);

describe("coolant temperature", () => {
  it("is critical above 110 °C for more than 30 s", () => {
    expect(rules(run("05", 112, 40))).toEqual([["coolant_temperature", "critical"]]);
  });

  it("ignores a short spike", () => {
    expect(rules(run("05", 112, 30))).toEqual([]);
  });

  it("needs attention above 105 °C for more than 2 min", () => {
    expect(rules(run("05", 107, 130))).toEqual([["coolant_temperature", "attention"]]);
    expect(rules(run("05", 107, 120))).toEqual([]);
  });

  it("works at the 30 s polling interval of the slow group", () => {
    expect(rules(run("05", 112, 60, 30))).toEqual([["coolant_temperature", "critical"]]);
  });

  it("does not join readings across a hole in the data", () => {
    expect(rules([...run("05", 112, 10), ...run("05", 112, 10).map((s) => ({ ...s, ts: at(600) }))])).toEqual([]);
  });

  it("reports the measured peak and keeps the hypothesis apart", () => {
    const samples = run("05", 111, 40);
    samples[2].value = 118;
    const [insight] = evaluate(samples);
    expect(insight.measured).toContain("peak 118 °C");
    expect(insight.hypothesis).toContain("not confirmed");
  });
});

describe("long term fuel trim", () => {
  it.each([12, -12])("flags a persistent trim of %i%%", (value) => {
    expect(rules(run("07", value, 120))).toEqual([["long_fuel_trim", "attention"]]);
  });

  it("accepts values inside ±10% and short excursions", () => {
    expect(rules(run("07", 10, 600))).toEqual([]);
    expect(rules(run("07", 15, 60))).toEqual([]);
  });
});

describe("charging voltage", () => {
  const running = run("0C", 900, 90);

  it.each([12.5, 15.4])("flags %f V with the engine running for over 1 min", (value) => {
    expect(rules([...running, ...run("42", value, 70)])).toEqual([["charging_voltage", "attention"]]);
  });

  it("ignores low voltage with the engine off or the engine speed unknown", () => {
    expect(rules([...run("0C", 0, 90), ...run("42", 12.2, 90)])).toEqual([]);
    expect(rules(run("42", 12.2, 90))).toEqual([]);
  });

  it.each([12.4, 15.4])("does not judge the uncalibrated adapter reading of %f V", (value) => {
    expect(rules([...running, ...run("ATRV", value, 70)])).toEqual([]);
  });

  it("uses PID 42 even when the adapter reading disagrees", () => {
    expect(rules([...running, ...run("42", 14.1, 70), ...run("ATRV", 12.4, 70)])).toEqual([]);
    expect(rules([...running, ...run("42", 12.4, 70), ...run("ATRV", 14.1, 70)])).toEqual([
      ["charging_voltage", "attention"],
    ]);
  });
});

describe("trouble codes and ordering", () => {
  it("reports each pending code once and ignores stored ones here", () => {
    const insights = evaluate(
      [],
      [
        { kind: "pending", code: "P0300" },
        { kind: "pending", code: "P0300" },
        { kind: "stored", code: "P0420" },
      ],
    );
    expect(insights.map((i) => i.measured)).toEqual(["Pending trouble code P0300"]);
  });

  it("puts the most urgent first", () => {
    const insights = evaluate([...run("07", 12, 130), ...run("05", 115, 60)], [{ kind: "pending", code: "P0171" }]);
    expect(insights.map((i) => i.priority)).toEqual(["critical", "attention", "preventive"]);
  });

  it("returns nothing for an empty session", () => {
    expect(evaluate([])).toEqual([]);
  });
});
