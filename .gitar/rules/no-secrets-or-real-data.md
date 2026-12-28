---
title: "No secrets and no real data"
description: "Checks that nothing from a real environment or car reaches the public repository."
when: "Every pull request, including tests, fixtures, documentation, title and description"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- No `.env`, token or real domain; the example domain is `mcp.example.com`.
- No VIN, location, GPS or trip CSV.
- No plate or tax ID in the maintenance and fuel log.
- When commenting, name the file and line without repeating the value.

Source: `AGENTS.md` (rules 3 and 4).
