// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * Applies db/schema.sql to a real PostgreSQL and checks its constraints. Runs when DATABASE_URL is
 * set (CI sets REQUIRE_DB=1 so it cannot be skipped there). Uses its own schema and drops it.
 */
import pg from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { read } from "../helpers.js";

const url = process.env.DATABASE_URL;
if (!url && process.env.REQUIRE_DB) throw new Error("REQUIRE_DB is set but DATABASE_URL is not");

const SCHEMA = `schema_test_${process.pid}`;
const SESSION = "0b8a3c1e-6f2d-4a57-9d1c-2f7b5e9a4c10";

describe.skipIf(!url)("database schema", () => {
  const db = new pg.Client({ connectionString: url });
  const count = async (table: string) => Number((await db.query(`select count(*) from ${table}`)).rows[0].count);

  beforeAll(async () => {
    await db.connect();
    await db.query(`create schema ${SCHEMA}; set search_path to ${SCHEMA}`);
    await db.query(read("server/db/schema.sql"));
    await db.query("insert into device (name, token_hash) values ('phone', '\\x01')");
    await db.query("insert into session (id, device_id, started_at) values ($1, 1, now())", [SESSION]);
  });

  afterAll(async () => {
    await db.query(`drop schema ${SCHEMA} cascade`);
    await db.end();
  });

  it("accepts a resent batch only once", async () => {
    const insert = "insert into batch (session_id, seq) values ($1, 1) on conflict do nothing";
    expect((await db.query(insert, [SESSION])).rowCount).toBe(1);
    expect((await db.query(insert, [SESSION])).rowCount).toBe(0);
  });

  it("keeps one sample per session, PID and instant", async () => {
    const insert = "insert into sample values ($1, '0C', '2027-01-10T12:00:00Z', 850)";
    await db.query(insert, [SESSION]);
    await expect(db.query(insert, [SESSION])).rejects.toMatchObject({ code: "23505" });
  });

  it.each([
    ["an unknown kind", "other", "P0300"],
    ["a malformed code", "stored", "P03"],
  ])("rejects a trouble code with %s", async (_name, kind, code) => {
    const insert = db.query("insert into dtc values ($1, $2, $3, now())", [SESSION, kind, code]);
    await expect(insert).rejects.toMatchObject({ code: "23514" });
  });

  it("rejects two devices with the same token hash", async () => {
    const insert = db.query("insert into device (name, token_hash) values ('other', '\\x01')");
    await expect(insert).rejects.toMatchObject({ code: "23505" });
  });

  it("removes batches, samples and codes with their session", async () => {
    await db.query("insert into dtc values ($1, 'pending', 'P0300', now())", [SESSION]);
    await db.query("delete from session where id = $1", [SESSION]);
    expect([await count("batch"), await count("sample"), await count("dtc")]).toEqual([0, 0, 0]);
  });
});
