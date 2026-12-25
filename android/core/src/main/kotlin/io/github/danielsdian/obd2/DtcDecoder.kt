// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

/** Where a trouble code came from; [mode] is the request that reads it. */
enum class DtcKind(
    val mode: String,
) {
    STORED("03"),
    PENDING("07"),
    PERMANENT("0A"),
}

/**
 * Decodes single-frame trouble code responses (SAE J1979 and J2012), without headers.
 * Multi-frame responses are not handled yet and must be verified on the real adapter.
 */
object DtcDecoder {
    private const val RESPONSE_OFFSET = 0x40

    /**
     * @param hasCountByte true on CAN (ISO 15765-4), where a byte with the number of codes follows
     * the response mode. Returns null when the reply does not fit, and an empty list for no codes.
     */
    fun decode(
        reply: String,
        kind: DtcKind,
        hasCountByte: Boolean,
    ): List<String>? {
        val bytes = parseHex(reply) ?: return null
        if (bytes.first() != kind.mode.toInt(16) + RESPONSE_OFFSET) return null
        val data = bytes.drop(if (hasCountByte) 2 else 1)
        if (data.size % 2 != 0) return null
        val codes =
            data
                .chunked(2)
                .filterNot { (a, b) -> a == 0 && b == 0 }
                .map { (a, b) -> code(a, b) }
        if (hasCountByte && (bytes.size < 2 || bytes[1] != codes.size)) return null
        return codes
    }

    private fun code(
        a: Int,
        b: Int,
    ): String = "PCBU"[a shr 6] + "%X%X%02X".format((a shr 4) and 0x3, a and 0xF, b)
}
