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

/** A parameter is a target when one of the words of its name is one of these: `base_url`, `tableName`. */
const TARGET = /^(url|uri|path|sql|table|command|endpoint)s?$/u;
/** Keywords that hold data rather than schemas. */
const DATA = new Set(["default", "examples", "const", "enum"]);
/** Keywords whose keys are names the author chose, such as a definition called `default`, never keywords. */
const NAMED = new Set([
  "$defs",
  "definitions",
  "patternProperties",
  "dependentSchemas",
  "dependentRequired",
  "dependencies",
]);

/** Keywords that describe a schema without constraining it. */
const ANNOTATIONS = new Set(["description", "title", "$comment", "examples", "default"]);

/** An `additionalProperties` value that lets anything through under any key, such as `true` or `{}`. */
const unconstrained = (schema: unknown) =>
  schema === true ||
  (typeof schema === "object" && schema !== null && Object.keys(schema).every((key) => ANNOTATIONS.has(key)));

/** An object schema that leaves `additionalProperties` out, which JSON Schema reads as open. */
function leftOpen(schema: Record<string, unknown>): boolean {
  const object = [schema.type].flat().includes("object") || schema.properties !== undefined;
  return object && schema.additionalProperties === undefined && schema.unevaluatedProperties !== false;
}

const words = (name: string) =>
  name
    // A plural acronym is one word: `targetURLs` reads as `targetUrls`.
    .replaceAll(/[A-Z]{2,}s(?![a-z])/gu, (run) => run.charAt(0) + run.slice(1).toLowerCase())
    .replaceAll(/([a-z0-9])([A-Z])|([A-Z])([A-Z][a-z])/gu, "$1$3 $2$4")
    .toLowerCase()
    // Digits separate words too, so that `url2` is still a URL.
    .split(/[^a-z]+/u);

/** Problems of one named parameter; `name` carries the parents, as in `filter.url`. */
function namedProblems(name: string, field: string, definition: { description?: string }): string[] {
  const problems: string[] = [];
  const size = definition.description?.trim().length ?? 0;
  if (size === 0) problems.push(`parameter ${name} has no description`);
  if (size > MAX_PARAMETER_DESCRIPTION) problems.push(`parameter ${name} description is too long`);
  if (words(field).some((word) => TARGET.test(word))) problems.push(`parameter ${name} lets the model choose a target`);
  return problems;
}

/**
 * Problems of every named parameter, wherever the schema declares it. The walk follows every keyword,
 * so that none that can hold a schema is left out.
 */
function parameterProblems(node: unknown, prefix = ""): string[] {
  if (typeof node !== "object" || node === null) return [];
  // An open object lets the model send a parameter of any name, a target included.
  const open = `${prefix ? `parameter ${prefix.slice(0, -1)}` : "the input"} accepts any key`;
  const nested = Object.entries(node).flatMap(([keyword, value]) => {
    if (DATA.has(keyword)) return [];
    if (keyword === "additionalProperties" && unconstrained(value)) return [open];
    if (NAMED.has(keyword)) return Object.values(value as object).flatMap((entry) => parameterProblems(entry, prefix));
    if (keyword !== "properties") return parameterProblems(value, prefix);
    return Object.entries(value as Record<string, { description?: string }>).flatMap(([field, definition]) => [
      ...namedProblems(`${prefix}${field}`, field, definition),
      ...parameterProblems(definition, `${prefix}${field}.`),
    ]);
  });
  return leftOpen(node as Record<string, unknown>) ? [open, ...nested] : nested;
}

/** What is wrong with one tool definition, as a client sees it. An empty list means it passes. */
export function toolProblems(tool: Tool): string[] {
  const problems: string[] = [];
  if (!/^[a-z]+(_[a-z0-9]+)+$/u.test(tool.name)) problems.push("name is not snake_case verb_object");

  const length = tool.description?.trim().length ?? 0;
  if (length <= 20) problems.push("description is missing or too short");
  if (length > MAX_DESCRIPTION) problems.push("description is over the ceiling");

  const properties = tool.inputSchema.properties ?? {};
  problems.push(...parameterProblems(tool.inputSchema));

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
