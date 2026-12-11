import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicLayout } from './components/PublicLayout';
import { DashboardLayout } from './components/DashboardLayout';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { ServicesPage } from './pages/public/ServicesPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { BecomeWorkerPage } from './pages/public/BecomeWorkerPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { TermsPage, PrivacyPage } from './pages/public/LegalPages';

// Customer Pages
import { CustomerDashboard } from './pages/customer/CustomerDashboard';
import { CreateJobPage } from './pages/customer/CreateJobPage';
import { MyJobsPage } from './pages/customer/MyJobsPage';
import { CustomerJobDetailsPage } from './pages/customer/CustomerJobDetailsPage';
import { WorkerApplicationsPage } from './pages/customer/WorkerApplicationsPage';
import { FindWorkersPage } from './pages/customer/FindWorkersPage';
import { BookingHistoryPage } from './pages/customer/BookingHistoryPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

// Worker Pages
import { WorkerDashboard } from './pages/worker/WorkerDashboard';
import { AvailableJobsPage } from './pages/worker/AvailableJobsPage';
import { WorkerJobDetailsPage } from './pages/worker/WorkerJobDetailsPage';
import { MyApplicationsPage } from './pages/worker/MyApplicationsPage';
import { AcceptedJobsPage } from './pages/worker/AcceptedJobsPage';
import { WorkHistoryPage } from './pages/worker/WorkHistoryPage';
import { EarningsPage } from './pages/worker/EarningsPage';
import { WorkerProfilePage } from './pages/worker/WorkerProfilePage';
import { WorkerVerificationPage } from './pages/worker/WorkerVerificationPage';

// Shared Pages
import { MessagesPage } from './pages/shared/MessagesPage';
import { NotificationsPage } from './pages/shared/NotificationsPage';
import { SettingsPage } from './pages/shared/SettingsPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminVerificationPage } from './pages/admin/AdminVerificationPage';
import { AdminJobsPage } from './pages/admin/AdminJobsPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminReviewsPage } from './pages/admin/AdminReviewsPage';
import { AdminComplaintsPage } from './pages/admin/AdminComplaintsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 15000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/become-worker" element={<BecomeWorkerPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/privacy" element={<PrivacyPage />} />
              </Route>

              {/* Customer Routes */}
              <Route element={<ProtectedRoute allowedRoles={['CUSTOMER']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/customer/dashboard" element={<CustomerDashboard />} />
                  <Route path="/customer/create-job" element={<CreateJobPage />} />
                  <Route path="/customer/jobs" element={<MyJobsPage />} />
                  <Route path="/customer/jobs/:id" element={<CustomerJobDetailsPage />} />
                  <Route path="/customer/applications" element={<WorkerApplicationsPage />} />
                  <Route path="/customer/find-workers" element={<FindWorkersPage />} />
                  <Route path="/customer/bookings" element={<BookingHistoryPage />} />
                  <Route path="/customer/messages" element={<MessagesPage />} />
                  <Route path="/customer/notifications" element={<NotificationsPage />} />
                  <Route path="/customer/profile" element={<CustomerProfilePage />} />
                  <Route path="/customer/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Worker Routes */}
              <Route element={<ProtectedRoute allowedRoles={['WORKER']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/worker/dashboard" element={<WorkerDashboard />} />
                  <Route path="/worker/jobs" element={<AvailableJobsPage />} />
                  <Route path="/worker/jobs/:id" element={<WorkerJobDetailsPage />} />
                  <Route path="/worker/applications" element={<MyApplicationsPage />} />
                  <Route path="/worker/accepted-jobs" element={<AcceptedJobsPage />} />
                  <Route path="/worker/history" element={<WorkHistoryPage />} />
                  <Route path="/worker/earnings" element={<EarningsPage />} />
                  <Route path="/worker/messages" element={<MessagesPage />} />
                  <Route path="/worker/notifications" element={<NotificationsPage />} />
                  <Route path="/worker/profile" element={<WorkerProfilePage />} />
                  <Route path="/worker/verification" element={<WorkerVerificationPage />} />
                  <Route path="/worker/settings" element={<SettingsPage />} />
                </Route>
              </Route>

              {/* Admin Routes */}
              <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
                <Route element={<DashboardLayout />}>
                  <Route path="/admin/dashboard" element={<AdminDashboard />} />
                  <Route path="/admin/users" element={<AdminUsersPage />} />
                  <Route path="/admin/verifications" element={<AdminVerificationPage />} />
                  <Route path="/admin/jobs" element={<AdminJobsPage />} />
                  <Route path="/admin/categories" element={<AdminCategoriesPage />} />
                  <Route path="/admin/reviews" element={<AdminReviewsPage />} />
                  <Route path="/admin/complaints" element={<AdminComplaintsPage />} />
                  <Route path="/admin/reports" element={<AdminReportsPage />} />
                  <Route path="/admin/settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
