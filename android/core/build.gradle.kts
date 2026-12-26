// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    kotlin("jvm")
    id("org.jetbrains.kotlinx.kover")
    id("org.jlleitschuh.gradle.ktlint")
}

dependencies {
    testImplementation(kotlin("test"))
}

// Java 17 bytecode, so the future Android app can consume the module.
kotlin {
    compilerOptions {
        jvmTarget.set(JvmTarget.JVM_17)
    }
}

java {
    targetCompatibility = JavaVersion.VERSION_17
}

// Same sources, same bytes (scripts/check-repeatable-build.sh).
tasks.withType<AbstractArchiveTask>().configureEach {
    isPreserveFileTimestamps = false
    isReproducibleFileOrder = true
}

tasks.test {
    useJUnitPlatform()
    // Shared with the TypeScript tests and the docs.
    val repository = rootProject.projectDir.parentFile
    inputs.dir(repository.resolve("testdata"))
    inputs.file(repository.resolve("docs/obd2.md"))
    systemProperty("repository.dir", repository.absolutePath)
}

kover {
    reports {
        verify {
            rule {
                minBound(90)
            }
        }
    }
}

tasks.check {
    dependsOn("koverVerify")
}

ktlint {
    version.set("1.8.0")
}
