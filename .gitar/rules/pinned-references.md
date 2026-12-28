---
title: "Pinned references and generated files"
description: "Checks pinned actions and images and files that are generated."
when: "Pull requests that change .github/workflows/, Dockerfiles, package.json, package-lock.json, CHANGELOG.md or docs/INTERFACES.md"
actions: "Comment on the offending line; do not change code, labels, reviewers, approval or merge"
type: check
---

## What to check

- Every `uses:` is pinned to a full commit SHA with the version in a comment, unless the file itself notes an exception and why.
- Base images have a stable tag pinned by digest; the server runs as a non-root user.
- A new dependency has a reason in the pull request and a license compatible with AGPL-3.0 and dual licensing.
- `package-lock.json`, `docs/INTERFACES.md` and `CHANGELOG.md` are not edited by hand.

Source: `AGENTS.md`, `CONTRIBUTING.md` and `.coderabbit.yaml`.
