package com.example.kaamconnect.ui.screens.customer

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
fun CustomerDashboardScreen(
    sessionManager: SessionManager,
    user: UserDto,
    onPostJob: () -> Unit,
    onOpenJob: (String) -> Unit,
    onOpenFindWorkers: () -> Unit,
    onOpenNotifications: () -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    var dash by remember { mutableStateOf<CustomerDashboardResponse?>(null) }
    var categories by remember { mutableStateOf<List<ServiceCategoryDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        try {
            dash = api.getCustomerDashboard()
            categories = api.getCategories().categories
        } catch (_: Exception) {
        } finally {
            loading = false
        }
    }

    if (loading) {
        LoadingView("Loading your household dashboard...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Welcome Banner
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
                            Text(
                                "Namaste, ${user.name.split(" ").firstOrNull() ?: user.name}!",
                                color = Color.White,
                                fontSize = 22.sp,
                                fontWeight = FontWeight.ExtraBold
                            )
                            Text(
                                "Find verified local help around your home",
                                color = Color.White.copy(alpha = 0.8f),
                                fontSize = 13.sp
                            )
                        }
                        IconButton(onClick = onOpenNotifications) {
                            BadgedBox(badge = {
                                val count = dash?.stats?.unreadNotifications ?: 0
                                if (count > 0) Badge(containerColor = AmberAccent) { Text("$count") }
                            }) {
                                Icon(Icons.Default.Notifications, contentDescription = "Alerts", tint = Color.White)
                            }
                        }
                    }
                    Spacer(modifier = Modifier.height(14.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Button(
                            onClick = onPostJob,
                            colors = ButtonDefaults.buttonColors(containerColor = AmberAccent, contentColor = NavyPrimary),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Icon(Icons.Default.AddCircle, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Post a New Job", fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = onOpenFindWorkers,
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
                            shape = RoundedCornerShape(12.dp)
                        ) {
                            Text("Find Workers")
                        }
                    }
                }
            }
        }

        // KPI Row
        item {
            val s = dash?.stats ?: CustomerDashboardStats()
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Active Bookings", "${s.activeBookingsCount}", icon = Icons.Default.Work, modifier = Modifier.weight(1f))
                KpiCard("Applications", "${s.pendingApplicationsCount}", icon = Icons.Default.Assignment, iconTint = AmberAccent, modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                KpiCard("Completed", "${s.completedJobsCount}", icon = Icons.Default.CheckCircle, iconTint = EmeraldSuccess, modifier = Modifier.weight(1f))
                KpiCard("Total Posted", "${s.totalJobsPosted}", icon = Icons.Default.ListAlt, modifier = Modifier.weight(1f))
            }
        }

        // Popular Categories
        if (categories.isNotEmpty()) {
            item {
                Text("Popular Services", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                Spacer(modifier = Modifier.height(8.dp))
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(categories) { cat ->
                        Surface(
                            onClick = onPostJob,
                            shape = RoundedCornerShape(16.dp),
                            color = CardWhite,
                            border = androidx.compose.foundation.BorderStroke(1.dp, BorderLight),
                            modifier = Modifier.width(120.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(12.dp),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Box(
                                    modifier = Modifier.size(40.dp).clip(RoundedCornerShape(12.dp)).background(NavySoft),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(categoryIconFor(cat.iconName), contentDescription = null, tint = BlueSecondary)
                                }
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(cat.name, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = NavyPrimary, maxLines = 1)
                            }
                        }
                    }
                }
            }
        }

        // Active Bookings
        item {
            Text("Active Bookings", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
        }
        val active = dash?.activeBookings.orEmpty()
        if (active.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No active bookings",
                    subtitle = "Post a household requirement to receive quotes from verified workers.",
                    actionLabel = "Post a Job",
                    onAction = onPostJob
                )
            }
        } else {
            items(active) { b ->
                KaamCard(onClick = { onOpenJob(b.jobId) }) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text(b.job?.title ?: "Booking", fontWeight = FontWeight.Bold, color = NavyPrimary, modifier = Modifier.weight(1f))
                        StatusBadge(b.status)
                    }
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        "Worker: ${b.worker?.user?.name ?: "-"} • ${formatINR(b.agreedAmount)}",
                        fontSize = 13.sp,
                        color = MutedText
                    )
                }
            }
        }

        // Recommended Workers
        val recommended = dash?.recommendedWorkers.orEmpty()
        if (recommended.isNotEmpty()) {
            item {
                Text("Recommended Verified Workers", fontSize = 17.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            }
            items(recommended) { w ->
                KaamCard(onClick = onOpenFindWorkers) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier.size(44.dp).clip(CircleShape).background(NavyPrimary),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(w.user?.name?.take(1) ?: "W", color = Color.White, fontWeight = FontWeight.Bold)
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Text(w.user?.name ?: "Worker", fontWeight = FontWeight.Bold, color = NavyPrimary)
                                Spacer(modifier = Modifier.width(4.dp))
                                Icon(Icons.Default.Verified, contentDescription = null, tint = EmeraldSuccess, modifier = Modifier.size(16.dp))
                            }
                            Text(
                                "${w.experienceYears} yrs exp • ${w.serviceAreas.firstOrNull()?.area ?: "Local"}",
                                fontSize = 12.sp,
                                color = MutedText
                            )
                        }
                        Column(horizontalAlignment = Alignment.End) {
                            Text("${String.format("%.1f", w.averageRating)} ★", fontWeight = FontWeight.Bold, color = AmberAccent, fontSize = 13.sp)
                            Text("${formatINR(w.hourlyRate)}/hr", fontWeight = FontWeight.Bold, color = EmeraldSuccess, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateJobScreen(
    sessionManager: SessionManager,
    onBack: () -> Unit,
    onJobCreated: (String) -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var categories by remember { mutableStateOf<List<ServiceCategoryDto>>(emptyList()) }
    var addresses by remember { mutableStateOf<List<CustomerAddressDto>>(emptyList()) }

    var title by remember { mutableStateOf("") }
    var selectedCategoryId by remember { mutableStateOf("") }
    var catExpanded by remember { mutableStateOf(false) }
    var description by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("Mumbai") }
    var area by remember { mutableStateOf("") }
    var pincode by remember { mutableStateOf("") }
    var fullAddress by remember { mutableStateOf("") }
    var preferredDate by remember { mutableStateOf("2026-12-15") }
    var preferredTime by remember { mutableStateOf("10:00 AM - 01:00 PM") }
    var budgetMin by remember { mutableStateOf("400") }
    var budgetMax by remember { mutableStateOf("1000") }
    var urgency by remember { mutableStateOf("NORMAL") }
    var instructions by remember { mutableStateOf("") }
    var submitting by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        try {
            categories = api.getCategories().categories
            if (categories.isNotEmpty()) selectedCategoryId = categories.first().id
            addresses = api.getAddresses().addresses
        } catch (_: Exception) {
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SurfaceBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "Back", tint = NavyPrimary) }
            Text("Post a Household Job", fontSize = 20.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        }

        if (addresses.isNotEmpty()) {
            Spacer(modifier = Modifier.height(8.dp))
            Text("Quick-Fill Saved Address", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = MutedText)
            Spacer(modifier = Modifier.height(6.dp))
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                addresses.forEach { addr ->
                    AssistChip(
                        onClick = {
                            city = addr.city
                            area = addr.area
                            pincode = addr.pincode
                            fullAddress = "${addr.addressLine}, ${addr.area}, ${addr.city} ${addr.pincode}"
                        },
                        label = { Text("${addr.label} (${addr.pincode})", fontSize = 12.sp) }
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        KaamCard {
            errorMsg?.let { err ->
                Surface(color = RoseSoft, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                    Text(err, color = RoseError, fontSize = 12.sp, modifier = Modifier.padding(10.dp))
                }
                Spacer(modifier = Modifier.height(10.dp))
            }

            OutlinedTextField(value = title, onValueChange = { title = it }, label = { Text("Job Title") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp))
            Spacer(modifier = Modifier.height(10.dp))

            ExposedDropdownMenuBox(expanded = catExpanded, onExpandedChange = { catExpanded = !catExpanded }) {
                val catName = categories.find { it.id == selectedCategoryId }?.name ?: "Select Service Category"
                OutlinedTextField(
                    value = catName,
                    onValueChange = {},
                    readOnly = true,
                    label = { Text("Service Category") },
                    trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = catExpanded) },
                    modifier = Modifier.menuAnchor().fillMaxWidth(),
                    shape = RoundedCornerShape(12.dp)
                )
                ExposedDropdownMenu(expanded = catExpanded, onDismissRequest = { catExpanded = false }) {
                    categories.forEach { c ->
                        DropdownMenuItem(
                            text = { Text(c.name) },
                            onClick = { selectedCategoryId = c.id; catExpanded = false }
                        )
                    }
                }
            }
            Spacer(modifier = Modifier.height(10.dp))

            OutlinedTextField(value = description, onValueChange = { description = it }, label = { Text("Detailed Job Description") }, minLines = 3, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp))
            Spacer(modifier = Modifier.height(10.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = city, onValueChange = { city = it }, label = { Text("City") }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
                OutlinedTextField(value = pincode, onValueChange = { pincode = it }, label = { Text("PIN Code") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))

            OutlinedTextField(value = area, onValueChange = { area = it }, label = { Text("Area / Locality") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp))
            Spacer(modifier = Modifier.height(10.dp))

            OutlinedTextField(value = fullAddress, onValueChange = { fullAddress = it }, label = { Text("Complete Address (Shared after confirmation)") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp))
            Spacer(modifier = Modifier.height(10.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = preferredDate, onValueChange = { preferredDate = it }, label = { Text("Date (YYYY-MM-DD)") }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
                OutlinedTextField(value = preferredTime, onValueChange = { preferredTime = it }, label = { Text("Time Slot") }, modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = budgetMin, onValueChange = { budgetMin = it }, label = { Text("Min Budget (₹)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
                OutlinedTextField(value = budgetMax, onValueChange = { budgetMax = it }, label = { Text("Max Budget (₹)") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), modifier = Modifier.weight(1f), shape = RoundedCornerShape(12.dp))
            }
            Spacer(modifier = Modifier.height(10.dp))

            Text("Job Urgency", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("NORMAL", "URGENT", "EMERGENCY").forEach { u ->
                    FilterChip(
                        selected = urgency == u,
                        onClick = { urgency = u },
                        label = { Text(u, fontSize = 12.sp) }
                    )
                }
            }
            Spacer(modifier = Modifier.height(8.dp))

            OutlinedTextField(value = instructions, onValueChange = { instructions = it }, label = { Text("Additional Instructions (Optional)") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp))
            Spacer(modifier = Modifier.height(16.dp))

            fun submit(isDraft: Boolean) {
                scope.launch {
                    submitting = true
                    errorMsg = null
                    try {
                        val res = api.createJob(
                            mapOf(
                                "title" to title,
                                "categoryId" to selectedCategoryId,
                                "description" to description,
                                "city" to city,
                                "area" to area,
                                "pincode" to pincode,
                                "fullAddress" to fullAddress,
                                "preferredDate" to preferredDate,
                                "preferredTime" to preferredTime,
                                "budgetMin" to (budgetMin.toIntOrNull() ?: 400),
                                "budgetMax" to (budgetMax.toIntOrNull() ?: 1000),
                                "urgency" to urgency,
                                "additionalInstructions" to instructions,
                                "isDraft" to isDraft
                            )
                        )
                        onJobCreated(res.job.id)
                    } catch (t: Throwable) {
                        errorMsg = extractApiError(t, "Failed to post job")
                    } finally {
                        submitting = false
                    }
                }
            }

            Button(
                onClick = { submit(false) },
                enabled = !submitting,
                colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth().height(48.dp)
            ) {
                Text(if (submitting) "Posting..." else "Publish Job Requirement", fontWeight = FontWeight.Bold)
            }
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedButton(
                onClick = { submit(true) },
                enabled = !submitting,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Save as Draft")
            }
        }
    }
}

@Composable
fun MyJobsScreen(
    sessionManager: SessionManager,
    onOpenJob: (String) -> Unit,
    onPostJob: () -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    var jobs by remember { mutableStateOf<List<JobDto>>(emptyList()) }
    var filter by remember { mutableStateOf("ALL") }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        try {
            jobs = api.getMyJobs().jobs
        } catch (_: Exception) {
        } finally {
            loading = false
        }
    }

    if (loading) {
        LoadingView("Loading your jobs...")
        return
    }

    val filtered = if (filter == "ALL") jobs else jobs.filter { it.status == filter }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("My Posted Jobs", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                Button(onClick = onPostJob, colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary), shape = RoundedCornerShape(10.dp)) {
                    Text("+ Post Job", fontSize = 12.sp)
                }
            }
            Spacer(modifier = Modifier.height(8.dp))
            Row(modifier = Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("ALL", "OPEN", "APPLICATIONS_RECEIVED", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "DRAFT").forEach { st ->
                    FilterChip(selected = filter == st, onClick = { filter = st }, label = { Text(st.replace("_", " "), fontSize = 11.sp) })
                }
            }
        }

        if (filtered.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No jobs found",
                    subtitle = "Post a household task to receive quotes from local workers.",
                    actionLabel = "Post Your First Job",
                    onAction = onPostJob
                )
            }
        } else {
            items(filtered) { job ->
                KaamCard(onClick = { onOpenJob(job.id) }) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text(job.category?.name ?: "", fontSize = 11.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                        StatusBadge(job.status)
                        StatusBadge(job.urgency)
                    }
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(job.title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = NavyPrimary)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text("${job.area}, ${job.city} (${job.pincode})", fontSize = 12.sp, color = MutedText)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("${formatINR(job.budgetMin)} – ${formatINR(job.budgetMax)}", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                        Text("${job.applications?.size ?: 0} applications →", fontSize = 12.sp, color = BlueSecondary, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
    }
}

@Composable
fun CustomerJobDetailScreen(
    sessionManager: SessionManager,
    jobId: String,
    onBack: () -> Unit,
    onOpenChat: (String) -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var job by remember { mutableStateOf<JobDto?>(null) }
    var loading by remember { mutableStateOf(true) }
    var busy by remember { mutableStateOf(false) }
    var feedbackMsg by remember { mutableStateOf<String?>(null) }
    var rating by remember { mutableIntStateOf(5) }
    var reviewComment by remember { mutableStateOf("") }
    var paymentMethod by remember { mutableStateOf("CASH") }

    fun refresh() {
        scope.launch {
            try {
                job = api.getJobDetail(jobId).job
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(jobId) { refresh() }

    if (loading || job == null) {
        LoadingView("Loading job details...")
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

        feedbackMsg?.let { msg ->
            Surface(color = EmeraldSoft, shape = RoundedCornerShape(10.dp), modifier = Modifier.fillMaxWidth()) {
                Text(msg, color = Color(0xFF047857), fontSize = 13.sp, modifier = Modifier.padding(12.dp))
            }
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
            Text("Address: ${j.fullAddress ?: "${j.area}, ${j.city} ${j.pincode}"}", fontSize = 12.sp, color = MutedText)
            Text("Schedule: ${formatShortDate(j.preferredDate)} • ${j.preferredTime}", fontSize = 12.sp, color = MutedText)
            Text("Budget: ${formatINR(j.budgetMin)} – ${formatINR(j.budgetMax)}", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = EmeraldSuccess)

            if (j.status == "DRAFT") {
                Spacer(modifier = Modifier.height(10.dp))
                Button(
                    onClick = {
                        scope.launch {
                            busy = true
                            api.updateJobStatus(j.id, mapOf("status" to "OPEN"))
                            feedbackMsg = "Job published to local workers!"
                            refresh()
                            busy = false
                        }
                    },
                    enabled = !busy,
                    colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary)
                ) { Text("Publish Job Now") }
            }
        }

        // Confirmed Booking
        j.booking?.let { b ->
            KaamCard {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Confirmed Booking", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                    StatusBadge(b.status)
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text("Worker: ${b.worker?.user?.name ?: "-"} • ${b.worker?.user?.mobile ?: ""}", fontSize = 13.sp, color = InkText)
                Text("Agreed Amount: ${formatINR(b.agreedAmount)}", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = EmeraldSuccess)

                Spacer(modifier = Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { onOpenChat(b.id) },
                        colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                        shape = RoundedCornerShape(10.dp)
                    ) {
                        Icon(Icons.Default.Chat, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Chat", fontSize = 12.sp)
                    }
                    if (b.status in listOf("CONFIRMED", "IN_PROGRESS")) {
                        Button(
                            onClick = {
                                scope.launch {
                                    busy = true
                                    api.confirmCompleteBooking(b.id)
                                    feedbackMsg = "Job marked as completed!"
                                    refresh()
                                    busy = false
                                }
                            },
                            enabled = !busy,
                            colors = ButtonDefaults.buttonColors(containerColor = EmeraldSuccess),
                            shape = RoundedCornerShape(10.dp)
                        ) {
                            Text("Confirm Completed", fontSize = 12.sp)
                        }
                    }
                }

                // Direct payment recording
                b.payment?.let { p ->
                    if (p.paymentStatus != "PAID_DIRECTLY") {
                        Spacer(modifier = Modifier.height(12.dp))
                        HorizontalDivider(color = BorderLight)
                        Spacer(modifier = Modifier.height(10.dp))
                        Text("Direct Settlement (Cash / UPI)", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            listOf("CASH", "UPI_DIRECT", "BANK_TRANSFER").forEach { m ->
                                FilterChip(selected = paymentMethod == m, onClick = { paymentMethod = m }, label = { Text(m.replace("_", " "), fontSize = 10.sp) })
                            }
                        }
                        Button(
                            onClick = {
                                scope.launch {
                                    busy = true
                                    api.updatePayment(b.id, mapOf("paymentMethod" to paymentMethod, "paymentStatus" to "PAID_DIRECTLY"))
                                    feedbackMsg = "Payment recorded!"
                                    refresh()
                                    busy = false
                                }
                            },
                            enabled = !busy,
                            colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                            shape = RoundedCornerShape(10.dp)
                        ) { Text("Mark Paid Directly", fontSize = 12.sp) }
                    }
                }

                // Review section
                if (b.status == "COMPLETED") {
                    Spacer(modifier = Modifier.height(12.dp))
                    HorizontalDivider(color = BorderLight)
                    Spacer(modifier = Modifier.height(10.dp))
                    if (b.review != null) {
                        Text("Your Review: ${b.review.rating} ★", fontWeight = FontWeight.Bold, color = AmberAccent)
                        Text(b.review.comment, fontSize = 13.sp, color = InkText)
                    } else {
                        Text("Rate & Review Worker", fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Row {
                            (1..5).forEach { s ->
                                IconButton(onClick = { rating = s }) {
                                    Icon(
                                        Icons.Default.Star,
                                        contentDescription = "$s stars",
                                        tint = if (s <= rating) AmberAccent else BorderLight
                                    )
                                }
                            }
                        }
                        OutlinedTextField(
                            value = reviewComment,
                            onValueChange = { reviewComment = it },
                            label = { Text("Share your feedback") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                        Button(
                            onClick = {
                                scope.launch {
                                    busy = true
                                    try {
                                        api.createReview(mapOf("bookingId" to b.id, "rating" to rating, "comment" to reviewComment))
                                        feedbackMsg = "Review submitted!"
                                        refresh()
                                    } catch (t: Throwable) {
                                        feedbackMsg = extractApiError(t)
                                    } finally {
                                        busy = false
                                    }
                                }
                            },
                            enabled = !busy && reviewComment.length >= 5,
                            colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary)
                        ) { Text("Submit Review") }
                    }
                }
            }
        }

        // Applications if not yet booked
        if (j.booking == null) {
            Text("Worker Applications (${j.applications?.size ?: 0})", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            val apps = j.applications.orEmpty()
            if (apps.isEmpty()) {
                KaamCard {
                    Text("No worker applications yet. Local workers in ${j.city} (${j.pincode}) can apply.", fontSize = 13.sp, color = MutedText)
                }
            } else {
                apps.forEach { app ->
                    KaamCard {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(app.worker?.user?.name ?: "Worker", fontWeight = FontWeight.Bold, color = NavyPrimary)
                                Text("Rating: ${app.worker?.averageRating ?: 0.0} ★ • ${app.worker?.experienceYears ?: 0} yrs exp", fontSize = 12.sp, color = MutedText)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(app.coverMessage, fontSize = 13.sp, color = InkText)
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text(formatINR(app.proposedAmount), fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess, fontSize = 16.sp)
                                StatusBadge(app.status)
                            }
                        }
                        if (app.status == "PENDING") {
                            Spacer(modifier = Modifier.height(10.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = {
                                        scope.launch {
                                            busy = true
                                            api.selectWorkerApplication(j.id, app.id)
                                            feedbackMsg = "Worker selected & booking confirmed!"
                                            refresh()
                                            busy = false
                                        }
                                    },
                                    enabled = !busy,
                                    colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                                    shape = RoundedCornerShape(10.dp)
                                ) { Text("Select & Confirm", fontSize = 12.sp) }
                                OutlinedButton(
                                    onClick = {
                                        scope.launch {
                                            busy = true
                                            api.rejectWorkerApplication(j.id, app.id)
                                            refresh()
                                            busy = false
                                        }
                                    },
                                    enabled = !busy,
                                    shape = RoundedCornerShape(10.dp)
                                ) { Text("Reject", fontSize = 12.sp, color = RoseError) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun FindWorkersScreen(
    sessionManager: SessionManager,
    onPostJob: () -> Unit
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    var q by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("") }
    var pincode by remember { mutableStateOf("") }
    var workers by remember { mutableStateOf<List<WorkerProfileDto>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(q, city, pincode) {
        loading = true
        try {
            workers = api.findWorkers(
                q = q.ifBlank { null },
                city = city.ifBlank { null },
                pincode = pincode.ifBlank { null }
            ).workers
        } catch (_: Exception) {
        } finally {
            loading = false
        }
    }

    Column(modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp)) {
        Text("Find Local Workers", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
        Spacer(modifier = Modifier.height(10.dp))
        OutlinedTextField(
            value = q,
            onValueChange = { q = it },
            placeholder = { Text("Search name or skill...") },
            leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(8.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            OutlinedTextField(value = city, onValueChange = { city = it }, placeholder = { Text("City") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            OutlinedTextField(value = pincode, onValueChange = { pincode = it }, placeholder = { Text("PIN Code") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
        }
        Spacer(modifier = Modifier.height(12.dp))

        if (loading) {
            LoadingView("Searching workers...")
        } else if (workers.isEmpty()) {
            EmptyStateView("No matching workers", "Post a job so local workers can apply.", "Post a Job", onPostJob)
        } else {
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(workers) { w ->
                    KaamCard {
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            Column(modifier = Modifier.weight(1f)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(w.user?.name ?: "Worker", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = NavyPrimary)
                                    if (w.verificationStatus == "VERIFIED") {
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Icon(Icons.Default.Verified, contentDescription = null, tint = EmeraldSuccess, modifier = Modifier.size(16.dp))
                                    }
                                }
                                Text("${w.experienceYears} yrs exp • ${w.totalJobsCompleted} jobs", fontSize = 12.sp, color = MutedText)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(w.bio ?: "Skilled local household professional", fontSize = 13.sp, color = InkText, maxLines = 2)
                            }
                            Column(horizontalAlignment = Alignment.End) {
                                Text("${String.format("%.1f", w.averageRating)} ★", fontWeight = FontWeight.Bold, color = AmberAccent)
                                Text("${formatINR(w.hourlyRate)}/hr", fontWeight = FontWeight.ExtraBold, color = EmeraldSuccess)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun CustomerProfileScreen(
    authViewModel: AuthViewModel,
    user: UserDto
) {
    val api = remember { ApiClient.getApi(authViewModel.sessionManager) }
    val scope = rememberCoroutineScope()
    var addresses by remember { mutableStateOf<List<CustomerAddressDto>>(emptyList()) }
    var name by remember { mutableStateOf(user.name) }
    var mobile by remember { mutableStateOf(user.mobile) }
    var label by remember { mutableStateOf("Home") }
    var addressLine by remember { mutableStateOf("") }
    var area by remember { mutableStateOf("") }
    var city by remember { mutableStateOf("Mumbai") }
    var pincode by remember { mutableStateOf("") }
    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var statusMsg by remember { mutableStateOf<Pair<Boolean, String>?>(null) }

    fun loadAddresses() {
        scope.launch {
            try {
                addresses = api.getAddresses().addresses
            } catch (_: Exception) {
            }
        }
    }

    LaunchedEffect(Unit) { loadAddresses() }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SurfaceBackground)
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text("My Profile", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)

        statusMsg?.let { (ok, msg) ->
            Surface(
                color = if (ok) EmeraldSoft else RoseSoft,
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    msg,
                    color = if (ok) Color(0xFF047857) else RoseError,
                    fontSize = 13.sp,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }

        // Avatar Header Card
        KaamCard {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier.size(54.dp).clip(CircleShape).background(NavyPrimary),
                    contentAlignment = Alignment.Center
                ) {
                    Text(user.name.take(1).uppercase(), color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                }
                Spacer(modifier = Modifier.width(14.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(user.name, fontSize = 18.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
                    Text(user.email, fontSize = 13.sp, color = MutedText)
                    Spacer(modifier = Modifier.height(4.dp))
                    StatusBadge("HOUSEHOLD")
                }
            }
        }

        // Edit Personal Info
        KaamCard {
            Text("Personal Information", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedTextField(value = name, onValueChange = { name = it }, label = { Text("Full Name") }, singleLine = true, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(value = mobile, onValueChange = { mobile = it }, label = { Text("Mobile Number") }, singleLine = true, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone), shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(10.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.updateAccount(mapOf("name" to name.trim(), "mobile" to mobile.trim()))
                            authViewModel.refreshUser()
                            statusMsg = true to "Profile updated successfully!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t, "Failed to update profile")
                        }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = NavyPrimary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Save Changes") }
        }

        // Saved Household Addresses
        KaamCard {
            Text("Saved Household Addresses", fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(8.dp))
            if (addresses.isEmpty()) {
                Text("No saved addresses yet.", fontSize = 13.sp, color = MutedText)
            }
            addresses.forEach { a ->
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(a.label, fontSize = 12.sp, fontWeight = FontWeight.Bold, color = BlueSecondary)
                        Text(a.addressLine, fontSize = 13.sp, color = InkText)
                        Text("${a.area}, ${a.city} - ${a.pincode}", fontSize = 12.sp, color = MutedText)
                    }
                    IconButton(onClick = {
                        scope.launch {
                            api.deleteAddress(a.id)
                            loadAddresses()
                            statusMsg = true to "Address removed."
                        }
                    }) {
                        Icon(Icons.Default.Delete, contentDescription = "Delete", tint = RoseError)
                    }
                }
            }

            Spacer(modifier = Modifier.height(10.dp))
            HorizontalDivider(color = BorderLight)
            Spacer(modifier = Modifier.height(10.dp))
            Text("Add New Address", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = NavyPrimary)
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(value = label, onValueChange = { label = it }, label = { Text("Label (Home)") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(6.dp))
            OutlinedTextField(value = addressLine, onValueChange = { addressLine = it }, label = { Text("Flat / House / Society") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.fillMaxWidth())
            Spacer(modifier = Modifier.height(6.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(value = area, onValueChange = { area = it }, label = { Text("Area") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = city, onValueChange = { city = it }, label = { Text("City") }, shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
                OutlinedTextField(value = pincode, onValueChange = { pincode = it }, label = { Text("PIN") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number), shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f))
            }
            Spacer(modifier = Modifier.height(10.dp))
            Button(
                onClick = {
                    scope.launch {
                        try {
                            api.addAddress(mapOf("label" to label, "addressLine" to addressLine, "area" to area, "city" to city, "pincode" to pincode))
                            addressLine = ""; area = ""; pincode = ""
                            loadAddresses()
                            statusMsg = true to "Address saved!"
                        } catch (t: Throwable) {
                            statusMsg = false to extractApiError(t, "Failed to add address")
                        }
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = BlueSecondary),
                shape = RoundedCornerShape(12.dp)
            ) { Text("Save Address") }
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
