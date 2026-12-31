// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Repository rules checked over the versioned files (git ls-files). */
import { execFileSync } from "node:child_process";
import { posix } from "node:path";
import { describe, expect, it } from "vitest";
import { exists, ROOT, read } from "./helpers.js";

const files = execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { cwd: ROOT })
  .toString("utf8")
  .split("\0")
  .filter((f) => f && exists(f));

const text = files.filter(
  (f) => !/\.(png|jpg|ico|jar)$/u.test(f) && !f.endsWith("package-lock.json") && f !== "LICENSE",
);

describe("license headers", () => {
  const code = files.filter((f) => /\.(ts|mjs|sh|kt|kts|sql)$/u.test(f));

  it("has code to check", () => {
    expect(code.length).toBeGreaterThan(10);
  });

  it("starts every source file with the SPDX identifier and a copyright line", () => {
    const missing = code.filter((f) => {
      const lines = read(f).split("\n");
      const start = lines[0].startsWith("#!") ? 1 : 0;
      // REUSE-IgnoreStart
      return !(
        /^(\/\/|#|--) SPDX-License-Identifier: AGPL-3\.0-only$/u.test(lines[start] ?? "") &&
        /^(\/\/|#|--) Copyright \(C\) \d{4} /u.test(lines[start + 1] ?? "")
      );
      // REUSE-IgnoreEnd
    });
    expect(missing).toEqual([]);
  });
});

describe("no secrets or real vehicle data", () => {
  it("versions no environment file, trip log, database or keystore", () => {
    const bad = files.filter((f) => /(^|\/)\.env$|\.(csv|db|sqlite|dump|jks|keystore|log)$/u.test(f));
    expect(bad).toEqual([]);
  });

  it("has nothing that looks like a VIN", () => {
    const vin = /\b(?=[A-HJ-NPR-Z0-9]*[A-HJ-NPR-Z])(?=[A-HJ-NPR-Z0-9]*\d)[A-HJ-NPR-Z0-9]{17}\b/u;
    expect(text.filter((f) => vin.test(read(f)))).toEqual([]);
  });

  it("has no private key or token literal", () => {
    const secret = /-----BEGIN [A-Z ]*PRIVATE KEY-----|\bgh[pousr]_[A-Za-z0-9]{30,}|\bsk-[A-Za-z0-9_-]{30,}/u;
    expect(text.filter((f) => secret.test(read(f)))).toEqual([]);
  });
});

describe("supply chain", () => {
  const workflows = files.filter((f) => /^\.github\/workflows\/.*\.yml$/u.test(f));

  it("pins every GitHub Action to a full commit SHA", () => {
    const loose = workflows.flatMap((f) =>
      [...read(f).matchAll(/^\s*(?:- )?uses:\s*(\S+)/gmu)]
        .map((m) => m[1])
        .filter((use) => !use.startsWith("./") && !/@[0-9a-f]{40}$/u.test(use))
        .map((use) => `${f}: ${use}`),
    );
    expect(workflows.length).toBeGreaterThan(0);
    expect(loose).toEqual([]);
  });

  it("gives every workflow a read-only token by default", () => {
    expect(workflows.filter((f) => !/^permissions:\n {2}contents: read$/mu.test(read(f)))).toEqual([]);
  });
});

describe("DCO exemption of the release pull request", () => {
  const ci = read(".github/workflows/ci.yml");

  it("goes by branch, repository and bot author, never by the App's name", () => {
    expect(ci).not.toContain("release-please[bot]");
    expect(ci).toContain("startsWith(github.head_ref, 'release-please--')");
    expect(ci).toContain("github.event.pull_request.head.repo.full_name == github.repository");
    expect(ci).toContain("github.event.pull_request.user.type == 'Bot'");
  });
});

describe("auto-merge", () => {
  const maintainer = read(".github/workflows/auto-merge.yml");
  const dependabot = read(".github/workflows/dependabot-auto-merge.yml");

  it("acts only on the maintainer's non-draft pull requests from this repository", () => {
    expect(maintainer).toContain("!github.event.pull_request.draft &&");
    expect(maintainer).toContain("github.event.pull_request.user.login == 'danielsdian' &&");
    expect(maintainer).toContain("github.event.pull_request.head.repo.full_name == github.repository");
    expect(maintainer).not.toContain("dependabot[bot]");
  });

  it("leaves major Dependabot updates for review", () => {
    expect(dependabot).toContain("github.event.pull_request.user.login == 'dependabot[bot]'");
    expect(dependabot.match(/version-update:semver-\w+/gu)).toEqual([
      "version-update:semver-minor",
      "version-update:semver-patch",
    ]);
  });
});

describe("documentation", () => {
  it("has no broken relative link", () => {
    const broken = files
      .filter((f) => f.endsWith(".md"))
      .flatMap((f) =>
        [...read(f).matchAll(/\]\((?!https?:|mailto:|#)([^)#\s]+)/gu)]
          .map((m) => posix.normalize(posix.join(posix.dirname(f), m[1])))
          .filter((target) => !exists(target))
          .map((target) => `${f}: ${target}`),
      );
    expect(broken).toEqual([]);
  });
});
