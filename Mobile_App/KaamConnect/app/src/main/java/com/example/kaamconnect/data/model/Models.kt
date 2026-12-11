package com.example.kaamconnect.data.model

data class ApiErrorResponse(
    val error: String? = null,
    val message: String? = null
)

data class AuthResponse(
    val token: String,
    val user: UserDto
)

data class UserResponse(
    val user: UserDto
)

data class UserDto(
    val id: String,
    val name: String,
    val email: String,
    val mobile: String,
    val role: String,
    val profilePicture: String? = null,
    val isActive: Boolean = true,
    val isSuspended: Boolean = false,
    val suspensionReason: String? = null,
    val createdAt: String? = null,
    val customerProfile: CustomerProfileDto? = null,
    val workerProfile: WorkerProfileDto? = null
)

data class CustomerProfileDto(
    val id: String,
    val userId: String,
    val defaultCity: String? = null,
    val defaultPincode: String? = null,
    val bio: String? = null,
    val addresses: List<CustomerAddressDto> = emptyList()
)

data class CustomerAddressDto(
    val id: String,
    val label: String,
    val addressLine: String,
    val landmark: String? = null,
    val area: String,
    val city: String,
    val state: String = "Maharashtra",
    val pincode: String,
    val isDefault: Boolean = false
)

data class WorkerProfileDto(
    val id: String,
    val userId: String,
    val bio: String? = null,
    val experienceYears: Int = 0,
    val hourlyRate: Int = 300,
    val dailyRate: Int? = null,
    val isAvailable: Boolean = true,
    val verificationStatus: String = "PENDING",
    val verificationNotes: String? = null,
    val averageRating: Double = 0.0,
    val totalReviews: Int = 0,
    val totalJobsCompleted: Int = 0,
    val user: UserSummaryDto? = null,
    val skills: List<WorkerSkillDto> = emptyList(),
    val serviceAreas: List<WorkerServiceAreaDto> = emptyList(),
    val documents: List<WorkerDocumentDto> = emptyList(),
    val reviewsReceived: List<ReviewDto> = emptyList()
)

data class UserSummaryDto(
    val id: String? = null,
    val name: String,
    val email: String? = null,
    val mobile: String? = null,
    val profilePicture: String? = null
)

data class ServiceCategoryDto(
    val id: String,
    val name: String,
    val slug: String,
    val description: String,
    val iconName: String = "Wrench",
    val baseRateMin: Int = 200,
    val baseRateMax: Int = 1500,
    val isActive: Boolean = true
)

data class WorkerSkillDto(
    val id: String,
    val categoryId: String,
    val skillName: String,
    val qualification: String? = null,
    val experienceYears: Int = 0,
    val category: ServiceCategoryDto? = null
)

data class WorkerServiceAreaDto(
    val id: String,
    val city: String,
    val area: String,
    val pincode: String,
    val radiusKm: Int = 10
)

data class WorkerDocumentDto(
    val id: String,
    val docType: String,
    val docNumberMasked: String,
    val fileUrl: String,
    val status: String,
    val adminNotes: String? = null
)

data class JobDto(
    val id: String,
    val customerId: String,
    val categoryId: String,
    val category: ServiceCategoryDto? = null,
    val title: String,
    val description: String,
    val city: String,
    val area: String,
    val pincode: String,
    val fullAddress: String? = null,
    val preferredDate: String,
    val preferredTime: String,
    val budgetMin: Int,
    val budgetMax: Int,
    val urgency: String = "NORMAL",
    val additionalInstructions: String? = null,
    val status: String = "OPEN",
    val selectedWorkerId: String? = null,
    val createdAt: String = "",
    val locationScore: Int? = null,
    val hasApplied: Boolean? = null,
    val myApplication: MyApplicationSummaryDto? = null,
    val customer: CustomerWrapperDto? = null,
    val applications: List<JobApplicationDto>? = null,
    val booking: BookingDto? = null
)

data class MyApplicationSummaryDto(
    val id: String,
    val status: String,
    val proposedAmount: Int
)

data class CustomerWrapperDto(
    val id: String? = null,
    val user: UserSummaryDto
)

data class WorkerWrapperDto(
    val id: String? = null,
    val user: UserSummaryDto
)

data class JobApplicationDto(
    val id: String,
    val jobId: String,
    val workerId: String,
    val proposedAmount: Int,
    val coverMessage: String,
    val status: String,
    val createdAt: String = "",
    val worker: WorkerProfileDto? = null,
    val job: JobDto? = null
)

data class PaymentDto(
    val id: String,
    val bookingId: String,
    val estimatedBudgetMin: Int,
    val estimatedBudgetMax: Int,
    val finalAgreedAmount: Int,
    val paymentMethod: String,
    val paymentStatus: String
)

