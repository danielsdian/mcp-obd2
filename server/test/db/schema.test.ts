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

  it.each([
    ["an unknown fuel", "diesel", 40],
    ["no litres", "gasoline", 0],
  ])("rejects a refueling with %s", async (_name, fuel, litres) => {
    const insert = db.query(
      "insert into refueling (filled_on, odometer_km, litres, total_amount, fuel, full_tank, source) values ('2027-01-10', 50000, $2, 100, $1, true, 'typed')",
      [fuel, litres],
    );
    await expect(insert).rejects.toMatchObject({ code: "23514" });
  });

  it("records the same fill once, unless the first entry was voided", async () => {
    const insert =
      "insert into refueling (filled_on, odometer_km, litres, total_amount, fuel, full_tank, source) values ('2027-01-10', 50000, 40, 250, 'ethanol', true, 'typed')";
    await db.query(insert);
    await expect(db.query(insert)).rejects.toMatchObject({ code: "23505" });
    await db.query("update refueling set voided_at = now()");
    expect((await db.query(insert)).rowCount).toBe(1);
  });

  it("requires each item to belong to a service or a quote, not both", async () => {
    const service = await db.query(
      "insert into service_record (performed_on, category, summary, source) values ('2027-01-10', 'maintenance', 'Oil change', 'typed') returning id",
    );
    const quote = await db.query(
      "insert into quote (quoted_on, summary, source) values ('2027-01-09', 'Oil change', 'typed') returning id",
    );
    const ids = [service.rows[0].id, quote.rows[0].id];
    const insert = "insert into service_item (service_id, quote_id, kind, description) values ($1, $2, 'fluid', 'Oil')";
    expect((await db.query(insert, [ids[0], null])).rowCount).toBe(1);
    await expect(db.query(insert, [null, null])).rejects.toMatchObject({ code: "23514" });
    await expect(db.query(insert, ids)).rejects.toMatchObject({ code: "23514" });
  });

  it("lists odometer values from every source, without voided or empty ones", async () => {
    await db.query("truncate odometer_reading, service_record, refueling cascade");
    await db.query(
      "insert into odometer_reading (read_on, odometer_km, voided_at) values ('2027-01-01', 49000, null), ('2027-01-02', 9, now())",
    );
    await db.query(
      `insert into service_record (performed_on, odometer_km, category, summary, source, voided_at) values
         ('2027-01-03', 49500, 'maintenance', 'Oil change', 'typed', null),
         ('2027-01-04', null, 'repair', 'No odometer', 'typed', null),
         ('2027-01-05', 8, 'repair', 'Voided', 'typed', now())`,
    );
    await db.query(
      `insert into refueling (filled_on, odometer_km, litres, total_amount, fuel, full_tank, source, voided_at) values
         ('2027-01-10', 50000, 40, 250, 'ethanol', true, 'typed', null),
         ('2027-01-11', 7, 40, 250, 'ethanol', true, 'typed', now())`,
    );
    const rows = (await db.query("select origin, odometer_km from odometer_history order by read_on")).rows;
    expect(rows).toEqual([
      { origin: "reading", odometer_km: 49000 },
      { origin: "service", odometer_km: 49500 },
      { origin: "refueling", odometer_km: 50000 },
    ]);
  });

  it("removes batches, samples and codes with their session", async () => {
    await db.query("insert into dtc values ($1, 'pending', 'P0300', now())", [SESSION]);
    await db.query("delete from session where id = $1", [SESSION]);
    expect([await count("batch"), await count("sample"), await count("dtc")]).toEqual([0, 0, 0]);
  });
});
