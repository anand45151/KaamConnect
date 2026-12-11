package com.example.kaamconnect

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.kaamconnect.data.model.UserDto
import com.example.kaamconnect.ui.components.LoadingView
import com.example.kaamconnect.ui.screens.admin.*
import com.example.kaamconnect.ui.screens.auth.LoginScreen
import com.example.kaamconnect.ui.screens.auth.RegisterScreen
import com.example.kaamconnect.ui.screens.customer.*
import com.example.kaamconnect.ui.screens.shared.MessagesScreen
import com.example.kaamconnect.ui.screens.shared.NotificationsScreen
import com.example.kaamconnect.ui.screens.worker.*
import com.example.kaamconnect.ui.theme.*
import com.example.kaamconnect.ui.viewmodel.AuthViewModel

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            KaamConnectTheme {
                KaamConnectApp()
            }
        }
    }
}

private data class NavTab(val key: String, val label: String, val icon: ImageVector)

@Composable
fun KaamConnectApp(authViewModel: AuthViewModel = viewModel()) {
    val user = authViewModel.currentUser

    if (authViewModel.isBootstrapping) {
        LoadingView("Connecting to KaamConnect...")
        return
    }

    if (user == null) {
        var showRegister by remember { mutableStateOf(false) }
        if (showRegister) {
            RegisterScreen(authViewModel = authViewModel, onBackToLogin = { showRegister = false })
        } else {
            LoginScreen(authViewModel = authViewModel, onNavigateRegister = { showRegister = true })
        }
        return
    }

    when (user.role) {
        "CUSTOMER" -> CustomerScaffold(authViewModel = authViewModel, user = user)
        "WORKER" -> WorkerScaffold(authViewModel = authViewModel, user = user)
        else -> AdminScaffold(authViewModel = authViewModel)
    }
}

