package com.buldabul.app.ui.theme

import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color

@Immutable
data class BuldabulColors(
    val bg: Color = Color(0xFFF6F6F8),
    val surface: Color = Color(0xFFFFFFFF),
    val surfaceMuted: Color = Color(0xFFF1F1F4),
    val ink: Color = Color(0xFF101014),
    val inkSecondary: Color = Color(0xFF5B5B66),
    val inkTertiary: Color = Color(0xFF9797A2),
    val line: Color = Color(0xFFE9E9EE),
    val brand: Color = Color(0xFFF27A1A),
    val brandPressed: Color = Color(0xFFDB6A0E),
    val brandSoft: Color = Color(0xFFFFF2E7),
    val brandInk: Color = Color(0xFFC2540A),
    val success: Color = Color(0xFF14A44D),
    val successSoft: Color = Color(0xFFE8F7EE),
    val danger: Color = Color(0xFFE5484D),
    val dangerSoft: Color = Color(0xFFFDECEC),
    val star: Color = Color(0xFFF5A524),
    val discoverBar: Color = Color(0xE6101014),
    val onDiscover: Color = Color(0xFFFFFFFF)
)

val DefaultBuldabulColors = BuldabulColors()
val LocalBuldabulColors = staticCompositionLocalOf { DefaultBuldabulColors }
