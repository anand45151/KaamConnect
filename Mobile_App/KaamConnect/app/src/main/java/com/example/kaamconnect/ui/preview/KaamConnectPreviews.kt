package com.example.kaamconnect.ui.preview

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.kaamconnect.ui.components.KaamCard
import com.example.kaamconnect.ui.components.KpiCard
import com.example.kaamconnect.ui.components.StatusBadge
import com.example.kaamconnect.ui.components.formatINR
import com.example.kaamconnect.ui.theme.*

@Preview(name = "1. Login Screen", showBackground = true, showSystemUi = true)
@Composable
fun LoginScreenPreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(20.dp)
        ) {
            Spacer(modifier = Modifier.height(24.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .size(44.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(NavyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.HomeRepairService, contentDescription = null, tint = AmberAccent)
                }
                Spacer(modifier = Modifier.width(10.dp))
                Column {
                    Text("KaamConnect", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                    Text("Find Work. Get Help. Get It Done.", fontSize = 11.sp, color = MutedText)
                }
            }
            Spacer(modifier = Modifier.height(24.dp))
            KaamCard {
                Text("Sign in to your account", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                Text("Household, Worker, or Admin Portal", fontSize = 13.sp, color = MutedText)
                Spacer(modifier = Modifier.height(16.dp))
                OutlinedTextField(
                    value = "customer@kaamconnect.in",
                    onValueChange = {},
                    label = { Text("Email or 10-digit Mobile") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                Spacer(modifier = Modifier.height(10.dp))
                OutlinedTextField(
                    value = "••••••••",
                    onValueChange = {},
                    label = { Text("Password") },
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                Spacer(modifier = Modifier.height(16.dp))
                Button(
                    onClick = {},
                    colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("Sign In", fontWeight = FontWeight.Bold)
                }
                Spacer(modifier = Modifier.height(16.dp))
                Text("ONE-CLICK DEMO ACCOUNTS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = MutedText)
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    OutlinedButton(onClick = {}, modifier = Modifier.weight(1f)) { Text("Customer", fontSize = 12.sp) }
                    OutlinedButton(onClick = {}, modifier = Modifier.weight(1f)) { Text("Worker", fontSize = 12.sp) }
                    OutlinedButton(onClick = {}, modifier = Modifier.weight(1f)) { Text("Admin", fontSize = 12.sp) }
                }
            }
        }
    }
}

@Preview(name = "2. Customer Dashboard", showBackground = true, showSystemUi = true)
@Composable
fun CustomerDashboardPreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.linearGradient(listOf(NavyPrimary, Color(0xFF1D487C))))
                    .padding(20.dp)
            ) {
                Column {
                    Text("Namaste, Priya!", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.ExtraBold)
                    Text("Find verified local help around your home", color = Color.White.copy(alpha = 0.8f), fontSize = 13.sp)
                    Spacer(modifier = Modifier.height(14.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = {},
                            colors = ButtonDefaults.buttonColors(containerColor = AmberAccent, contentColor = NavyPrimary),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.AddCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Post a New Job", fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = {},
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("Find Workers")
                        }
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                KpiCard("Active Bookings", "2", icon = Icons.Default.Work, modifier = Modifier.weight(1f))
                KpiCard("Applications", "4", icon = Icons.Default.Description, iconTint = AmberAccent, modifier = Modifier.weight(1f))
            }

            Text("Active Bookings", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Ceiling Fan & LED Installation", fontWeight = FontWeight.Bold, color = NavyPrimary)
                    StatusBadge("CONFIRMED")
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text("Worker: Rajesh Kumar • ${formatINR(750)}", fontSize = 13.sp, color = MutedText)
            }

            Text("Recommended Verified Workers", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            KaamCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier.size(44.dp).clip(CircleShape).background(NavyPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("R", color = Color.White, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Rajesh Kumar", fontWeight = FontWeight.Bold, color = NavyPrimary)
                            Spacer(modifier = Modifier.width(4.dp))
                            Icon(Icons.Default.Verified, contentDescription = null, tint = EmeraldSuccess, modifier = Modifier.size(16.dp))
                        }
                        Text("7 yrs exp • Andheri West", fontSize = 12.sp, color = MutedText)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text("4.8 ★", fontWeight = FontWeight.Bold, color = AmberAccent, fontSize = 13.sp)
                        Text("${formatINR(350)}/hr", fontWeight = FontWeight.Bold, color = EmeraldSuccess, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}

@Preview(name = "3. Worker Dashboard", showBackground = true, showSystemUi = true)
@Composable
fun WorkerDashboardPreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.linearGradient(listOf(NavyPrimary, Color(0xFF1D487C))))
                    .padding(20.dp)
            ) {
                Column {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text("Welcome, Rajesh!", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.ExtraBold)
                        StatusBadge("VERIFIED")
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Profile Completion: 95%", color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
                    Spacer(modifier = Modifier.height(6.dp))
                    LinearProgressIndicator(
                        progress = { 0.95f },
                        color = AmberAccent,
                        trackColor = Color.White.copy(alpha = 0.2f),
                        modifier = Modifier.fillMaxWidth(0.75f).height(6.dp).clip(RoundedCornerShape(50))
                    )
                    Spacer(modifier = Modifier.height(14.dp))
                    Button(
                        onClick = {},
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldSuccess),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Default.ToggleOn, contentDescription = null)
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Available for Work", fontWeight = FontWeight.Bold)
                    }
                }
            }

            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                KpiCard("Monthly Earnings", formatINR(14500), "Today: ${formatINR(750)}", Icons.Default.CurrencyRupee, EmeraldSuccess, Modifier.weight(1f))
                KpiCard("Rating", "4.8 ★", "12 reviews", Icons.Default.Star, AmberAccent, Modifier.weight(1f))
            }

            Text("Available Jobs Near You", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("Electrical", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                    StatusBadge("URGENT")
                }
                Spacer(modifier = Modifier.height(4.dp))
                Text("2BHK Switchboard & Inverter Wiring", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Text("Andheri West, Mumbai (400053)", fontSize = 12.sp, color = MutedText)
                Spacer(modifier = Modifier.height(8.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${formatINR(600)} – ${formatINR(950)}", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                    Text("View & Apply →", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = BlueSecondary)
                }
            }
        }
    }
}

