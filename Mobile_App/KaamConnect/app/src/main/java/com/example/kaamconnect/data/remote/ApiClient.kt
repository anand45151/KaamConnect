package com.example.kaamconnect.data.remote

import com.example.kaamconnect.data.local.SessionManager
import com.example.kaamconnect.data.model.ApiErrorResponse
import com.google.gson.Gson
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.HttpException
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object ApiClient {
    private var retrofit: Retrofit? = null
    private var currentBaseUrl: String? = null

    fun getApi(sessionManager: SessionManager): KaamConnectApi {
        val baseUrl = sessionManager.getBaseUrl()
        if (retrofit == null || currentBaseUrl != baseUrl) {
            val logging = HttpLoggingInterceptor().apply {
                level = HttpLoggingInterceptor.Level.BASIC
            }

            val client = OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(20, TimeUnit.SECONDS)
                .addInterceptor(logging)
                .addInterceptor { chain ->
                    val token = sessionManager.getToken()
                    val reqBuilder = chain.request().newBuilder()
                    if (!token.isNullOrBlank()) {
                        reqBuilder.addHeader("Authorization", "Bearer $token")
                    }
                    chain.proceed(reqBuilder.build())
                }
                .build()

            retrofit = Retrofit.Builder()
                .baseUrl(baseUrl)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()
            currentBaseUrl = baseUrl
        }
        return retrofit!!.create(KaamConnectApi::class.java)
    }

    fun reset() {
        retrofit = null
        currentBaseUrl = null
    }
}

fun extractApiError(t: Throwable, fallback: String = "Something went wrong"): String {
    if (t is HttpException) {
        val raw = t.response()?.errorBody()?.string()
        if (!raw.isNullOrBlank()) {
            try {
                val parsed = Gson().fromJson(raw, ApiErrorResponse::class.java)
                if (!parsed.error.isNullOrBlank()) return parsed.error
                if (!parsed.message.isNullOrBlank()) return parsed.message
            } catch (_: Exception) {
            }
        }
    }
    return t.localizedMessage ?: fallback
}
