package com.example.kaamconnect.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.kaamconnect.ui.theme.*
import java.text.NumberFormat
import java.util.Locale

fun formatINR(amount: Int): String {
    val formatter = NumberFormat.getCurrencyInstance(Locale("en", "IN"))
    formatter.maximumFractionDigits = 0
    return formatter.format(amount)
}

fun formatShortDate(iso: String?): String {
    if (iso.isNullOrBlank()) return ""
    return iso.take(10)
}

fun categoryIconFor(name: String?): ImageVector {
    return when (name) {
        "Sparkles" -> Icons.Default.CleaningServices
        "Droplets" -> Icons.Default.WaterDrop
        "Zap" -> Icons.Default.Bolt
        "Wrench" -> Icons.Default.Build
        "Hammer" -> Icons.Default.Handyman
        "UtensilsCrossed" -> Icons.Default.Restaurant
        "Paintbrush" -> Icons.Default.FormatPaint
        "Sprout" -> Icons.Default.Yard
        else -> Icons.Default.HomeRepairService
    }
}

@Composable
fun KaamCard(
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit
) {
    if (onClick != null) {
        Surface(
            onClick = onClick,
            modifier = modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            color = CardWhite,
            border = BorderStroke(1.dp, BorderLight),
            shadowElevation = 1.dp
        ) {
            Column(modifier = Modifier.padding(16.dp), content = content)
        }
    } else {
        Surface(
            modifier = modifier.fillMaxWidth(),
            shape = RoundedCornerShape(18.dp),
            color = CardWhite,
            border = BorderStroke(1.dp, BorderLight),
            shadowElevation = 1.dp
        ) {
            Column(modifier = Modifier.padding(16.dp), content = content)
        }
    }
}

@Composable
fun StatusBadge(status: String) {
    val (bg, fg) = when (status) {
        "OPEN", "UNDER_REVIEW" -> BlueSoft to BlueSecondary
        "APPLICATIONS_RECEIVED", "CONFIRMED" -> Color(0xFFE0E7FF) to Color(0xFF3730A3)
        "IN_PROGRESS", "URGENT", "PENDING", "WORKER_SELECTED", "INVESTIGATING" ->
            AmberSoft to Color(0xFFB45309)
        "COMPLETED", "VERIFIED", "ACCEPTED", "APPROVED", "RESOLVED", "PAID_DIRECTLY" ->
            EmeraldSoft to Color(0xFF047857)
        "CANCELLED", "REJECTED", "DISPUTED", "EMERGENCY" ->
            RoseSoft to RoseError
        else -> NavySoft to NavyPrimary
    }
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(50))
            .background(bg)
            .padding(horizontal = 10.dp, vertical = 4.dp)
    ) {
        Text(
            text = status.replace("_", " "),
            color = fg,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold
        )
    }
}

@Composable
fun KpiCard(
    title: String,
    value: String,
    subtitle: String? = null,
    icon: ImageVector,
    iconTint: Color = BlueSecondary,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null
) {
    KaamCard(modifier = modifier, onClick = onClick) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title.uppercase(),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                color = MutedText,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.size(20.dp))
        }
        Spacer(modifier = Modifier.height(8.dp))
        Text(
            text = value,
            fontSize = 22.sp,
            fontWeight = FontWeight.ExtraBold,
            color = NavyPrimary
        )
        if (!subtitle.isNullOrBlank()) {
            Spacer(modifier = Modifier.height(2.dp))
            Text(text = subtitle, fontSize = 11.sp, color = MutedText)
        }
    }
}

@Composable
fun LoadingView(label: String = "Loading...") {
    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            CircularProgressIndicator(color = BlueSecondary)
            Spacer(modifier = Modifier.height(12.dp))
            Text(label, color = MutedText, fontSize = 14.sp)
        }
    }
}

@Composable
fun EmptyStateView(title: String, subtitle: String, actionLabel: String? = null, onAction: (() -> Unit)? = null) {
    KaamCard {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 24.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(NavySoft),
                contentAlignment = Alignment.Center
            ) {
                Icon(Icons.Default.Inbox, contentDescription = null, tint = NavyPrimary, modifier = Modifier.size(28.dp))
            }
            Spacer(modifier = Modifier.height(12.dp))
            Text(title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = NavyPrimary)
            Spacer(modifier = Modifier.height(4.dp))
            Text(subtitle, fontSize = 13.sp, color = MutedText)
            if (actionLabel != null && onAction != null) {
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = onAction,
                    colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Text(actionLabel)
                }
            }
        }
    }
}
