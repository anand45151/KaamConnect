package com.example.kaamconnect.ui.viewmodel

import android.app.Application
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.kaamconnect.data.local.SessionManager
import com.example.kaamconnect.data.model.UserDto
import com.example.kaamconnect.data.remote.ApiClient
import com.example.kaamconnect.data.remote.extractApiError
import kotlinx.coroutines.launch

class AuthViewModel(application: Application) : AndroidViewModel(application) {
    val sessionManager = SessionManager(application)

    var currentUser by mutableStateOf<UserDto?>(null)
        private set
    var isBootstrapping by mutableStateOf(true)
        private set
    var isLoading by mutableStateOf(false)
        private set
    var errorMessage by mutableStateOf<String?>(null)
        private set

    init {
        restoreSession()
    }

    fun restoreSession() {
        val token = sessionManager.getToken()
        if (token.isNullOrBlank()) {
            isBootstrapping = false
            return
        }
        viewModelScope.launch {
            try {
                val res = ApiClient.getApi(sessionManager).getMe()
                currentUser = res.user
            } catch (_: Exception) {
                sessionManager.clearToken()
                currentUser = null
            } finally {
                isBootstrapping = false
            }
        }
    }

    fun refreshUser() {
        viewModelScope.launch {
            try {
                val res = ApiClient.getApi(sessionManager).getMe()
                currentUser = res.user
            } catch (_: Exception) {
            }
        }
    }

    fun login(emailOrMobile: String, password: String, onSuccess: () -> Unit = {}) {
        viewModelScope.launch {
            isLoading = true
            errorMessage = null
            try {
                val res = ApiClient.getApi(sessionManager).login(
                    mapOf("emailOrMobile" to emailOrMobile.trim(), "password" to password)
                )
                sessionManager.saveToken(res.token)
                currentUser = res.user
                refreshUser()
                onSuccess()
            } catch (t: Throwable) {
                errorMessage = extractApiError(t, "Invalid credentials")
            } finally {
                isLoading = false
            }
        }
    }

    fun register(
        name: String,
        email: String,
        mobile: String,
        password: String,
        role: String,
        city: String,
        area: String,
        pincode: String,
        addressLine: String,
        hourlyRate: Int,
        experienceYears: Int,
        onSuccess: () -> Unit = {}
    ) {
        viewModelScope.launch {
            isLoading = true
            errorMessage = null
            try {
                val payload = mutableMapOf<String, Any>(
                    "name" to name.trim(),
                    "email" to email.trim().lowercase(),
                    "mobile" to mobile.trim(),
                    "password" to password,
                    "role" to role,
                    "city" to city.trim(),
                    "area" to area.trim(),
                    "pincode" to pincode.trim()
                )
                if (role == "CUSTOMER" && addressLine.isNotBlank()) {
                    payload["addressLine"] = addressLine.trim()
                }
                if (role == "WORKER") {
                    payload["hourlyRate"] = hourlyRate
                    payload["experienceYears"] = experienceYears
                }

                val res = ApiClient.getApi(sessionManager).register(payload)
                sessionManager.saveToken(res.token)
                currentUser = res.user
                refreshUser()
                onSuccess()
            } catch (t: Throwable) {
                errorMessage = extractApiError(t, "Registration failed")
            } finally {
                isLoading = false
            }
        }
    }

    fun updateServerUrl(url: String) {
        sessionManager.saveBaseUrl(url.trim())
        ApiClient.reset()
    }

    fun clearError() {
        errorMessage = null
    }

    fun logout() {
        sessionManager.clearToken()
        currentUser = null
        errorMessage = null
    }
}
