// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/** Rules every MCP tool definition has to meet (docs/tdqs.md). */
import type { Tool } from "@modelcontextprotocol/client";

/**
 * Safety ceiling for a tool description, not a target: there are reports of clients cutting at 2,048
 * characters. Detail is worth more than brevity; put the essential part first.
 */
export const MAX_DESCRIPTION = 2_000;
export const MAX_PARAMETER_DESCRIPTION = 300;

interface Schema {
  description?: string;
  properties?: Record<string, Schema>;
  items?: Schema | Schema[];
  anyOf?: Schema[];
  oneOf?: Schema[];
  allOf?: Schema[];
  additionalProperties?: Schema | boolean;
  patternProperties?: Record<string, Schema>;
  $defs?: Record<string, Schema>;
}

/** Problems of every named parameter, at any depth; nested ones are reported as `parent.child`. */
function parameterProblems(schema: Schema, prefix = ""): string[] {
  const problems: string[] = [];
  for (const [field, definition] of Object.entries(schema.properties ?? {})) {
    const name = `${prefix}${field}`;
    const size = definition.description?.trim().length ?? 0;
    if (size === 0) problems.push(`parameter ${name} has no description`);
    if (size > MAX_PARAMETER_DESCRIPTION) problems.push(`parameter ${name} description is too long`);
    if (/^(url|uri|path|sql|table|command|endpoint)$/i.test(field)) {
      problems.push(`parameter ${name} lets the model choose a target`);
    }
    problems.push(...parameterProblems(definition, `${name}.`));
  }
  const { items = [], anyOf = [], oneOf = [], allOf = [], additionalProperties, patternProperties, $defs } = schema;
  const inner = [
    ...[items, anyOf, oneOf, allOf].flat(),
    ...(typeof additionalProperties === "object" ? [additionalProperties] : []),
    ...Object.values(patternProperties ?? {}),
    ...Object.values($defs ?? {}),
  ];
  for (const child of inner) problems.push(...parameterProblems(child, prefix));
  return problems;
}

/** What is wrong with one tool definition, as a client sees it. An empty list means it passes. */
export function toolProblems(tool: Tool): string[] {
  const problems: string[] = [];
  if (!/^[a-z]+(_[a-z0-9]+)+$/.test(tool.name)) problems.push("name is not snake_case verb_object");

  const length = tool.description?.trim().length ?? 0;
  if (length <= 20) problems.push("description is missing or too short");
  if (length > MAX_DESCRIPTION) problems.push("description is over the ceiling");

  const input = tool.inputSchema as Schema;
  const properties = input.properties ?? {};
  problems.push(...parameterProblems(input));

  if (!tool.outputSchema) problems.push("no output schema");

  const { readOnlyHint, destructiveHint } = tool.annotations ?? {};
  if (typeof readOnlyHint !== "boolean" || typeof destructiveHint !== "boolean") {
    problems.push("readOnlyHint and destructiveHint must be set");
  } else if (readOnlyHint && destructiveHint) {
    problems.push("a read tool cannot be destructive");
  } else if (!readOnlyHint && !("preview_id" in properties && "confirm" in properties)) {
    // ADR 0005: every write is previewed, then confirmed.
    problems.push("a write tool needs preview_id and confirm");
  }
  return problems;
}
