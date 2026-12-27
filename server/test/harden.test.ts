// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
import { describe, expect, it } from "vitest";

describe("process hardening", () => {
  it("removes the __proto__ accessor so it cannot reach the prototype", async () => {
    expect(Object.getOwnPropertyDescriptor(Object.prototype, "__proto__")).toBeDefined();
    await import("../src/harden.js");
    expect(Object.getOwnPropertyDescriptor(Object.prototype, "__proto__")).toBeUndefined();

    const target: Record<string, unknown> = {};
    const key = "__proto__";
    target[key] = { polluted: true };
    expect(Object.getPrototypeOf(target)).toBe(Object.prototype);
  });
});
