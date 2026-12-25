// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

import java.io.File
import kotlin.random.Random
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFalse
import kotlin.test.assertTrue

class CommandAllowListTest {
    @Test
    fun `allows the read commands`() {
        listOf("ATZ", "atrv", "010C", "01 0C", "0202", "020200", "03", "07", "0A").forEach {
            assertTrue(CommandAllowList.isAllowed(it), it)
        }
    }

    @Test
    fun `refuses anything that writes, identifies the car or is malformed`() {
        val refused =
            listOf(
                "04",
                "0902",
                "1001",
                "1101",
                "14FFFFFF",
                "22F190",
                "2701",
                "2E0100",
                "3101",
                "3E00",
                "ATSH7E0",
                "ATPP",
                "ATMA",
                "01",
                "010C0D",
                "0300",
                "",
                "ZZ",
                "01ZZ",
                "010C\r04",
                "010C\n04",
                "03\r",
            )
        refused.forEach { assertFalse(CommandAllowList.isAllowed(it), it) }
    }

    @Test
    fun `random input only passes when it is a read mode or a listed adapter command`() {
        val random = Random(1)
        val alphabet = "0123456789ABCDEFTSHPZ \r"
        repeat(20_000) {
            val command = String(CharArray(random.nextInt(0, 8)) { alphabet[random.nextInt(alphabet.length)] })
            if (CommandAllowList.isAllowed(command)) {
                val normalized = command.replace(" ", "")
                assertTrue(
                    normalized in CommandAllowList.adapterCommands ||
                        normalized.take(2) in CommandAllowList.allowedModes,
                    command,
                )
            }
        }
    }

    @Test
    fun `matches the allowed commands in the documentation`() {
        val section =
            File(System.getProperty("repository.dir"), "docs/obd2.md")
                .readText()
                .substringAfter("## Allowed commands")
                .substringBefore("Mode `09`")

        fun quoted(line: String) = Regex("`([0-9A-Z]+)`").findAll(line).map { it.groupValues[1] }.toSet()

        fun line(prefix: String) = section.lineSequence().first { it.startsWith(prefix) }

        assertEquals(CommandAllowList.adapterCommands, quoted(line("- Adapter:")))
        assertEquals(CommandAllowList.allowedModes, quoted(line("- Car:")))
    }
}