@Preview(name = "4. Chat & Notifications", showBackground = true, showSystemUi = true)
@Composable
fun ChatAndNotificationsPreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text("Booking Chat", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Start) {
                Surface(
                    color = CardWhite,
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, BorderLight)
                ) {
                    Text("Namaste! I will arrive at 10:30 AM.", modifier = Modifier.padding(12.dp), fontSize = 13.sp, color = InkText)
                }
            }
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                Surface(color = NavyPrimary, shape = RoundedCornerShape(16.dp)) {
                    Text("Great, please share gate code at security.", modifier = Modifier.padding(12.dp), fontSize = 13.sp, color = Color.White)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(value = "", onValueChange = {}, placeholder = { Text("Type a message...") }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(14.dp))
                Spacer(modifier = Modifier.width(8.dp))
                IconButton(onClick = {}, modifier = Modifier.size(48.dp).background(NavyPrimary, RoundedCornerShape(14.dp))) {
                    Icon(Icons.AutoMirrored.Filled.Send, contentDescription = null, tint = Color.White)
                }
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text("Notifications", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = BlueSoft.copy(alpha = 0.55f),
                border = BorderStroke(1.dp, BlueSecondary.copy(alpha = 0.4f)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.CheckCircle, contentDescription = null, tint = EmeraldSuccess)
                    Spacer(modifier = Modifier.width(10.dp))
                    Column {
                        Text("Booking Confirmed!", fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, color = NavyPrimary)
                        Text("Rajesh Kumar accepted your electrical job.", fontSize = 12.sp, color = InkText)
                    }
                }
            }
        }
    }
}

@Preview(name = "5. Customer Profile", showBackground = true, showSystemUi = true)
@Composable
fun CustomerProfilePreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text("My Profile", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            KaamCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier.size(54.dp).clip(CircleShape).background(NavyPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("P", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text("Priya Sharma", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Text("customer@kaamconnect.in", fontSize = 13.sp, color = MutedText)
                        Spacer(modifier = Modifier.height(4.dp))
                        StatusBadge("HOUSEHOLD")
                    }
                }
            }
            KaamCard {
                Text("Saved Household Addresses", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(8.dp))
                Text("HOME", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                Text("Flat 402, Sea Breeze CHS, Lokhandwala", fontSize = 13.sp, color = InkText)
                Text("Andheri West, Mumbai - 400053", fontSize = 12.sp, color = MutedText)
            }
            Button(
                onClick = {},
                colors = ButtonDefaults.buttonColors(containerColor = RoseError),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                Text("Sign Out", fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Preview(name = "6. Worker Profile & KYC", showBackground = true, showSystemUi = true)
@Composable
fun WorkerProfilePreview() {
    KaamConnectTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(SurfaceBackground)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Worker Profile & KYC", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                StatusBadge("VERIFIED")
            }
            KaamCard {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier.size(54.dp).clip(RoundedCornerShape(16.dp)).background(NavyPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("R", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.width(14.dp))
                    Column {
                        Text("Rajesh Kumar", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Text("worker@kaamconnect.in", fontSize = 12.sp, color = MutedText)
                        Text("4.8 ★ (12 reviews) • 18 jobs", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = AmberAccent)
                    }
                }
            }
            KaamCard {
                Text("Skills & Service Areas", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(6.dp))
                Text("Electrical • Switchboard, Fan & Inverter Wiring", fontSize = 13.sp, color = InkText)
                Text("Andheri West, Mumbai (400053)", fontSize = 12.sp, color = MutedText)
            }
            KaamCard {
                Text("Identity Verification (KYC)", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(6.dp))
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("AADHAAR (XXXX-XXXX-4821)", fontSize = 13.sp, color = InkText)
                    StatusBadge("APPROVED")
                }
            }
        }
    }
}
