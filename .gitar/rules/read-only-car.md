---
title: "Read-only on the car"
description: "Checks that nothing writes to the car or sends a raw OBD command."
when: "Pull requests that change android/ or server/"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- The app only sends the commands listed in `docs/obd2.md`, all through `CommandAllowList`; widening it needs a maintainer decision.
- No Mode 04, UDS or any other write without a maintainer decision.
- The server never sends a raw OBD command to the app.
- No invented PIDs, formulas, UUIDs or endpoints: what was neither measured nor documented stays "to verify".

Source: `AGENTS.md` (rules 1, 2 and 6) and `.coderabbit.yaml`.
