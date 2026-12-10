package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

private val LightColorScheme = lightColorScheme(
    primary = CivicNavy,
    onPrimary = Color.White,
    primaryContainer = CivicNavyContainer,
    onPrimaryContainer = OnCivicNavyContainer,
    secondary = SaffronAccent,
    onSecondary = Color.White,
    secondaryContainer = SaffronSoft,
    onSecondaryContainer = OnSaffronContainer,
    tertiary = SevaEmerald,
    onTertiary = Color.White,
    tertiaryContainer = SevaEmeraldContainer,
    onTertiaryContainer = OnSevaEmeraldContainer,
    background = WarmParchment,
    onBackground = InkPrimary,
    surface = WarmSurface,
    onSurface = InkPrimary,
    surfaceVariant = WarmSurfaceVariant,
    onSurfaceVariant = InkSecondary,
    outline = WarmOutline,
    error = IneligibleRed,
    onError = Color.White,
    errorContainer = IneligibleRedBg,
    onErrorContainer = IneligibleRed
)

private val DarkColorScheme = darkColorScheme(
    primary = DarkPrimary,
    onPrimary = CivicNavy,
    primaryContainer = CivicNavyLight,
    onPrimaryContainer = Color.White,
    secondary = DarkSecondary,
    onSecondary = OnSaffronContainer,
    secondaryContainer = Color(0xFF5A270D),
    onSecondaryContainer = SaffronSoft,
    tertiary = DarkTertiary,
    onTertiary = OnSevaEmeraldContainer,
    tertiaryContainer = Color(0xFF0A4D3C),
    onTertiaryContainer = SevaEmeraldContainer,
    background = DarkBackground,
    onBackground = DarkOnSurface,
    surface = DarkSurface,
    onSurface = DarkOnSurface,
    surfaceVariant = DarkSurfaceVariant,
    onSurfaceVariant = DarkOnSurfaceVariant,
    outline = DarkOutline,
    error = Color(0xFFFCA5A5),
    onError = Color(0xFF450A0A)
)

val YojanaShapes = Shapes(
    small = RoundedCornerShape(10.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

@Composable
fun YojanaMitraTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
    MaterialTheme(
        colorScheme = colorScheme,
        typography = YojanaTypography,
        shapes = YojanaShapes,
        content = content
    )
}
