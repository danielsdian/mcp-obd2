---
title: "Server writes need preview and confirmation"
description: "Checks that MCP tools stay read-only except the maintenance and fuel log."
when: "Pull requests that change server/"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- MCP tools are read-only, except the maintenance and fuel log tools of ADR 0005.
- Those write only their own tables, after a preview and a confirmation.
- No tool takes SQL, a URL or a table name.
- Validation errors report paths and codes, never received values.
- An upload format change updates `src/ingest.ts`, `docs/data-format.md` and `db/schema.sql` together.

Source: `.coderabbit.yaml` and ADR 0005.
