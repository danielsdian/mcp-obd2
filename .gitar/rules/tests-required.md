---
title: "Tests come with the code"
description: "Checks that new or fixed code arrives with automated tests."
when: "Pull requests that change source code, not those limited to documentation or configuration"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- Every new feature comes with tests in the same pull request.
- Every bug fix comes with a test that fails without the fix.
- No test is disabled, skipped or weakened to make CI pass.
- Everything in the repository is in English.

Source: `CONTRIBUTING.md` (Test policy) and `AGENTS.md` (Language).
