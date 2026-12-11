package com.example.kaamconnect.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val KaamConnectColorScheme = lightColorScheme(
    primary = NavyPrimary,
    onPrimary = Color.White,
    primaryContainer = NavySoft,
    onPrimaryContainer = NavyPrimary,
    secondary = BlueSecondary,
    onSecondary = Color.White,
    secondaryContainer = BlueSoft,
    onSecondaryContainer = BlueSecondary,
    tertiary = AmberAccent,
    onTertiary = NavyPrimary,
    tertiaryContainer = AmberSoft,
    onTertiaryContainer = NavyPrimary,
    background = SurfaceBackground,
    onBackground = InkText,
    surface = CardWhite,
    onSurface = InkText,
    surfaceVariant = NavySoft,
    onSurfaceVariant = MutedText,
    outline = BorderLight,
    error = RoseError,
    onError = Color.White
)

@Composable
fun KaamConnectTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = KaamConnectColorScheme,
        typography = Typography,
        content = content
    )
}
