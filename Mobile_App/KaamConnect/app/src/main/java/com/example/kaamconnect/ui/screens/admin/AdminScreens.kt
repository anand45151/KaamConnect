package com.example.kaamconnect.ui.screens.admin

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.kaamconnect.data.local.SessionManager
import com.example.kaamconnect.data.model.*
import com.example.kaamconnect.data.remote.ApiClient
import com.example.kaamconnect.ui.components.*
import com.example.kaamconnect.ui.theme.*
import com.example.kaamconnect.ui.viewmodel.AuthViewModel
import kotlinx.coroutines.launch

@Composable
fun AdminDashboardScreen(
    sessionManager: SessionManager,
    authViewModel: AuthViewModel
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    var statsResp by remember { mutableStateOf<AdminStatsResponse?>(null) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        try {
            statsResp = api.getAdminStats()
        } catch (_: Exception) {
        } finally {
            loading = false
        }
    }

    if (loading || statsResp == null) {
        LoadingView("Loading admin analytics...")
        return
    }

    val s = statsResp!!.stats

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("Admin Control Center", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                    Text("Platform metrics & moderation", fontSize = 12.sp, color = MutedText)
                }
                IconButton(onClick = { authViewModel.logout() }) {
                    Icon(Icons.Default.Logout, contentDescription = "Logout", tint = RoseError)
                }
            }
        }

        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Total Users", "${s.totalUsers}", "${s.totalCustomers}C • ${s.totalWorkers}W", Icons.Default.People, BlueSecondary, Modifier.weight(1f))
                KpiCard("Pending KYC", "${s.pendingVerifications}", "${s.verifiedWorkers} verified", Icons.Default.VerifiedUser, AmberAccent, Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Total Jobs", "${s.totalJobs}", "${s.openJobs} open", Icons.Default.Work, NavyPrimary, Modifier.weight(1f))
                KpiCard("Volume", formatINR(s.totalBookingVolumeInr), "${s.openComplaints} complaints", Icons.Default.CurrencyRupee, EmeraldSuccess, Modifier.weight(1f))
            }
        }

        item {
            Text("Recent Jobs", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
        }
        items(statsResp!!.recentJobs) { j ->
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(j.title, fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Text("${j.category?.name ?: ""} • ${j.city}", fontSize = 12.sp, color = MutedText)
                    }
                    StatusBadge(j.status)
                }
            }
        }
    }
}

@Composable
fun AdminUsersScreen(sessionManager: SessionManager) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var users by remember { mutableStateOf<List<UserDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                users = api.getAdminUsers().users
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading) {
        LoadingView("Loading users...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Text("User Management", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        }
        items(users) { u ->
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(u.name, fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Text("${u.email} • ${u.role}", fontSize = 12.sp, color = MutedText)
                    }
                    if (u.role != "ADMIN") {
                        OutlinedButton(
                            onClick = {
                                scope.launch {
                                    api.suspendUser(u.id, mapOf("isSuspended" to !u.isSuspended))
                                    load()
                                }
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text(if (u.isSuspended) "Restore" else "Suspend", fontSize = 12.sp, color = if (u.isSuspended) EmeraldSuccess else RoseError)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun AdminVerificationsScreen(sessionManager: SessionManager) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var workers by remember { mutableStateOf<List<WorkerProfileDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                workers = api.getAdminVerifications().workers
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading) {
        LoadingView("Loading verification requests...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Text("Worker Verification", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        }
        items(workers) { w ->
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(w.user?.name ?: "Worker", fontWeight = FontWeight.Bold, color = NavyPrimary)
                    StatusBadge(w.verificationStatus)
                }
                Text("${w.user?.email ?: ""} • ${w.experienceYears} yrs exp", fontSize = 12.sp, color = MutedText)
                w.documents.forEach { d ->
                    Text("Doc: ${d.docType} (${d.docNumberMasked})", fontSize = 12.sp, color = BlueSecondary)
                }
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (w.verificationStatus != "VERIFIED") {
                        Button(
                            onClick = {
                                scope.launch {
                                    api.decideVerification(w.id, mapOf("status" to "VERIFIED", "notes" to "Approved via Admin App"))
                                    load()
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldSuccess),
                            shape = RoundedCornerShape(10.dp)
                        ) { Text("Approve", fontSize = 12.sp) }
                    }
                    if (w.verificationStatus != "REJECTED") {
                        OutlinedButton(
                            onClick = {
                                scope.launch {
                                    api.decideVerification(w.id, mapOf("status" to "REJECTED", "notes" to "Document unclear"))
                                    load()
                                }
                            },
                            shape = RoundedCornerShape(10.dp)
                        ) { Text("Reject", fontSize = 12.sp, color = RoseError) }
                    }
                }
            }
        }
    }
}

@Composable
fun AdminComplaintsScreen(sessionManager: SessionManager) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var complaints by remember { mutableStateOf<List<ComplaintDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                complaints = api.getAdminComplaints().complaints
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading) {
        LoadingView("Loading complaints...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Text("Complaints & Disputes", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        }
        if (complaints.isEmpty()) {
            item { EmptyStateView("No complaints", "All customer and worker reports are resolved.") }
        } else {
            items(complaints) { c ->
                KaamCard {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(c.subject, fontWeight = FontWeight.Bold, color = NavyPrimary, modifier = Modifier.weight(1f))
                        StatusBadge(c.status)
                    }
                    Text(c.description, fontSize = 13.sp, color = InkText)
                    if (c.status !in listOf("RESOLVED", "DISMISSED")) {
                        Spacer(modifier = Modifier.height(8.dp))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = {
                                    scope.launch {
                                        api.resolveComplaint(c.id, mapOf("status" to "RESOLVED", "resolution" to "Resolved by admin"))
                                        load()
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                                shape = RoundedCornerShape(10.dp)
                            ) { Text("Resolve", fontSize = 12.sp) }
                            OutlinedButton(
                                onClick = {
                                    scope.launch {
                                        api.resolveComplaint(c.id, mapOf("status" to "DISMISSED", "resolution" to "Dismissed"))
                                        load()
                                    }
                                },
                                shape = RoundedCornerShape(10.dp)
                            ) { Text("Dismiss", fontSize = 12.sp) }
                        }
                    }
                }
            }
        }
    }
}
