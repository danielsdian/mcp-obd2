// SPDX-License-Identifier: AGPL-3.0-only
// Copyright (C) 2026 Daniel Sterzeck Dian
package io.github.danielsdian.obd2

private val pairs = Regex("(?:[0-9A-Fa-f]{2})+")

/** Bytes of an adapter reply such as `41 0C 1A F8`, or null for text such as `NO DATA`. */
internal fun parseHex(reply: String): List<Int>? {
    val compact = reply.filterNot { it.isWhitespace() || it == '>' }
    if (!pairs.matches(compact)) return null
    return compact.chunked(2).map { it.toInt(16) }
}
