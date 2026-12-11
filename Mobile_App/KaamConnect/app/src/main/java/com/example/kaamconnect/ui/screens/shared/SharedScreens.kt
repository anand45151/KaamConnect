package com.example.kaamconnect.ui.screens.shared

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.kaamconnect.data.local.SessionManager
import com.example.kaamconnect.data.model.MessageDto
import com.example.kaamconnect.data.model.MessageThreadDto
import com.example.kaamconnect.data.model.NotificationDto
import com.example.kaamconnect.data.remote.ApiClient
import com.example.kaamconnect.data.remote.extractApiError
import com.example.kaamconnect.ui.components.EmptyStateView
import com.example.kaamconnect.ui.components.KaamCard
import com.example.kaamconnect.ui.components.LoadingView
import com.example.kaamconnect.ui.components.StatusBadge
import com.example.kaamconnect.ui.components.formatShortDate
import com.example.kaamconnect.ui.theme.*
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

@Composable
fun MessagesScreen(
    sessionManager: SessionManager,
    currentUserId: String,
    currentUserRole: String,
    initialBookingId: String? = null
) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var threads by remember { mutableStateOf<List<MessageThreadDto>>(emptyList()) }
    var selectedThread by remember { mutableStateOf<MessageThreadDto?>(null) }
    var messages by remember { mutableStateOf<List<MessageDto>>(emptyList()) }
    var searchQuery by remember { mutableStateOf("") }
    var inputText by remember { mutableStateOf("") }
    var sendError by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(true) }
    val chatListState = rememberLazyListState()

    fun loadThreads() {
        scope.launch {
            try {
                val res = api.getMessageThreads().threads
                threads = res
                if (!initialBookingId.isNullOrBlank() && selectedThread == null) {
                    selectedThread = res.find { it.id == initialBookingId }
                }
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { loadThreads() }

    LaunchedEffect(selectedThread?.id) {
        val bookingId = selectedThread?.id ?: return@LaunchedEffect
        while (true) {
            try {
                messages = api.getBookingMessages(bookingId).messages
            } catch (_: Exception) {
            }
            delay(4000)
        }
    }

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            chatListState.animateScrollToItem(messages.size - 1)
        }
    }

    if (loading) {
        LoadingView("Loading conversations...")
        return
    }

    if (selectedThread != null) {
        val thread = selectedThread!!
        val otherName = if (currentUserRole == "CUSTOMER") thread.worker.user.name else thread.customer.user.name

        Column(modifier = Modifier.fillMaxSize().background(SurfaceBackground)) {
            Surface(color = CardWhite, shadowElevation = 2.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = { selectedThread = null; sendError = null }) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = NavyPrimary)
                    }
                    Box(
                        modifier = Modifier.size(38.dp).clip(CircleShape).background(NavyPrimary),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(otherName.take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(otherName, fontWeight = FontWeight.Bold, color = NavyPrimary, fontSize = 15.sp)
                        Text(
                            "${thread.job.title} • ${thread.job.area}",
                            color = BlueSecondary,
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            sendError?.let { err ->
                Surface(color = RoseSoft, modifier = Modifier.fillMaxWidth()) {
                    Text(err, color = RoseError, fontSize = 12.sp, modifier = Modifier.padding(horizontal = 14.dp, vertical = 6.dp))
                }
            }

            if (messages.isEmpty()) {
                Box(modifier = Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.padding(24.dp)) {
                        Icon(Icons.Default.Forum, contentDescription = null, tint = BlueSecondary, modifier = Modifier.size(40.dp))
                        Spacer(modifier = Modifier.height(8.dp))
                        Text("Start the conversation", fontWeight = FontWeight.Bold, color = NavyPrimary)
                        Text("Coordinate arrival time, gate pass, or tools here.", fontSize = 12.sp, color = MutedText)
                    }
                }
            } else {
                LazyColumn(
                    state = chatListState,
                    modifier = Modifier.weight(1f).padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(messages) { msg ->
                        val mine = msg.senderId == currentUserId
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start
                        ) {
                            Surface(
                                color = if (mine) NavyPrimary else CardWhite,
                                shape = RoundedCornerShape(
                                    topStart = 16.dp,
                                    topEnd = 16.dp,
                                    bottomStart = if (mine) 16.dp else 4.dp,
                                    bottomEnd = if (mine) 4.dp else 16.dp
                                ),
                                border = if (mine) null else BorderStroke(1.dp, BorderLight),
                                modifier = Modifier.widthIn(max = 285.dp)
                            ) {
                                Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)) {
                                    Text(
                                        msg.content,
                                        color = if (mine) Color.White else InkText,
                                        fontSize = 14.sp
                                    )
                                    Spacer(modifier = Modifier.height(3.dp))
                                    Text(
                                        formatShortDate(msg.createdAt),
                                        color = if (mine) Color.White.copy(alpha = 0.7f) else MutedText,
                                        fontSize = 10.sp
                                    )
                                }
                            }
                        }
                    }
                }
            }

            Surface(color = CardWhite, shadowElevation = 4.dp) {
                Row(
                    modifier = Modifier.fillMaxWidth().padding(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = inputText,
                        onValueChange = { inputText = it; sendError = null },
                        placeholder = { Text("Type a message...") },
                        singleLine = true,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    IconButton(
                        onClick = {
                            val text = inputText.trim()
                            if (text.isNotEmpty()) {
                                inputText = ""
                                scope.launch {
                                    try {
                                        val sent = api.sendMessage(thread.id, mapOf("content" to text)).message
                                        messages = messages + sent
                                    } catch (t: Throwable) {
                                        sendError = extractApiError(t, "Failed to send message")
                                    }
                                }
                            }
                        },
                        modifier = Modifier
                            .size(48.dp)
                            .background(NavyPrimary, RoundedCornerShape(14.dp))
                    ) {
                        Icon(Icons.AutoMirrored.Filled.Send, contentDescription = "Send", tint = Color.White)
                    }
                }
            }
        }
        return
    }

    val filteredThreads = threads.filter { t ->
        if (searchQuery.isBlank()) true
        else {
            val other = if (currentUserRole == "CUSTOMER") t.worker.user.name else t.customer.user.name
            other.contains(searchQuery, ignoreCase = true) ||
                t.job.title.contains(searchQuery, ignoreCase = true)
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Column {
                    Text("Messages", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                    Text("Confirmed booking conversations", fontSize = 13.sp, color = MutedText)
                }
                IconButton(onClick = { loadThreads() }) {
                    Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = BlueSecondary)
                }
            }
            if (threads.isNotEmpty()) {
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    placeholder = { Text("Search by name or job...") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )
            }
            Spacer(modifier = Modifier.height(4.dp))
        }

        if (filteredThreads.isEmpty()) {
            item {
                EmptyStateView(
                    title = "No conversations yet",
                    subtitle = "Messaging unlocks once a booking is confirmed."
                )
            }
        } else {
            items(filteredThreads) { t ->
                val otherName = if (currentUserRole == "CUSTOMER") t.worker.user.name else t.customer.user.name
                KaamCard(onClick = { selectedThread = t }) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier.size(44.dp).clip(CircleShape).background(NavyPrimary),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(otherName.take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold)
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text(otherName, fontWeight = FontWeight.Bold, fontSize = 15.sp, color = NavyPrimary)
                                StatusBadge(t.job.status)
                            }
                            Text("${t.job.title} • ${t.job.area}", fontSize = 12.sp, color = BlueSecondary, fontWeight = FontWeight.SemiBold, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            t.messages.firstOrNull()?.let { last ->
                                Spacer(modifier = Modifier.height(2.dp))
                                Text(last.content, fontSize = 13.sp, color = MutedText, maxLines = 1, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        }
    }
}

private fun notificationIcon(type: String): Pair<ImageVector, Color> {
    return when (type) {
        "NEW_JOB" -> Icons.Default.Work to BlueSecondary
        "NEW_APPLICATION" -> Icons.Default.PersonAdd to AmberAccent
        "JOB_ACCEPTED", "BOOKING_CONFIRMED" -> Icons.Default.CheckCircle to EmeraldSuccess
        "JOB_CANCELLED" -> Icons.Default.Cancel to RoseError
        "JOB_COMPLETED" -> Icons.Default.TaskAlt to EmeraldSuccess
        "NEW_MESSAGE" -> Icons.Default.Forum to BlueSecondary
        "NEW_REVIEW" -> Icons.Default.Star to AmberAccent
        "VERIFICATION_UPDATE" -> Icons.Default.VerifiedUser to EmeraldSuccess
        else -> Icons.Default.Notifications to NavyPrimary
    }
}

@Composable
fun NotificationsScreen(sessionManager: SessionManager) {
    val api = remember { ApiClient.getApi(sessionManager) }
    val scope = rememberCoroutineScope()
    var notifications by remember { mutableStateOf<List<NotificationDto>>(emptyList()) }
    var unreadCount by remember { mutableIntStateOf(0) }
    var loading by remember { mutableStateOf(true) }

    fun load() {
        scope.launch {
            try {
                val res = api.getNotifications()
                notifications = res.notifications
                unreadCount = res.unreadCount
            } catch (_: Exception) {
            } finally {
                loading = false
            }
        }
    }

    LaunchedEffect(Unit) { load() }

    if (loading) {
        LoadingView("Loading notifications...")
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(SurfaceBackground).padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Notifications", fontSize = 22.sp, fontWeight = FontWeight.ExtraBold, color = NavyPrimary)
                    Text("$unreadCount unread alerts", fontSize = 13.sp, color = MutedText)
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconButton(onClick = { load() }) {
                        Icon(Icons.Default.Refresh, contentDescription = "Refresh", tint = BlueSecondary)
                    }
                    if (unreadCount > 0) {
                        TextButton(onClick = {
                            scope.launch {
                                api.markAllNotificationsRead()
                                load()
                            }
                        }) {
                            Icon(Icons.Default.DoneAll, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Mark all read", fontSize = 12.sp)
                        }
                    }
                }
            }
        }

        if (notifications.isEmpty()) {
            item {
                EmptyStateView(
                    title = "You're all caught up",
                    subtitle = "Alerts for job applications, bookings, and messages appear here."
                )
            }
        } else {
            items(notifications) { n ->
                val (icon, tint) = notificationIcon(n.type)
                Surface(
                    onClick = {
                        if (!n.isRead) {
                            scope.launch {
                                api.markNotificationRead(n.id)
                                load()
                            }
                        }
                    },
                    shape = RoundedCornerShape(16.dp),
                    color = if (n.isRead) CardWhite else BlueSoft.copy(alpha = 0.55f),
                    border = BorderStroke(1.dp, if (n.isRead) BorderLight else BlueSecondary.copy(alpha = 0.4f)),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(modifier = Modifier.padding(14.dp), verticalAlignment = Alignment.Top) {
                        Box(
                            modifier = Modifier.size(38.dp).clip(RoundedCornerShape(12.dp)).background(tint.copy(alpha = 0.12f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(20.dp))
                        }
                        Spacer(modifier = Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Text(
                                    n.title,
                                    fontWeight = if (n.isRead) FontWeight.SemiBold else FontWeight.ExtraBold,
                                    fontSize = 14.sp,
                                    color = NavyPrimary,
                                    modifier = Modifier.weight(1f)
                                )
                                if (!n.isRead) {
                                    Box(modifier = Modifier.size(8.dp).clip(CircleShape).background(BlueSecondary))
                                }
                            }
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(n.message, fontSize = 13.sp, color = InkText)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(formatShortDate(n.createdAt), fontSize = 11.sp, color = MutedText)
                        }
                    }
                }
            }
        }
    }
}
