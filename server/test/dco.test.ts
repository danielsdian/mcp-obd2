// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** scripts/check-dco.sh against commits in a throwaway repository. */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { ROOT } from "./helpers.js";

const repo = mkdtempSync(join(tmpdir(), "dco-"));
const env = {
  ...process.env,
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_CONFIG_SYSTEM: "/dev/null",
  GIT_AUTHOR_NAME: "Ana",
  GIT_AUTHOR_EMAIL: "ana@example.com",
  GIT_COMMITTER_NAME: "Ana",
  GIT_COMMITTER_EMAIL: "ana@example.com",
};
const git = (...args: string[]) => execFileSync("git", args, { cwd: repo, env }).toString().trim();
const commit = (message: string) => {
  git("commit", "--allow-empty", "-q", "-m", message);
  return git("rev-parse", "HEAD");
};
const check = (head: string, base: string, extra: Record<string, string> = {}) =>
  spawnSync("bash", [join(ROOT, "scripts/check-dco.sh"), base, head], { cwd: repo, env: { ...env, ...extra } }).status;

describe("check-dco.sh", () => {
  let base: string;

  beforeAll(() => {
    git("init", "-q", "-b", "main");
    base = commit("base");
  });

  afterAll(() => rmSync(repo, { recursive: true, force: true }));

  it.each([
    ["a matching sign-off", "x\n\nSigned-off-by: Ana <ana@example.com>", 0],
    ["no sign-off", "x", 1],
    ["someone else's sign-off", "x\n\nSigned-off-by: Bia <bia@example.com>", 1],
    ["a sign-off by an AI", "x\n\nSigned-off-by: Claude <noreply@anthropic.com>", 1],
  ])("answers %s", (_name, message, status) => {
    git("checkout", "-q", "-B", "topic", base);
    expect(check(commit(message), base)).toBe(status);
  });

  it("skips a pull request opened by Dependabot", () => {
    git("checkout", "-q", "-B", "topic", base);
    expect(check(commit("x"), base, { DCO_BOT_PR: "1" })).toBe(0);
  });

  it.each([
    ["a person's sign-off above the co-author", "x\n\nSigned-off-by: Bia <bia@example.com>\n\nCo-authored-by: C", 0],
    ["no sign-off", "x", 1],
    ["only a sign-off by an AI", "x\n\nSigned-off-by: Claude <noreply@anthropic.com>", 1],
  ])("on main answers %s", (_name, message, status) => {
    git("checkout", "-q", "-B", "topic", base);
    expect(check(commit(message), base, { DCO_MODE: "presence" })).toBe(status);
  });

  it("fails when the range does not exist", () => {
    expect(check("missing", base)).not.toBe(0);
  });
});
