package com.example.kaamconnect.data.remote

import com.example.kaamconnect.data.model.*
import retrofit2.http.*

interface KaamConnectApi {

    // Auth
    @POST("auth/login")
    suspend fun login(@Body body: Map<String, @JvmSuppressWildcards Any>): AuthResponse

    @POST("auth/register")
    suspend fun register(@Body body: Map<String, @JvmSuppressWildcards Any>): AuthResponse

    @GET("auth/me")
    suspend fun getMe(): UserResponse

    @PATCH("auth/me")
    suspend fun updateAccount(@Body body: Map<String, @JvmSuppressWildcards Any>): UserResponse

    @POST("auth/change-password")
    suspend fun changePassword(@Body body: Map<String, String>): Map<String, Any>

    // Categories
    @GET("categories")
    suspend fun getCategories(): CategoriesResponse

    // Customer
    @GET("customer/dashboard")
    suspend fun getCustomerDashboard(): CustomerDashboardResponse

    @GET("customer/workers")
    suspend fun findWorkers(
        @Query("q") q: String? = null,
        @Query("city") city: String? = null,
        @Query("pincode") pincode: String? = null,
        @Query("categoryId") categoryId: String? = null
    ): WorkersResponse

    @GET("customer/addresses")
    suspend fun getAddresses(): AddressesResponse

    @POST("customer/addresses")
    suspend fun addAddress(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @DELETE("customer/addresses/{id}")
    suspend fun deleteAddress(@Path("id") id: String): Map<String, Any>

    // Worker
    @GET("worker/dashboard")
    suspend fun getWorkerDashboard(): WorkerDashboardResponse

    @PATCH("worker/availability")
    suspend fun toggleAvailability(): Map<String, WorkerProfileDto>

    @PATCH("worker/profile")
    suspend fun updateWorkerProfile(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @POST("worker/skills")
    suspend fun addWorkerSkill(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @DELETE("worker/skills/{id}")
    suspend fun removeWorkerSkill(@Path("id") id: String): Map<String, Any>

    @POST("worker/service-areas")
    suspend fun addServiceArea(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @DELETE("worker/service-areas/{id}")
    suspend fun removeServiceArea(@Path("id") id: String): Map<String, Any>

    @POST("worker/documents")
    suspend fun submitDocument(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @GET("worker/applications")
    suspend fun getWorkerApplications(): ApplicationsResponse

    @GET("worker/earnings")
    suspend fun getWorkerEarnings(): BookingsResponse

    // Jobs
    @POST("jobs")
    suspend fun createJob(@Body body: Map<String, @JvmSuppressWildcards Any>): JobDetailResponse

    @GET("jobs/my")
    suspend fun getMyJobs(): JobsResponse

    @GET("jobs/available")
    suspend fun getAvailableJobs(
        @Query("q") q: String? = null,
        @Query("categoryId") categoryId: String? = null,
        @Query("city") city: String? = null,
        @Query("pincode") pincode: String? = null,
        @Query("urgency") urgency: String? = null
    ): JobsResponse

    @GET("jobs/{id}")
    suspend fun getJobDetail(@Path("id") id: String): JobDetailResponse

    @PATCH("jobs/{id}/status")
    suspend fun updateJobStatus(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): JobDetailResponse

    @POST("jobs/{id}/apply")
    suspend fun applyForJob(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>

    @POST("jobs/{id}/accept")
    suspend fun acceptJob(@Path("id") id: String): BookingSingleResponse

    @POST("jobs/{id}/applications/{appId}/select")
    suspend fun selectWorkerApplication(
        @Path("id") jobId: String,
        @Path("appId") appId: String
    ): BookingSingleResponse

    @POST("jobs/{id}/applications/{appId}/reject")
    suspend fun rejectWorkerApplication(
        @Path("id") jobId: String,
        @Path("appId") appId: String
    ): Map<String, Any>

    // Bookings
    @GET("bookings")
    suspend fun getBookings(): BookingsResponse

    @POST("bookings/{id}/start")
    suspend fun startBooking(@Path("id") id: String): BookingSingleResponse

    @POST("bookings/{id}/worker-complete")
    suspend fun workerCompleteBooking(@Path("id") id: String): BookingSingleResponse

    @POST("bookings/{id}/confirm-complete")
    suspend fun confirmCompleteBooking(@Path("id") id: String): BookingSingleResponse

    @PATCH("bookings/{id}/payment")
    suspend fun updatePayment(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>

    // Messages
    @GET("messages/threads")
    suspend fun getMessageThreads(): ThreadsResponse

    @GET("messages/booking/{bookingId}")
    suspend fun getBookingMessages(@Path("bookingId") bookingId: String): MessagesResponse

    @POST("messages/booking/{bookingId}")
    suspend fun sendMessage(
        @Path("bookingId") bookingId: String,
        @Body body: Map<String, String>
    ): MessageSingleResponse

    // Notifications
    @GET("notifications")
    suspend fun getNotifications(): NotificationsResponse

    @PATCH("notifications/{id}/read")
    suspend fun markNotificationRead(@Path("id") id: String): Map<String, Any>

    @PATCH("notifications/read-all")
    suspend fun markAllNotificationsRead(): Map<String, Any>

    // Reviews & Complaints
    @POST("reviews")
    suspend fun createReview(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @GET("reviews/worker/{workerId}")
    suspend fun getWorkerReviews(@Path("workerId") workerId: String): ReviewsResponse

    @POST("complaints")
    suspend fun createComplaint(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    // Admin
    @GET("admin/stats")
    suspend fun getAdminStats(): AdminStatsResponse

    @GET("admin/users")
    suspend fun getAdminUsers(@Query("role") role: String? = null): UsersResponse

    @PATCH("admin/users/{id}/suspend")
    suspend fun suspendUser(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>

    @GET("admin/verifications")
    suspend fun getAdminVerifications(): WorkersResponse

    @PATCH("admin/verifications/{workerId}")
    suspend fun decideVerification(
        @Path("workerId") workerId: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>

    @GET("admin/jobs")
    suspend fun getAdminJobs(): JobsResponse

    @GET("admin/categories")
    suspend fun getAdminCategories(): CategoriesResponse

    @POST("admin/categories")
    suspend fun createAdminCategory(@Body body: Map<String, @JvmSuppressWildcards Any>): Map<String, Any>

    @PATCH("admin/categories/{id}")
    suspend fun updateAdminCategory(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>

    @GET("admin/complaints")
    suspend fun getAdminComplaints(): ComplaintsResponse

    @PATCH("admin/complaints/{id}")
    suspend fun resolveComplaint(
        @Path("id") id: String,
        @Body body: Map<String, @JvmSuppressWildcards Any>
    ): Map<String, Any>
}
