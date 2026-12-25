// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class DtcDecoderTest {
    @Test
    fun `decodes a CAN reply with a count byte`() {
        assertEquals(
            listOf("P0300", "C0123"),
            DtcDecoder.decode("43 02 03 00 41 23", DtcKind.STORED, hasCountByte = true),
        )
    }

    @Test
    fun `decodes a reply padded with zeros and no count byte`() {
        assertEquals(
            listOf("P0171"),
            DtcDecoder.decode("47 01 71 00 00 00 00", DtcKind.PENDING, hasCountByte = false),
        )
    }

    @Test
    fun `covers the four code families`() {
        assertEquals(
            listOf("P0001", "C0002", "B0003", "U3FFF"),
            DtcDecoder.decode("4A 00 01 40 02 80 03 FF FF", DtcKind.PERMANENT, hasCountByte = false),
        )
    }

    @Test
    fun `reports no codes as an empty list`() {
        assertEquals(emptyList(), DtcDecoder.decode("43 00", DtcKind.STORED, hasCountByte = true))
    }

    @Test
    fun `returns nothing when the reply does not fit`() {
        listOf("NO DATA", "41 0C 1A F8", "43 01", "43", "43 02 03 00", "43 01 03").forEach {
            assertNull(DtcDecoder.decode(it, DtcKind.STORED, hasCountByte = true), it)
        }
    }
}
