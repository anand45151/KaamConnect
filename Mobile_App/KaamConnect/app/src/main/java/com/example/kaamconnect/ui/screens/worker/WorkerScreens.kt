package com.example.kaamconnect.ui.screens.worker

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.kaamconnect.data.local.SessionManager
import com.example.kaamconnect.data.model.*
import com.example.kaamconnect.data.remote.ApiClient
import com.example.kaamconnect.data.remote.extractApiError
import com.example.kaamconnect.ui.components.*
import com.example.kaamconnect.ui.theme.*
import com.example.kaamconnect.ui.viewmodel.AuthViewModel
import kotlinx.coroutines.launch

@Composable
fun WorkerDashboardScreen(
    sessionManager: SessionManager,
    user: UserDto,
    onOpenJob: (String) -> Unit,
    onOpenJobsTab: () -> Unit,
    onOpenAcceptedTab: () -> Unit,
    onOpenMessages: () -> Unit,
    onOpenNotifications: () -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var dash by remember { mutableStateOf<WorkerDashboardResponse?>(null) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                dash = api.getWorkerDashboard()
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading || dash == null) {
        LoadingView("Loading worker dashboard...")
        return
    }

    val d = dash!!
    val w = d.worker
    val s = d.stats

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Header Banner
        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.linearGradient(listOf(NavyPrimary, Color(0xFF1D487C))))
                    .padding(20.dp)
            ) {
                Column {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Text(
                                    "Welcome, ${user.name.split(" ").firstOrNull() ?: user.name}!",
                                    color = Color.White,
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                StatusBadge(w.verificationStatus)
                            }
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                "Profile Completion: ${d.profileCompletion}%",
                                color = Color.White.copy(alpha = 0.85f),
                                fontSize = 12.sp
                            )
                            Spacer(modifier = Modifier.height(6.dp))
                            LinearProgressIndicator(
                                progress = { d.profileCompletion / 100f },
                                color = AmberAccent,
                                trackColor = Color.White.copy(alpha = 0.2f),
                                modifier = Modifier.fillMaxWidth(0.75f).height(6.dp).clip(RoundedCornerShape(50))
                            )
                        }
                        Row {
                            IconButton(onClick = onOpenMessages) {
                                Icon(Icons.Default.Forum, contentDescription = "Messages", tint = Color.White)
                            }
                            IconButton(onClick = onOpenNotifications) {
                                BadgedBox(badge = {
                                    if (s.unreadNotifications > 0) Badge(containerColor = AmberAccent) { Text("${s.unreadNotifications}") }
                                }) {
                                    Icon(Icons.Default.Notifications, contentDescription = "Alerts", tint = Color.White)
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(14.dp))

                    Button(
                        onClick = {
                            scope.launch {
                                try {
                                    api.toggleAvailability()
                                    load()
                                } catch (_: Exception) {
                                }
                            }
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (w.isAvailable) EmeraldSuccess else Color(0xFF475569)
                        ),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(
                            if (w.isAvailable) Icons.Default.ToggleOn else Icons.Default.ToggleOff,
                            contentDescription = null
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text(
                            if (w.isAvailable) "Available for Work" else "Currently Unavailable",
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }
        }

        // KPI Cards
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Monthly Earnings", formatINR(s.monthlyEarnings), "Today: ${formatINR(s.dailyEarnings)}", Icons.Default.CurrencyRupee, EmeraldSuccess, Modifier.weight(1f))
                KpiCard("Accepted Jobs", "${s.acceptedJobsCount}", "Done: ${s.completedJobsCount}", Icons.Default.CheckBox, BlueSecondary, Modifier.weight(1f), onClick = onOpenAcceptedTab)
            }
            Spacer(modifier = Modifier.height(10.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Pending Quotes", "${s.pendingApplicationsCount}", icon = Icons.Default.Assignment, iconTint = AmberAccent, modifier = Modifier.weight(1f))
                KpiCard("Rating", "${String.format("%.1f", s.averageRating)} ★", "${s.totalReviews} reviews", Icons.Default.Star, AmberAccent, Modifier.weight(1f))
            }
        }

        // Nearby Jobs
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Available Jobs Near You", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                TextButton(onClick = onOpenJobsTab) { Text("Browse All →", color = BlueSecondary) }
            }
        }

        if (d.nearbyJobs.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No nearby open jobs",
                    subtitle = "Browse all available jobs or add more service PIN codes in your profile.",
                    actionLabel = "Browse All Jobs",
                    onAction = onOpenJobsTab
                )
            }
        } else {
            items(d.nearbyJobs) { job ->
                KaamCard(onClick = { onOpenJob(job.id) }) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(job.category?.name ?: "", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                        StatusBadge(job.urgency)
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(job.title, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = NavyPrimary)
                    Text("${job.area}, ${job.city} (${job.pincode})", fontSize = 12.sp, color = MutedText)
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${formatINR(job.budgetMin)} – ${formatINR(job.budgetMax)}", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                        Text("View & Apply →", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = BlueSecondary)
                    }
                }
            }
        }
    }
}

