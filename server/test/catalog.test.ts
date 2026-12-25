// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Keeps the PID catalog, the shared test vectors and docs/obd2.md in step. */
import { describe, expect, it } from "vitest";
import { PIDS } from "../src/pids.js";
import { read, tableRows } from "./helpers.js";

const vectors = read("testdata/pid-vectors.tsv")
  .split("\n")
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split("\t"));

describe("PID catalog", () => {
  it("has no duplicates", () => {
    expect(new Set(PIDS.map((p) => p.pid)).size).toBe(PIDS.length);
  });

  it("matches the table in docs/obd2.md", () => {
    const documented = tableRows(read("docs/obd2.md")).map(([pid, , , unit, group]) => `${pid} ${unit} ${group}`);
    const unit = (u: string) => (u === "deg" ? "°" : u);
    expect(documented.sort()).toEqual(PIDS.map((p) => `${p.pid} ${unit(p.unit)} ${p.group}`).sort());
  });

  it("has one test vector per PID, with the same unit", () => {
    expect(vectors.map(([pid, , , unit]) => `${pid} ${unit}`).sort()).toEqual(
      PIDS.map((p) => `${p.pid} ${p.unit}`).sort(),
    );
  });
});