data class ReviewDto(
    val id: String,
    val bookingId: String,
    val rating: Int,
    val comment: String,
    val isHidden: Boolean = false,
    val createdAt: String = "",
    val customer: CustomerWrapperDto? = null,
    val worker: WorkerWrapperDto? = null
)

data class BookingDto(
    val id: String,
    val jobId: String,
    val customerId: String,
    val workerId: String,
    val agreedAmount: Int,
    val status: String,
    val startedAt: String? = null,
    val completedAt: String? = null,
    val customerConfirmedAt: String? = null,
    val createdAt: String = "",
    val job: JobDto? = null,
    val customer: CustomerWrapperDto? = null,
    val worker: WorkerWrapperDto? = null,
    val payment: PaymentDto? = null,
    val review: ReviewDto? = null
)

data class NotificationDto(
    val id: String,
    val type: String,
    val title: String,
    val message: String,
    val link: String? = null,
    val isRead: Boolean = false,
    val createdAt: String = ""
)

data class MessageDto(
    val id: String,
    val bookingId: String,
    val senderId: String,
    val receiverId: String,
    val content: String,
    val isRead: Boolean = false,
    val createdAt: String = "",
    val sender: UserSummaryDto? = null
)

data class MessageThreadDto(
    val id: String,
    val job: JobDto,
    val customer: CustomerWrapperDto,
    val worker: WorkerWrapperDto,
    val messages: List<MessageDto> = emptyList()
)

data class ComplaintDto(
    val id: String,
    val bookingId: String? = null,
    val subject: String,
    val description: String,
    val category: String = "SERVICE_ISSUE",
    val status: String = "OPEN",
    val resolution: String? = null,
    val createdAt: String = "",
    val reporter: UserSummaryDto? = null
)

// Wrapper responses
data class CategoriesResponse(val categories: List<ServiceCategoryDto>)
data class WorkersResponse(val workers: List<WorkerProfileDto>)
data class JobsResponse(val jobs: List<JobDto>)
data class JobDetailResponse(val job: JobDto)
data class BookingsResponse(val bookings: List<BookingDto>)
data class BookingSingleResponse(val booking: BookingDto)
data class AddressesResponse(val addresses: List<CustomerAddressDto>)
data class ApplicationsResponse(val applications: List<JobApplicationDto>)
data class NotificationsResponse(val notifications: List<NotificationDto>, val unreadCount: Int)
data class ThreadsResponse(val threads: List<MessageThreadDto>)
data class MessagesResponse(val messages: List<MessageDto>)
data class MessageSingleResponse(val message: MessageDto)
data class ReviewsResponse(val reviews: List<ReviewDto>)
data class ComplaintsResponse(val complaints: List<ComplaintDto>)
data class UsersResponse(val users: List<UserDto>)

data class CustomerDashboardStats(
    val totalJobsPosted: Int = 0,
    val activeBookingsCount: Int = 0,
    val pendingApplicationsCount: Int = 0,
    val completedJobsCount: Int = 0,
    val unreadNotifications: Int = 0
)

data class CustomerDashboardResponse(
    val stats: CustomerDashboardStats,
    val activeBookings: List<BookingDto> = emptyList(),
    val recentCompleted: List<BookingDto> = emptyList(),
    val recommendedWorkers: List<WorkerProfileDto> = emptyList()
)

data class WorkerDashboardStats(
    val acceptedJobsCount: Int = 0,
    val pendingApplicationsCount: Int = 0,
    val completedJobsCount: Int = 0,
    val dailyEarnings: Int = 0,
    val monthlyEarnings: Int = 0,
    val totalEarnings: Int = 0,
    val averageRating: Double = 0.0,
    val totalReviews: Int = 0,
    val unreadNotifications: Int = 0
)

data class WorkerDashboardResponse(
    val worker: WorkerProfileDto,
    val profileCompletion: Int = 0,
    val stats: WorkerDashboardStats,
    val acceptedBookings: List<BookingDto> = emptyList(),
    val nearbyJobs: List<JobDto> = emptyList()
)

data class AdminStatsDto(
    val totalUsers: Int = 0,
    val totalCustomers: Int = 0,
    val totalWorkers: Int = 0,
    val verifiedWorkers: Int = 0,
    val pendingVerifications: Int = 0,
    val totalJobs: Int = 0,
    val openJobs: Int = 0,
    val activeBookings: Int = 0,
    val completedBookings: Int = 0,
    val openComplaints: Int = 0,
    val totalCategories: Int = 0,
    val totalBookingVolumeInr: Int = 0
)

data class AdminStatsResponse(
    val stats: AdminStatsDto,
    val recentJobs: List<JobDto> = emptyList(),
    val recentUsers: List<UserDto> = emptyList()
)
