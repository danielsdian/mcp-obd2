#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-only
# Copyright (C) 2026 Daniel Sterzeck Dian
# Builds the server, its npm package and the Kotlin module twice and fails if the outputs differ.
# Usage: check-repeatable-build.sh (after `npm ci` in server/).
set -euo pipefail

cd "$(dirname "$0")/.."
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

build() {
  rm -rf server/dist android/core/build
  (cd server && npm run build --silent)
  gradle -p android --no-build-cache --quiet :core:jar
  find server/dist android/core/build/libs -type f -print0 | sort -z | xargs -0 sha256sum >"$work/$1"
  mkdir "$work/$1.pack"
  (cd server && npm pack --silent --ignore-scripts --pack-destination "$work/$1.pack" >/dev/null)
  (cd "$work/$1.pack" && sha256sum -- *.tgz) >>"$work/$1"
}

build first
# A second of difference is enough to show timestamps leaking into an archive.
sleep 2
build second

if ! diff -u "$work/first" "$work/second"; then
  echo "::error::The build is not repeatable."
  exit 1
fi
echo "Repeatable build: $(wc -l <"$work/first") files identical."
