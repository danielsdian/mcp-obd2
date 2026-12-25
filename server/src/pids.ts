// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Catalog of the standard Mode 01 PIDs (SAE J1979) the collector polls. Mirrors docs/obd2.md. */

export type PollingGroup = "fast" | "medium" | "slow";

export interface Pid {
  /** Two uppercase hex digits, or ATRV for the voltage measured by the adapter itself. */
  pid: string;
  name: string;
  unit: string;
  group: PollingGroup;
}

const pid = (code: string, name: string, unit: string, group: PollingGroup): Pid => ({ pid: code, name, unit, group });

export const PIDS: readonly Pid[] = [
  pid("04", "Calculated engine load", "%", "fast"),
  pid("0C", "Engine speed", "rpm", "fast"),
  pid("0D", "Vehicle speed", "km/h", "fast"),
  pid("11", "Throttle position", "%", "fast"),
  pid("06", "Short term fuel trim, bank 1", "%", "medium"),
  pid("07", "Long term fuel trim, bank 1", "%", "medium"),
  pid("0B", "Intake manifold pressure", "kPa", "medium"),
  pid("0E", "Timing advance", "deg", "medium"),
  pid("10", "Mass air flow", "g/s", "medium"),
  pid("42", "Control module voltage", "V", "medium"),
  pid("05", "Coolant temperature", "°C", "slow"),
  pid("0F", "Intake air temperature", "°C", "slow"),
  pid("2F", "Fuel level", "%", "slow"),
  pid("46", "Ambient temperature", "°C", "slow"),
  pid("52", "Ethanol fuel percentage", "%", "slow"),
  pid("5C", "Engine oil temperature", "°C", "slow"),
];
