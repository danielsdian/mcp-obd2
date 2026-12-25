// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

import java.io.File
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNotNull
import kotlin.test.assertNull

class PidDecoderTest {
    private val vectors =
        File(System.getProperty("repository.dir"), "testdata/pid-vectors.tsv")
            .readLines()
            .filter { it.isNotBlank() && !it.startsWith("#") }
            .map { it.split("\t") }

    @Test
    fun `decodes every shared test vector`() {
        vectors.forEach { (pid, reply, value) ->
            val reading = assertNotNull(PidDecoder.decode(reply), reply)
            assertEquals(pid, reading.pid)
            assertEquals(value.toDouble(), reading.value, 0.001, reply)
        }
    }

    @Test
    fun `has a test vector for every supported PID`() {
        assertEquals(PidDecoder.supportedPids, vectors.map { it[0] }.toSet())
    }

    @Test
    fun `accepts the adapter reply without spaces and with a prompt`() {
        assertEquals(Reading("0C", 1726.0), PidDecoder.decode("410C1AF8\r>"))
    }

    @Test
    fun `returns nothing for unusable replies`() {
        listOf(
            "",
            "NO DATA",
            "?",
            "41",
            "41 0C",
            "41 0C 1A",
            "43 01 03 00",
            "41 FF 00",
            "41 0C 1A F",
            "7F 01 12",
        ).forEach { assertNull(PidDecoder.decode(it), it) }
    }
}
