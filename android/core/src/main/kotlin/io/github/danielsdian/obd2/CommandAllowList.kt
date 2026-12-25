// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

/**
 * The only commands the collector may send to the adapter (docs/obd2.md, "Allowed commands").
 * Everything else is refused, including Mode 04 (clear codes), Mode 09 (VIN) and UDS services.
 */
object CommandAllowList {
    val adapterCommands =
        setOf("ATZ", "ATI", "ATE0", "ATL0", "ATS0", "ATH0", "ATAT1", "ATSP0", "ATDPN", "ATRV")

    /** Modes that take exactly one PID byte. Mode 02 may add a frame number. */
    private val modesWithPid = setOf("01", "02")

    /** Modes that are sent alone. */
    val modesWithoutPid = setOf("03", "07", "0A")

    val allowedModes = modesWithPid + modesWithoutPid

    private val hex = Regex("[0-9A-F]+")

    fun isAllowed(command: String): Boolean {
        // A second command must not ride along with an allowed one.
        if (command.any { it == '\r' || it == '\n' }) return false
        val normalized = command.replace(" ", "").uppercase()
        if (normalized in adapterCommands) return true
        if (!hex.matches(normalized)) return false
        return when (normalized.take(2)) {
            "01" -> normalized.length == 4
            "02" -> normalized.length == 4 || normalized.length == 6
            in modesWithoutPid -> normalized.length == 2
            else -> false
        }
    }
}
