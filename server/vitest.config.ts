// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**"],
      // src/index.ts only wires stdio; it is exercised by the build, not by unit tests.
      exclude: ["src/index.ts"],
      reporter: ["text-summary", "json-summary", "lcov"],
      thresholds: { statements: 90, branches: 80, functions: 90, lines: 90 },
    },
  },
});
