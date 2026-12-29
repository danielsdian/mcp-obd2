---
title: "Tool definitions follow the TDQS guide"
description: "Checks descriptions, parameters, schemas and annotations of MCP tools."
when: "Pull requests that add or change tools, descriptions or schemas in server/src/"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- Name is snake_case `verb_object`.
- The description is detailed: what the tool does and returns, when to use it and when not (naming the other tool), and the behavior that changes its use (pagination, cuts, errors, what it never writes). No sentence limit; 2,000 characters is a safety ceiling, not a target. Essential part first, full sentences, one subject per paragraph.
- Every claim matches the code. Nothing is invented (authentication, rate limits, errors).
- Every parameter is described, with how its value is interpreted, and the schema bounds it.
- There is an output schema, and `readOnlyHint` and `destructiveHint` tell the truth.
- A change of name, mode or parameter updates `docs/INTERFACES.md` (`npm run interfaces`).

Source: `docs/tdqs.md` and `server/AGENTS.md`.
