package com.buldabul.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.ReadOnlyComposable

private val BuldabulScheme = lightColorScheme(
    primary = DefaultBuldabulColors.brand,
    onPrimary = DefaultBuldabulColors.surface,
    secondary = DefaultBuldabulColors.brandInk,
    background = DefaultBuldabulColors.bg,
    onBackground = DefaultBuldabulColors.ink,
    surface = DefaultBuldabulColors.surface,
    onSurface = DefaultBuldabulColors.ink,
    surfaceVariant = DefaultBuldabulColors.surfaceMuted,
    outline = DefaultBuldabulColors.line,
    error = DefaultBuldabulColors.danger
)

@Composable
fun BuldabulTheme(content: @Composable () -> Unit) {
    CompositionLocalProvider(
        LocalBuldabulColors provides DefaultBuldabulColors,
        LocalBuldabulSpacing provides BuldabulSpacing(),
        LocalBuldabulShapes provides BuldabulShapes(),
        LocalBuldabulTypography provides BuldabulTypography
    ) {
        MaterialTheme(
            colorScheme = BuldabulScheme,
            typography = BuldabulTypography,
            content = content
        )
    }
}

val MaterialTheme.buldabulColors
    @Composable @ReadOnlyComposable get() = LocalBuldabulColors.current
val MaterialTheme.buldabulSpacing
    @Composable @ReadOnlyComposable get() = LocalBuldabulSpacing.current
val MaterialTheme.buldabulShapes
    @Composable @ReadOnlyComposable get() = LocalBuldabulShapes.current