@Composable
fun AvailableJobsScreen(
    sessionManager: SessionManager,
    onOpenJob: (String) -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var q by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("") }
    var pincode by remember { mutableStateOf("") }
    var urgency by remember { mutableStateOf("") }
    var jobs by remember { mutableStateOf<List<JobDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var toastMsg by remember { mutableStateOf<String?>(null) }

    fun load() {
        scope.launch {
            loading = true
            try {
                jobs = api.getAvailableJobs(
                    q = q.ifBlank { null },
                    city = city.ifBlank { null },
                    pincode = pincode.ifBlank { null },
                    urgency = urgency.ifBlank { null }
                ).jobs
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(q, city, pincode, urgency) { load() }

    Column(modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp)) {
        Text("Available Jobs", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        toastMsg?.let { msg ->
            Spacer(modifier = Modifier.height(6.dp))
            Surface(color = EmeraldSoft, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                Text(msg, color = Color(0xFF047857), fontSize = 12.sp, modifier = Modifier.padding(10.dp))
            }
        }
        Spacer(modifier = Modifier.height(8.dp))
        OutlinedTextField(
            value = q,
            onValueChange = { q = it },
            placeholder = { Text("Search jobs...") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(value = city, onValueChange = { city = it }, placeholder = { Text("City") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            OutlinedTextField(value = pincode, onValueChange = { pincode = it }, placeholder = { Text("PIN") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
        }
        Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("" to "All", "NORMAL" to "Normal", "URGENT" to "Urgent", "EMERGENCY" to "Emergency").forEach { (k, label) ->
                FilterChip(selected = urgency == k, onClick = { urgency = k }, label = { Text(label, fontSize = 11.sp) })
            }
        }
        Spacer(modifier = Modifier.height(8.dp))

        if (loading) {
            LoadingView("Searching available jobs...")
        } else if (jobs.isEmpty()) {
            EmptyStateView("No open jobs found", "Try clearing your filters to see more jobs.")
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(jobs) { job ->
                    KaamCard(onClick = { onOpenJob(job.id) }) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(job.category?.name ?: "", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                if ((job.locationScore ?: 0) >= 75) StatusBadge("NEAR YOU")
                                StatusBadge(job.urgency)
                            }
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(job.title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = NavyPrimary)
                        Text(job.description, fontSize = 13.sp, color = MutedText, maxLines = 2)
                        Spacer(modifier = Modifier.height(6.dp))
                        Text("${job.area}, ${job.city} (${job.pincode}) • ${formatShortDate(job.preferredDate)}", fontSize = 12.sp, color = MutedText)
                        Spacer(modifier = Modifier.height(10.dp))
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                            Text("${formatINR(job.budgetMin)} – ${formatINR(job.budgetMax)}", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess, fontSize = 15.sp)
                            if (job.hasApplied == true) {
                                StatusBadge("APPLIED")
                            } else {
                                Button(
                                    onClick = {
                                        scope.launch {
                                            try {
                                                api.acceptJob(job.id)
                                                toastMsg = "Job accepted! Check Accepted Jobs tab."
                                                load()
                                            } catch (t: Throwable) {
                                                toastMsg = extractApiError(t)
                                            }
                                        }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 6.dp)
                                ) { Text("Accept Job", fontSize = 12.sp) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun WorkerJobDetailScreen(
    sessionManager: SessionManager,
    jobId: String,
    onBack: () -> Unit,
    onAccepted: () -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var job by remember { mutableStateOf<JobDto?>(null) }
    var loading by remember { mutableStateOf(true) }
    var proposedAmount by remember { mutableStateOf("") }
    var coverMessage by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    fun load() {
        scope.launch {
            try {
                job = api.getJobDetail(jobId).job
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(jobId) { load() }

    if (loading || job == null) {
        LoadingView("Loading job...")
        return
    }
    val j = job!!

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SurfaceBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = NavyPrimary) }
            Text("Job Details", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        }

        KaamCard {
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(j.category?.name ?: "", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                StatusBadge(j.status)
                StatusBadge(j.urgency)
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(j.title, fontSize = 19.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            Text(j.description, fontSize = 14.sp, color = InkText)
            Spacer(modifier = Modifier.height(10.dp))
            Text("Location: ${j.fullAddress ?: "${j.area}, ${j.city} (${j.pincode}) — Exact address revealed after confirmation"}", fontSize = 12.sp, color = MutedText)
            Text("Schedule: ${formatShortDate(j.preferredDate)} • ${j.preferredTime}", fontSize = 12.sp, color = MutedText)
            Text("Budget: ${formatINR(j.budgetMin)} – ${formatINR(j.budgetMax)}", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = EmeraldSuccess)
        }

        if (j.myApplication != null) {
            KaamCard {
                Text("Your Application", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(6.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically) {
                    StatusBadge(j.myApplication.status)
                    Text("Quote: ${formatINR(j.myApplication.proposedAmount)}", fontWeight = FontWeight.Bold, color = EmeraldSuccess)
                }
            }
        } else if (j.status in listOf("OPEN", "APPLICATIONS_RECEIVED")) {
            KaamCard {
                errorMsg?.let { err ->
                    Surface(color = RoseSoft, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Text(err, color = RoseError, fontSize = 12.sp, modifier = Modifier.padding(10.dp))
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                }

                Button(
                    onClick = {
                        scope.launch {
                            busy = true
                            errorMsg = null
                            try {
                                api.acceptJob(j.id)
                                onAccepted()
                            } catch (t: Throwable) {
                                errorMsg = extractApiError(t)
                            } finally {
                                busy = false
                            }
                        }
                    },
                    enabled = !busy,
                    colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(46.dp)
                ) {
                    Text("Accept Job Directly", fontWeight = FontWeight.Bold)
                }

                Spacer(modifier = Modifier.height(14.dp))
                HorizontalDivider(color = BorderLight)
                Spacer(modifier = Modifier.height(14.dp))

                Text("Or Submit Custom Quote", fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = proposedAmount,
                    onValueChange = { proposedAmount = it },
                    label = { Text("Your Quote (₹)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = coverMessage,
                    onValueChange = { coverMessage = it },
                    label = { Text("Message to Customer") },
                    minLines = 3,
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                Spacer(modifier = Modifier.height(12.dp))
                Button(
                    onClick = {
                        scope.launch {
                            busy = true
                            errorMsg = null
                            try {
                                api.applyForJob(
                                    j.id,
                                    mapOf(
                                        "proposedAmount" to (proposedAmount.toIntOrNull() ?: j.budgetMin),
                                        "coverMessage" to coverMessage
                                    )
                                )
                                load()
                            } catch (t: Throwable) {
                                errorMsg = extractApiError(t)
                            } finally {
                                busy = false
                            }
                        }
                    },
                    enabled = !busy && coverMessage.length >= 5,
                    colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth().height(46.dp)
                ) {
                    Text("Submit Application", fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun AcceptedJobsScreen(
    sessionManager: SessionManager,
    onOpenChat: (String) -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var bookings by remember { mutableStateOf<List<BookingDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                bookings = api.getBookings().bookings.filter { it.status in listOf("CONFIRMED", "IN_PROGRESS") }
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading) {
        LoadingView("Loading accepted jobs...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("My Accepted Jobs", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            Text("Customer full address & mobile unlocked for confirmed bookings", fontSize = 12.sp, color = MutedText)
        }
        if (bookings.isEmpty()) {
            item {
                EmptyStateView("No active bookings", "Apply for or accept open jobs to see them here.")
            }
        } else {
            items(bookings) { b ->
                KaamCard {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(b.job?.category?.name ?: "", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                        StatusBadge(b.status)
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(b.job?.title ?: "Booking", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = NavyPrimary)
                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Customer: ${b.customer?.user?.name ?: "-"} • ${b.customer?.user?.mobile ?: ""}", fontSize = 13.sp, color = InkText)
                    Text("Address: ${b.job?.fullAddress ?: "-"}", fontSize = 12.sp, color = MutedText)
                    Text("Agreed: ${formatINR(b.agreedAmount)}", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                    Spacer(modifier = Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        OutlinedButton(onClick = { onOpenChat(b.id) }, shape = RoundedCornerShape(10.dp)) {
                            Icon(Icons.Default.Chat, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Chat", fontSize = 12.sp)
                        }
                        if (b.status == "CONFIRMED") {
                            Button(
                                onClick = {
                                    scope.launch {
                                        api.startBooking(b.id)
                                        load()
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                                shape = RoundedCornerShape(10.dp)
                            ) { Text("Start Work", fontSize = 12.sp) }
                        } else if (b.status == "IN_PROGRESS" && b.completedAt == null) {
                            Button(
                                onClick = {
                                    scope.launch {
                                        api.workerCompleteBooking(b.id)
                                        load()
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = EmeraldSuccess),
                                shape = RoundedCornerShape(10.dp)
                            ) { Text("Mark Completed", fontSize = 12.sp) }
                        } else if (b.completedAt != null) {
                            Text("Awaiting customer confirmation", fontSize = 12.sp, color = AmberAccent, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun WorkerEarningsScreen(sessionManager: SessionManager) {
    val api = remember { ApiClient.getApi(sessionManager) }
    var bookings by remember { mutableStateOf<List<BookingDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        try {
            bookings = api.getWorkerEarnings().bookings
        } catch (_: Exception) {
        } finally {
            loading = false
        }
    }

    if (loading) {
        LoadingView("Loading earnings...")
        return
    }

    val total = bookings.sumOf { it.payment?.finalAgreedAmount ?: it.agreedAmount }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Earnings & Work History", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(8.dp))
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .background(Brush.linearGradient(listOf(NavyPrimary, Color(0xFF1D487C))))
                    .padding(20.dp)
            ) {
                Column {
                    Text("TOTAL LIFETIME EARNINGS", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color.White.copy(alpha = 0.7f))
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(formatINR(total), fontSize = 28.sp, fontWeight = FontWeight.ExtraBold, color = Color.White)
                    Text("${bookings.size} completed bookings", fontSize = 12.sp, color = AmberAccent)
                }
            }
        }

        if (bookings.isEmpty()) {
            item { EmptyStateView("No completed jobs yet", "Completed bookings will appear here.") }
        } else {
            items(bookings) { b ->
                KaamCard {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(b.job?.title ?: "Job", fontWeight = FontWeight.Bold, color = NavyPrimary)
                            Text("Customer: ${b.customer?.user?.name ?: "-"} • ${formatShortDate(b.completedAt ?: b.createdAt)}", fontSize = 12.sp, color = MutedText)
                        }
                        Text(formatINR(b.payment?.finalAgreedAmount ?: b.agreedAmount), fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun WorkerProfileScreen(
    authViewModel: AuthViewModel,
    user: UserDto
) {
    val api = remember { ApiClient.getApi(authViewModel.sessionManager) }
    val scope = rememberCoroutineScope()
    val wp = user.workerProfile

    var fullName by remember { mutableStateOf(user.name) }
    var mobile by remember { mutableStateOf(user.mobile) }
    var hourlyRate by remember { mutableStateOf((wp?.hourlyRate ?: 300).toString()) }
    var experienceYears by remember { mutableStateOf((wp?.experienceYears ?: 1).toString()) }
    var bio by remember { mutableStateOf(wp?.bio ?: "") }

    var categories by remember { mutableStateOf<List<ServiceCategoryDto>>(emptyList()) }
    var selectedCatId by remember { mutableStateOf("") }
    var catExpanded by remember { mutableStateOf(false) }
    var skillName by remember { mutableStateOf("") }
    var qualification by remember { mutableStateOf("") }

    var areaCity by remember { mutableStateOf("Mumbai") }
    var areaName by remember { mutableStateOf("") }
    var areaPin by remember { mutableStateOf("") }
    var docType by remember { mutableStateOf("AADHAAR") }
    var docMasked by remember { mutableStateOf("") }
    var reviews by remember { mutableStateOf<List<ReviewDto>>(emptyList()) }
    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var statusMsg by remember { mutableStateOf<Pair<Boolean, String>?>(null) }

    LaunchedEffect(wp?.id) {
        try {
            categories = api.getCategories().categories
            if (categories.isNotEmpty()) selectedCatId = categories.first().id
            if (wp?.id != null) {
                reviews = api.getWorkerReviews(wp.id).reviews
            }
        } catch (_: Exception) {
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SurfaceBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("Worker Profile & KYC", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
            StatusBadge(wp?.verificationStatus ?: "PENDING")
        }

        statusMsg?.let { (ok, msg) ->
            Surface(
                color = if (ok) EmeraldSoft else RoseSoft,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(msg, color = if (ok) Color(0xFF047857) else RoseError, fontSize = 13.sp, modifier = Modifier.padding(12.dp))
            }
        }

        // Avatar & Summary Card
        KaamCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier.size(54.dp).clip(RoundedCornerShape(16.dp)).background(NavyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Text(user.name.take(1).uppercase(), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(modifier = Modifier.width(14.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(user.name, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                    Text(user.email, fontSize = 12.sp, color = MutedText)
                    Text(
                        "${String.format("%.1f", wp?.averageRating ?: 0.0)} ★ (${wp?.totalReviews ?: 0} reviews) • ${wp?.totalJobsCompleted ?: 0} jobs",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = AmberAccent
                    )
                }
            }
        }

        // Personal & Professional Info
        KaamCard {
            Text("Personal & Rate Details", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = fullName, onValueChange = { fullName = it }, label = { Text("Full Name") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = mobile, onValueChange = { mobile = it }, label = { Text("Mobile") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone), shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = hourlyRate, onValueChange = { hourlyRate = it }, label = { Text("Hourly Rate (₹)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = experienceYears, onValueChange = { experienceYears = it }, label = { Text("Experience (Yrs)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = bio, onValueChange = { bio = it }, label = { Text("Bio / Summary") }, minLines = 2, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(10.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.updateAccount(mapOf("name" to fullName.trim(), "mobile" to mobile.trim()))
                            api.updateWorkerProfile(mapOf("bio" to bio, "hourlyRate" to (hourlyRate.toIntOrNull() ?: 300), "experienceYears" to (experienceYears.toIntOrNull() ?: 1)))
                            authViewModel.refreshUser()
                            statusMsg = true to "Profile updated successfully!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t, "Could not update profile")
                        }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Save Profile") }
        }

        // Skills & Qualifications
        KaamCard {
            Text("Skills & Qualifications", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            wp?.skills?.forEach { s ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(s.category?.name ?: "Skill", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                        Text(s.skillName, fontSize = 13.sp, color = InkText)
                    }
                    IconButton(onClick = {
                        scope.launch {
                            api.removeWorkerSkill(s.id)
                            authViewModel.refreshUser()
                        }
                    }) { Icon(Icons.Default.Delete, contentDescription = null, tint = RoseError, modifier = Modifier.size(18.dp)) }
                }
            }
            Spacer(modifier = Modifier.height(6.dp))
            ExposedDropdownMenuBox(expanded = catExpanded, onExpandedChange = { catExpanded = !catExpanded }) {
                val catName = categories.find { it.id == selectedCatId }?.name ?: "Select Category"
                OutlinedTextField(
                    value = catName,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Category") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = catExpanded) },
                    modifier = Modifier.menuAnchor().fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                ExposedDropdownMenu(expanded = catExpanded, onDismissRequest = { catExpanded = false }) {
                    categories.forEach { c ->
                        DropdownMenuItem(text = { Text(c.name) }, onClick = { selectedCatId = c.id; catExpanded = false })
                    }
                }
            }
            Spacer(modifier = Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = skillName, onValueChange = { skillName = it }, placeholder = { Text("Skill (e.g. AC Repair)") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = qualification, onValueChange = { qualification = it }, placeholder = { Text("Cert (Opt)") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(8.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.addWorkerSkill(mapOf("categoryId" to selectedCatId, "skillName" to skillName, "qualification" to qualification, "experienceYears" to (experienceYears.toIntOrNull() ?: 1)))
                            skillName = ""; qualification = ""
                            authViewModel.refreshUser()
                            statusMsg = true to "Skill added!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t)
                        }
                    }
                },
                enabled = selectedCatId.isNotBlank() && skillName.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Add Skill") }
        }

        // Service Locations
        KaamCard {
            Text("Service Locations", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            wp?.serviceAreas?.forEach { a ->
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("${a.area}, ${a.city} (${a.pincode})", fontSize = 13.sp, color = InkText)
                    IconButton(onClick = {
                        scope.launch {
                            api.removeServiceArea(a.id)
                            authViewModel.refreshUser()
                        }
                    }) { Icon(Icons.Default.Delete, contentDescription = null, tint = RoseError, modifier = Modifier.size(18.dp)) }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                OutlinedTextField(value = areaCity, onValueChange = { areaCity = it }, placeholder = { Text("City") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = areaName, onValueChange = { areaName = it }, placeholder = { Text("Area") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = areaPin, onValueChange = { areaPin = it }, placeholder = { Text("PIN") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(8.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.addServiceArea(mapOf("city" to areaCity, "area" to areaName, "pincode" to areaPin))
                            areaName = ""; areaPin = ""
                            authViewModel.refreshUser()
                            statusMsg = true to "Service area added!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t)
                        }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Add Location") }
        }

        // Identity Verification
        KaamCard {
            Text("Identity Verification (KYC)", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            wp?.documents?.forEach { d ->
                Row(modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text("${d.docType} (${d.docNumberMasked})", fontSize = 12.sp, color = InkText)
                    StatusBadge(d.status)
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("AADHAAR", "PAN", "VOTER_ID").forEach { dt ->
                    FilterChip(selected = docType == dt, onClick = { docType = dt }, label = { Text(dt, fontSize = 11.sp) })
                }
            }
            OutlinedTextField(value = docMasked, onValueChange = { docMasked = it }, label = { Text("Masked ID (e.g. XXXX-XXXX-4821)") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(8.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.submitDocument(mapOf("docType" to docType, "docNumberMasked" to docMasked, "fileUrl" to "/uploads/mobile-kyc.jpg"))
                            docMasked = ""
                            authViewModel.refreshUser()
                            statusMsg = true to "KYC submitted for admin review!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t)
                        }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Submit KYC") }
        }

        // Customer Reviews
        KaamCard {
            Text("Customer Reviews (${reviews.size})", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            if (reviews.isEmpty()) {
                Text("No customer reviews yet.", fontSize = 13.sp, color = MutedText)
            } else {
                reviews.forEach { r ->
                    Column(modifier = Modifier.padding(vertical = 6.dp)) {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Text(r.customer?.user?.name ?: "Customer", fontWeight = FontWeight.SemiBold, fontSize = 13.sp, color = NavyPrimary)
                            Text("${r.rating} ★", fontWeight = FontWeight.Bold, color = AmberAccent, fontSize = 13.sp)
                        }
                        Text(r.comment, fontSize = 12.sp, color = InkText)
                    }
                    HorizontalDivider(color = BorderLight)
                }
            }
        }

        // Change Password
        KaamCard {
            Text("Change Password", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = currentPassword, onValueChange = { currentPassword = it }, label = { Text("Current Password") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = newPassword, onValueChange = { newPassword = it }, label = { Text("New Password (min 6 chars)") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedButton(
                onClick = {
                    scope.launch {
                        try {
                            api.changePassword(mapOf("currentPassword" to currentPassword, "newPassword" to newPassword))
                            currentPassword = ""; newPassword = ""
                            statusMsg = true to "Password updated successfully!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t, "Could not update password")
                        }
                    }
                },
                enabled = currentPassword.isNotBlank() && newPassword.length >= 6,
                shape = RoundedCornerShape(12.dp)
            ) { Text("Update Password") }
        }

        Button(
            onClick = { authViewModel.logout() },
            colors = ButtonDefaults.buttonColors(containerColor = RoseError),
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Icon(Icons.Default.Logout, contentDescription = null)
            Spacer(modifier = Modifier.width(8.dp))
            Text("Sign Out", fontWeight = FontWeight.Bold)
        }
    }
}