@Composable
private fun CustomerScaffold(authViewModel: AuthViewModel, user: UserDto) {
    var currentTab by remember { mutableStateOf("home") }
    var subRoute by remember { mutableStateOf<String?>(null) }
    var activeJobId by remember { mutableStateOf<String?>(null) }
    var activeBookingId by remember { mutableStateOf<String?>(null) }

    val tabs = listOf(
        NavTab("home", "Home", Icons.Default.Home),
        NavTab("jobs", "My Jobs", Icons.Default.Work),
        NavTab("workers", "Workers", Icons.Default.People),
        NavTab("messages", "Chat", Icons.Default.Chat),
        NavTab("profile", "Profile", Icons.Default.Person)
    )

    Scaffold(
        containerColor = SurfaceBackground,
        bottomBar = {
            if (subRoute == null) {
                NavigationBar(containerColor = CardWhite) {
                    tabs.forEach { tab ->
                        NavigationBarItem(
                            selected = currentTab == tab.key,
                            onClick = { currentTab = tab.key; activeBookingId = null },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label, maxLines = 1) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = BlueSecondary,
                                selectedTextColor = NavyPrimary,
                                indicatorColor = BlueSoft
                            )
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (subRoute) {
                "create-job" -> CreateJobScreen(
                    sessionManager = authViewModel.sessionManager,
                    onBack = { subRoute = null },
                    onJobCreated = { jobId ->
                        activeJobId = jobId
                        subRoute = "job-detail"
                    }
                )
                "job-detail" -> CustomerJobDetailScreen(
                    sessionManager = authViewModel.sessionManager,
                    jobId = activeJobId ?: "",
                    onBack = { subRoute = null },
                    onOpenChat = { bookingId ->
                        activeBookingId = bookingId
                        subRoute = null
                        currentTab = "messages"
                    }
                )
                "notifications" -> ColumnNotifications(
                    sessionManager = authViewModel.sessionManager,
                    onBack = { subRoute = null }
                )
                else -> when (currentTab) {
                    "home" -> CustomerDashboardScreen(
                        sessionManager = authViewModel.sessionManager,
                        user = user,
                        onPostJob = { subRoute = "create-job" },
                        onOpenJob = { id -> activeJobId = id; subRoute = "job-detail" },
                        onOpenFindWorkers = { currentTab = "workers" },
                        onOpenNotifications = { subRoute = "notifications" }
                    )
                    "jobs" -> MyJobsScreen(
                        sessionManager = authViewModel.sessionManager,
                        onOpenJob = { id -> activeJobId = id; subRoute = "job-detail" },
                        onPostJob = { subRoute = "create-job" }
                    )
                    "workers" -> FindWorkersScreen(
                        sessionManager = authViewModel.sessionManager,
                        onPostJob = { subRoute = "create-job" }
                    )
                    "messages" -> MessagesScreen(
                        sessionManager = authViewModel.sessionManager,
                        currentUserId = user.id,
                        currentUserRole = user.role,
                        initialBookingId = activeBookingId
                    )
                    "profile" -> CustomerProfileScreen(authViewModel = authViewModel, user = user)
                }
            }
        }
    }
}

@Composable
private fun WorkerScaffold(authViewModel: AuthViewModel, user: UserDto) {
    var currentTab by remember { mutableStateOf("home") }
    var subRoute by remember { mutableStateOf<String?>(null) }
    var activeJobId by remember { mutableStateOf<String?>(null) }
    var activeBookingId by remember { mutableStateOf<String?>(null) }

    val tabs = listOf(
        NavTab("home", "Home", Icons.Default.Home),
        NavTab("jobs", "Find Jobs", Icons.Default.Search),
        NavTab("accepted", "Accepted", Icons.Default.CheckCircle),
        NavTab("earnings", "Earnings", Icons.Default.CurrencyRupee),
        NavTab("profile", "Profile", Icons.Default.Person)
    )

    Scaffold(
        containerColor = SurfaceBackground,
        bottomBar = {
            if (subRoute == null) {
                NavigationBar(containerColor = CardWhite) {
                    tabs.forEach { tab ->
                        NavigationBarItem(
                            selected = currentTab == tab.key,
                            onClick = { currentTab = tab.key },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = { Text(tab.label, maxLines = 1) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = BlueSecondary,
                                selectedTextColor = NavyPrimary,
                                indicatorColor = BlueSoft
                            )
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (subRoute) {
                "job-detail" -> WorkerJobDetailScreen(
                    sessionManager = authViewModel.sessionManager,
                    jobId = activeJobId ?: "",
                    onBack = { subRoute = null },
                    onAccepted = {
                        subRoute = null
                        currentTab = "accepted"
                    }
                )
                "messages" -> ColumnMessages(
                    sessionManager = authViewModel.sessionManager,
                    currentUserId = user.id,
                    currentUserRole = user.role,
                    initialBookingId = activeBookingId,
                    onBack = { subRoute = null }
                )
                "notifications" -> ColumnNotifications(
                    sessionManager = authViewModel.sessionManager,
                    onBack = { subRoute = null }
                )
                else -> when (currentTab) {
                    "home" -> WorkerDashboardScreen(
                        sessionManager = authViewModel.sessionManager,
                        user = user,
                        onOpenJob = { id -> activeJobId = id; subRoute = "job-detail" },
                        onOpenJobsTab = { currentTab = "jobs" },
                        onOpenAcceptedTab = { currentTab = "accepted" },
                        onOpenMessages = { activeBookingId = null; subRoute = "messages" },
                        onOpenNotifications = { subRoute = "notifications" }
                    )
                    "jobs" -> AvailableJobsScreen(
                        sessionManager = authViewModel.sessionManager,
                        onOpenJob = { id -> activeJobId = id; subRoute = "job-detail" }
                    )
                    "accepted" -> AcceptedJobsScreen(
                        sessionManager = authViewModel.sessionManager,
                        onOpenChat = { bookingId ->
                            activeBookingId = bookingId
                            subRoute = "messages"
                        }
                    )
                    "earnings" -> WorkerEarningsScreen(sessionManager = authViewModel.sessionManager)
                    "profile" -> WorkerProfileScreen(authViewModel = authViewModel, user = user)
                }
            }
        }
    }
}

@Composable
private fun AdminScaffold(authViewModel: AuthViewModel) {
    var currentTab by remember { mutableStateOf("dashboard") }

    val tabs = listOf(
        NavTab("dashboard", "Stats", Icons.Default.Dashboard),
        NavTab("users", "Users", Icons.Default.People),
        NavTab("kyc", "KYC", Icons.Default.VerifiedUser),
        NavTab("complaints", "Disputes", Icons.Default.ReportProblem)
    )

    Scaffold(
        containerColor = SurfaceBackground,
        bottomBar = {
            NavigationBar(containerColor = CardWhite) {
                tabs.forEach { tab ->
                    NavigationBarItem(
                        selected = currentTab == tab.key,
                        onClick = { currentTab = tab.key },
                        icon = { Icon(tab.icon, contentDescription = tab.label) },
                        label = { Text(tab.label, maxLines = 1) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = BlueSecondary,
                            selectedTextColor = NavyPrimary,
                            indicatorColor = BlueSoft
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(modifier = Modifier.padding(innerPadding)) {
            when (currentTab) {
                "dashboard" -> AdminDashboardScreen(authViewModel.sessionManager, authViewModel)
                "users" -> AdminUsersScreen(authViewModel.sessionManager)
                "kyc" -> AdminVerificationsScreen(authViewModel.sessionManager)
                "complaints" -> AdminComplaintsScreen(authViewModel.sessionManager)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ColumnMessages(
    sessionManager: com.example.kaamconnect.data.local.SessionManager,
    currentUserId: String,
    currentUserRole: String,
    initialBookingId: String?,
    onBack: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Messages") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { pad ->
        Box(modifier = Modifier.padding(pad)) {
            MessagesScreen(
                sessionManager = sessionManager,
                currentUserId = currentUserId,
                currentUserRole = currentUserRole,
                initialBookingId = initialBookingId
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun ColumnNotifications(
    sessionManager: com.example.kaamconnect.data.local.SessionManager,
    onBack: () -> Unit
) {
    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Alerts") },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Back")
                    }
                }
            )
        }
    ) { pad ->
        Box(modifier = Modifier.padding(pad)) {
            NotificationsScreen(sessionManager = sessionManager)
        }
    }
}
