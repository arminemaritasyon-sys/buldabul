package com.buldabul.app.ui.theme

import androidx.compose.material3.Typography
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.text.PlatformTextStyle
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import com.buldabul.app.R
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.unit.sp

private val InterFamily = FontFamily(
    Font(R.font.inter_variable, weight = FontWeight.Normal),
    Font(R.font.inter_variable, weight = FontWeight.Medium),
    Font(R.font.inter_variable, weight = FontWeight.SemiBold),
    Font(R.font.inter_variable, weight = FontWeight.Bold)
)

private fun appText(size: Int, line: Int, weight: FontWeight, tracking: Float = 0f) = TextStyle(
    fontFamily = InterFamily,
    fontSize = size.sp,
    lineHeight = line.sp,
    fontWeight = weight,
    letterSpacing = tracking.sp,
    platformStyle = PlatformTextStyle(includeFontPadding = false),
    lineHeightStyle = LineHeightStyle(
        alignment = LineHeightStyle.Alignment.Center,
        trim = LineHeightStyle.Trim.Both
    )
)

val BuldabulTypography = Typography(
    displayLarge = appText(28, 34, FontWeight.Bold, -0.4f),
    headlineLarge = appText(22, 28, FontWeight.SemiBold, -0.3f),
    headlineMedium = appText(20, 26, FontWeight.SemiBold, -0.3f),
    headlineSmall = appText(18, 24, FontWeight.SemiBold, -0.2f),
    titleLarge = appText(16, 22, FontWeight.SemiBold, -0.2f),
    titleMedium = appText(15, 22, FontWeight.Medium),
    bodyLarge = appText(15, 22, FontWeight.Normal),
    bodyMedium = appText(14, 20, FontWeight.Normal),
    bodySmall = appText(12, 16, FontWeight.Normal),
    labelLarge = appText(14, 20, FontWeight.Medium),
    labelMedium = appText(12, 16, FontWeight.Medium),
    labelSmall = appText(11, 14, FontWeight.SemiBold)
)

val LocalBuldabulTypography = staticCompositionLocalOf { BuldabulTypography }
