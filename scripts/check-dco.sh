#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Daniel Sterzeck Dian
# Checks the DCO sign-off of commits. Usage: check-dco.sh <base> <head>
# Every non-merge commit needs a "Signed-off-by: Name <email>" with the author's or committer's
# e-mail. A sign-off in the name of an AI assistant is not accepted: the DCO is a person's statement.
# DCO_BOT_PR=1 (set by CI for pull requests opened by Dependabot or by the release-please App): no
# person writes those commits.
# DCO_MODE=presence (push to main): the squash commit only needs a person's sign-off line anywhere
# in its message.
set -euo pipefail

base=${1:?usage: check-dco.sh <base> <head>}
head=${2:?usage: check-dco.sh <base> <head>}
if [[ "${DCO_BOT_PR:-}" == "1" ]]; then
  echo "Bot pull request: no DCO sign-off required."
  exit 0
fi

ai='@anthropic\.com>|@openai\.com>|copilot|\bclaude\b|\bcodex\b|\bgemini\b|\bcursor\b'

commits=$(git rev-list --no-merges "$base..$head")
failures=0
for sha in $commits; do
  author=$(git log -1 --format='%ae' "$sha")
  committer=$(git log -1 --format='%ce' "$sha")
  if [[ "${DCO_MODE:-}" == "presence" ]]; then
    people=$(git log -1 --format='%B' "$sha" | sed -n 's/^Signed-off-by: //p' | grep -Eiv "$ai" || true)
    if [[ -z "$people" ]]; then
      echo "::error::Commit ${sha:0:12} has no Signed-off-by from a person."
      failures=$((failures + 1))
    fi
    continue
  fi
  people=$(git log -1 --format='%(trailers:key=Signed-off-by,valueonly,unfold)' "$sha" | grep -Eiv "$ai" | sed '/^$/d' || true)
  if ! grep -Fiq -e "<$author>" -e "<$committer>" <<<"$people"; then
    echo "::error::Commit ${sha:0:12} has no Signed-off-by from its author or committer (use git commit -s)."
    failures=$((failures + 1))
  fi
done

if [[ "$failures" -gt 0 ]]; then
  exit 1
fi
echo "DCO ok."
