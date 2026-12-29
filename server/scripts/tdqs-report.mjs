// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
/**
 * What scripts/tdqs.mjs decides and prints, kept apart from the built server and the CLI so that
 * test/tdqs.test.ts can drive it without either.
 */

const line = (text) =>
  String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();

/** The score as Markdown: the table, lowest first, then what to fix. */
function scoreLines(score, count) {
  const overall = score.serverScore;
  const worstFirst = [...(score.tools ?? [])].sort((x, y) => x.tdqs - y.tdqs);
  const lines = [
    `## TDQS\n\nServer: ${overall?.overallTier ?? "-"} ${overall?.overallScore ?? "-"} (${count} tools)\n`,
    "| Tool | Tier | Score |\n| :---- | :---- | :---- |",
    ...worstFirst.map((tool) => `| \`${tool.name}\` | ${tool.tier} | ${tool.tdqs} |`),
    // The server coherence comment and every dimension comment below 5.
    `\n### Comments\n\n- **Coherence:** ${line(overall?.coherenceSummary)}`,
  ];
  for (const risk of overall?.shadowingRisks ?? []) {
    lines.push(`- **Shadowing:** \`${risk.tool}\` and \`${risk.cheaperSibling}\`: ${line(risk.justification)}`);
  }
  for (const tool of worstFirst) {
    for (const [dimension, comment] of Object.entries(tool.justifications ?? {})) {
      if (comment?.score < 5) {
        lines.push(`- \`${tool.name}\` **${dimension} ${comment.score}:** ${line(comment.justification)}`);
      }
    }
  }
  return lines;
}

/** `cli(command, extra, env)` runs one TDQS command and resolves to its JSON output. */
export async function evaluate({ tools, apiKey, site, cli, report, log = console.log, logError = console.error }) {
  if (tools.length === 0) {
    report("TDQS: the server lists no tools yet, so there is nothing to score.");
    return;
  }
  if (!apiKey) {
    report("TDQS: skipped, TDQS_API_KEY is not set.");
    return;
  }
  try {
    await cli("lint", ["--fail-on", "never"], {});
    const score = await cli("score", ["--hosted", site], { TDQS_API_KEY: apiKey });
    for (const text of scoreLines(score, tools.length)) report(text);
  } catch (error) {
    // The daily quota is shared with other repositories and is not a defect.
    if (/\b429\b/.test(error.stderr ?? "")) {
      report("TDQS: daily quota of tdqs.dev used up; run the workflow again after 00:00 UTC.");
      return;
    }
    // Informative: a warning, so that an unreachable tdqs.dev never marks a release run as failed. A job
    // that calls a reusable workflow cannot use continue-on-error.
    log("::warning::TDQS evaluation failed");
    report("TDQS: the evaluation failed; see the job log.");
    logError(String(error.stderr || error.message).replaceAll(apiKey, "***"));
  }
}
