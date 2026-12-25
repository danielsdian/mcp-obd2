// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

/** Value of one Mode 01 PID. [pid] is two uppercase hex digits. */
data class Reading(
    val pid: String,
    val value: Double,
)

/** Decodes Mode 01 responses (SAE J1979), one frame at a time, without headers. */
object PidDecoder {
    private class Formula(
        val bytes: Int,
        val apply: (a: Int, b: Int) -> Double,
    )

    private fun one(apply: (Int) -> Double) = Formula(1) { a, _ -> apply(a) }

    private fun two(apply: (Int) -> Double) = Formula(2) { a, b -> apply(a * 256 + b) }

    private val percent = one { it * 100.0 / 255 }
    private val fuelTrim = one { it * 100.0 / 128 - 100 }
    private val temperature = one { it - 40.0 }
    private val raw = one { it.toDouble() }

    private val formulas =
        mapOf(
            "04" to percent,
            "05" to temperature,
            "06" to fuelTrim,
            "07" to fuelTrim,
            "0B" to raw,
            "0C" to two { it / 4.0 },
            "0D" to raw,
            "0E" to one { it / 2.0 - 64 },
            "0F" to temperature,
            "10" to two { it / 100.0 },
            "11" to percent,
            "2F" to percent,
            "42" to two { it / 1000.0 },
            "46" to temperature,
            "52" to percent,
            "5C" to temperature,
        )

    val supportedPids: Set<String> = formulas.keys

    /** Null when the reply is not a complete Mode 01 answer for a known PID. */
    fun decode(reply: String): Reading? {
        val bytes = parseHex(reply) ?: return null
        if (bytes.size < 3 || bytes[0] != 0x41) return null
        val pid = "%02X".format(bytes[1])
        val formula = formulas[pid] ?: return null
        val data = bytes.drop(2)
        if (data.size < formula.bytes) return null
        return Reading(pid, formula.apply(data[0], data.getOrElse(1) { 0 }))
    }
}
