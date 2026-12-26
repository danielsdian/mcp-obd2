// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
plugins {
    // Held at 2.4.x: CodeQL cannot analyze Kotlin 2.5 yet (see .github/dependabot.yml).
    kotlin("jvm") version "2.4.21" apply false
    id("org.jetbrains.kotlinx.kover") version "0.9.11" apply false
    id("org.jlleitschuh.gradle.ktlint") version "15.0.1" apply false
}
