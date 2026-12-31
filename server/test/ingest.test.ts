// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
import { describe, expect, it } from "vitest";
import { MAX_DTCS, MAX_SAMPLES, parseBatch } from "../src/ingest.js";
import { read } from "./helpers.js";

/** The example published in the docs: the contract the Android app will be written against. */
const example = () => JSON.parse(/```json\n([\s\S]*?)```/u.exec(read("docs/data-format.md"))![1]);

const rejected = (change: (body: ReturnType<typeof example>) => void) => {
  const body = example();
  change(body);
  const result = parseBatch(body);
  if (result.ok) throw new Error("expected the batch to be rejected");
  return result;
};

describe("ingest contract", () => {
  it("accepts the documented example", () => {
    expect(parseBatch(example())).toMatchObject({ ok: true, batch: { seq: 1 } });
  });

  it.each([
    ["a VIN", (b: ReturnType<typeof example>) => Object.assign(b.session, { vin: "x" })],
    ["a location", (b: ReturnType<typeof example>) => Object.assign(b.samples[0], { lat: -1 })],
    ["a device id in the body", (b: ReturnType<typeof example>) => Object.assign(b, { device_id: 1 })],
    ["an unknown schema version", (b: ReturnType<typeof example>) => Object.assign(b, { schema: 2 })],
    ["a session id that is not a UUID", (b: ReturnType<typeof example>) => Object.assign(b.session, { id: "1" })],
    ["a local time", (b: ReturnType<typeof example>) => Object.assign(b.samples[0], { ts: "2027-01-10T12:00:00" })],
    ["a malformed PID", (b: ReturnType<typeof example>) => Object.assign(b.samples[0], { pid: "0c" })],
    ["a malformed trouble code", (b: ReturnType<typeof example>) => Object.assign(b.dtcs[0], { code: "X1234" })],
    ["a non-numeric value", (b: ReturnType<typeof example>) => Object.assign(b.samples[0], { value: "850" })],
  ])("rejects %s with 422", (_name, change) => {
    expect(rejected(change).status).toBe(422);
  });

  it("never echoes received values in errors", () => {
    const result = rejected((b) => Object.assign(b.samples[0], { pid: "do-not-echo" }));
    expect(JSON.stringify(result.errors)).not.toContain("do-not-echo");
  });

  it.each([
    ["samples", MAX_SAMPLES],
    ["dtcs", MAX_DTCS],
  ] as const)("answers 413 when %s is over the limit", (key, max) => {
    expect(rejected((b) => Object.assign(b, { [key]: Array(max + 1).fill(b[key][0]) })).status).toBe(413);
  });

  it.each([null, 1, "text", []])("rejects a body that is %j", (body) => {
    expect(parseBatch(body)).toMatchObject({ ok: false, status: 422 });
  });
});
