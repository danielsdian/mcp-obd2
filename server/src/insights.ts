// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * Alert rules over the samples of one session. Thresholds are generic starting points (not the
 * manufacturer's specification) and must be calibrated with data from the actual car.
 * Every insight keeps what was measured apart from what is only a hypothesis.
 */

export type Priority = "critical" | "attention" | "preventive";

export interface Sample {
  /** ISO 8601, UTC. */
  ts: string;
  pid: string;
  value: number;
}

export interface Dtc {
  kind: "stored" | "pending" | "permanent";
  code: string;
}

export interface Insight {
  rule: string;
  priority: Priority;
  measured: string;
  hypothesis: string;
  next_step: string;
}

export const THRESHOLDS = {
  coolantCritical: { above: 110, seconds: 30 },
  coolantAttention: { above: 105, seconds: 120 },
  /** "Persistent" is taken as two minutes; to be calibrated. */
  longFuelTrim: { outside: 10, seconds: 120 },
  voltageRunning: { below: 13.0, above: 15.0, seconds: 60 },
  /** A larger hole between samples breaks a streak. The slow group is polled every 30 s. */
  maxGapSeconds: 90,
} as const;

interface Point {
  t: number;
  value: number;
}

const series = (samples: readonly Sample[], pid: string): Point[] =>
  samples
    .filter((s) => s.pid === pid)
    .map((s) => ({ t: Date.parse(s.ts) / 1000, value: s.value }))
    .sort((a, b) => a.t - b.t);

/** Longest run of consecutive points matching `match`: its duration and the peak distance from zero. */
function longestStreak(points: readonly Point[], match: (p: Point) => boolean): { seconds: number; peak: number } {
  let best = { seconds: 0, peak: 0 };
  let start: number | undefined;
  let previous = 0;
  let peak = 0;
  for (const p of points) {
    if (!match(p)) {
      start = undefined;
      continue;
    }
    if (start === undefined || p.t - previous > THRESHOLDS.maxGapSeconds) {
      start = p.t;
      peak = p.value;
    }
    previous = p.t;
    if (Math.abs(p.value) > Math.abs(peak)) peak = p.value;
    if (p.t - start > best.seconds) best = { seconds: p.t - start, peak };
  }
  return best;
}

function coolant(samples: readonly Sample[]): Insight[] {
  const points = series(samples, "05");
  const levels = [
    { priority: "critical", ...THRESHOLDS.coolantCritical },
    { priority: "attention", ...THRESHOLDS.coolantAttention },
  ] as const;
  // Only the most severe level that matches is reported.
  for (const level of levels) {
    const streak = longestStreak(points, (p) => p.value > level.above);
    if (streak.seconds > level.seconds) {
      return [
        {
          rule: "coolant_temperature",
          priority: level.priority,
          measured: `Coolant above ${level.above} °C for ${Math.round(streak.seconds)} s, peak ${streak.peak} °C`,
          hypothesis: "Possible cooling system problem; not confirmed",
          next_step:
            level.priority === "critical"
              ? "Have the cooling system inspected before driving far"
              : "Watch the next trips and check the coolant level with the engine cold",
        },
      ];
    }
  }
  return [];
}

function fuelTrim(samples: readonly Sample[]): Insight[] {
  const { outside, seconds } = THRESHOLDS.longFuelTrim;
  const points = series(samples, "07");
  return [1, -1].flatMap((sign) => {
    const streak = longestStreak(points, (p) => p.value * sign > outside);
    if (streak.seconds < seconds) return [];
    const lean = sign > 0;
    return [
      {
        rule: "long_fuel_trim",
        priority: "attention" as const,
        measured: `Long term fuel trim beyond ${lean ? "+" : "-"}${outside}% for ${Math.round(streak.seconds)} s, peak ${streak.peak.toFixed(1)}%`,
        hypothesis: lean
          ? "Possible lean mixture, such as an intake air leak; not confirmed"
          : "Possible rich mixture; not confirmed",
        next_step: "Compare with other trips and ask for an intake leak test if it persists",
      },
    ];
  });
}

/** Module voltage (PID 42), or the adapter's own reading when the car does not support it. */
function voltage(samples: readonly Sample[]): Insight[] {
  const { below, above, seconds } = THRESHOLDS.voltageRunning;
  const rpm = series(samples, "0C");
  const running = (t: number): boolean => {
    const last = rpm.filter((r) => r.t <= t).at(-1);
    return last !== undefined && last.value > 0 && t - last.t <= THRESHOLDS.maxGapSeconds;
  };
  const module = series(samples, "42");
  const points = module.length > 0 ? module : series(samples, "ATRV");
  const rules = [
    { label: `below ${below.toFixed(1)} V`, match: (v: number) => v < below },
    { label: `above ${above.toFixed(1)} V`, match: (v: number) => v > above },
  ];
  return rules.flatMap((r) => {
    const streak = longestStreak(points, (p) => running(p.t) && r.match(p.value));
    if (streak.seconds <= seconds) return [];
    return [
      {
        rule: "charging_voltage",
        priority: "attention" as const,
        measured: `Voltage ${r.label} with the engine running for ${Math.round(streak.seconds)} s`,
        hypothesis: "Possible charging or battery problem; some cars vary charging voltage on purpose",
        next_step: "Have the battery and alternator tested if it repeats",
      },
    ];
  });
}

function pendingDtcs(dtcs: readonly Dtc[]): Insight[] {
  const codes = [...new Set(dtcs.filter((d) => d.kind === "pending").map((d) => d.code))].sort((a, b) =>
    a.localeCompare(b),
  );
  return codes.map((code) => ({
    rule: "pending_dtc",
    priority: "preventive",
    measured: `Pending trouble code ${code}`,
    hypothesis: "The engine computer saw a fault it has not confirmed yet",
    next_step: "Check whether it becomes a stored code on the next trips",
  }));
}

const ORDER: Record<Priority, number> = { critical: 0, attention: 1, preventive: 2 };

/** Insights of one session, most urgent first. */
export function evaluate(samples: readonly Sample[], dtcs: readonly Dtc[] = []): Insight[] {
  return [...coolant(samples), ...fuelTrim(samples), ...voltage(samples), ...pendingDtcs(dtcs)].sort(
    (a, b) => ORDER[a.priority] - ORDER[b.priority],
  );
}
