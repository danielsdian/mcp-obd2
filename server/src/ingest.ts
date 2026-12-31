// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * Validation of a `POST /v1/ingest` body (docs/data-format.md). No HTTP server or database yet:
 * this is the contract they will enforce. Unknown fields are rejected, so VIN or GPS data cannot
 * slip in unnoticed.
 */
import { z } from "zod";

export const MAX_SAMPLES = 5_000;
export const MAX_DTCS = 200;

const timestamp = z.iso.datetime({ offset: false });
const pidCode = z.string().regex(/^([0-9A-F]{2}|ATRV)$/u);

const session = z.strictObject({
  id: z.uuid(),
  started_at: timestamp,
  ended_at: timestamp.nullable(),
  adapter: z.string().max(64).optional(),
  protocol: z.string().max(8).optional(),
  supported_pids: z.array(z.string().regex(/^[0-9A-F]{2}$/u)).max(256),
});

const sample = z.strictObject({ ts: timestamp, pid: pidCode, value: z.number() });

const dtc = z.strictObject({
  ts: timestamp,
  kind: z.enum(["stored", "pending", "permanent"]),
  code: z.string().regex(/^[PCBU][0-3][0-9A-F]{3}$/u),
});

export const batchSchema = z.strictObject({
  schema: z.literal(1),
  session,
  seq: z.int().min(1).max(2_147_483_647),
  samples: z.array(sample).max(MAX_SAMPLES),
  dtcs: z.array(dtc).max(MAX_DTCS),
});

export type Batch = z.infer<typeof batchSchema>;

export type ParseResult = { ok: true; batch: Batch } | { ok: false; status: 413 | 422; errors: string[] };

const tooLong = (body: unknown, key: "samples" | "dtcs", max: number): boolean => {
  if (body === null || typeof body !== "object") return false;
  const list = (body as Record<string, unknown>)[key];
  return Array.isArray(list) && list.length > max;
};

export function parseBatch(body: unknown): ParseResult {
  if (tooLong(body, "samples", MAX_SAMPLES) || tooLong(body, "dtcs", MAX_DTCS)) {
    return { ok: false, status: 413, errors: ["batch too large"] };
  }
  const result = batchSchema.safeParse(body);
  if (result.success) return { ok: true, batch: result.data };
  // Paths and codes only: the received values are never echoed back.
  const errors = result.error.issues.slice(0, 20).map((i) => `${i.path.join(".") || "(body)"}: ${i.code}`);
  return { ok: false, status: 422, errors };
}
