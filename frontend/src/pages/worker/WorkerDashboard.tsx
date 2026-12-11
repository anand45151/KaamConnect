import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  IndianRupee,
  Star,
  CheckSquare,
  ClipboardList,
  ShieldCheck,
  MapPin,
  ToggleLeft,
  ToggleRight,
  ArrowRight,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Booking, Job, WorkerProfile } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

interface WorkerDashData {
  worker: WorkerProfile;
  profileCompletion: number;
  stats: {
    acceptedJobsCount: number;
    pendingApplicationsCount: number;
    completedJobsCount: number;
    dailyEarnings: number;
    monthlyEarnings: number;
    totalEarnings: number;
    averageRating: number;
    totalReviews: number;
    unreadNotifications: number;
  };
  acceptedBookings: Booking[];
  nearbyJobs: Job[];
}

export function WorkerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['worker-dashboard'],
    queryFn: async () => {
      const res = await api.get<WorkerDashData>('/worker/dashboard');
      return res.data;
    },
  });

  const toggleAvailability = async () => {
    try {
      const res = await api.patch<{ worker: WorkerProfile }>('/worker/availability');
      showToast(
        res.data.worker.isAvailable
          ? 'You are now marked Available for new jobs'
          : 'You are now marked Unavailable',
        'info'
      );
      queryClient.invalidateQueries({ queryKey: ['worker-dashboard'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading || !data) return <LoadingSpinner label="Loading worker dashboard..." />;

  const { worker, profileCompletion, stats, acceptedBookings, nearbyJobs } = data;

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#142B4A] to-[#1D487C] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome, {user?.name?.split(' ')[0]}!
            </h1>
            <StatusBadge status={worker.verificationStatus} />
          </div>
          <p className="mt-1 text-slate-200 text-sm">
            Profile Completion: <strong>{profileCompletion}%</strong> •{' '}
            {worker.verificationStatus === 'VERIFIED'
              ? 'Verified Professional'
              : 'Complete verification to unlock higher customer trust'}
          </p>
          <div className="mt-3 w-64 h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[#F59E0B] rounded-full transition-all"
              style={{ width: `${profileCompletion}%` }}
            />
          </div>
        </div>

        <button
          onClick={toggleAvailability}
          className={`inline-flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-bold transition shadow-lg shrink-0 ${
            worker.isAvailable
              ? 'bg-emerald-500 text-white hover:bg-emerald-600'
              : 'bg-slate-600 text-slate-200 hover:bg-slate-700'
          }`}
        >
          {worker.isAvailable ? (
            <>
              <ToggleRight className="h-5 w-5" /> Available for Work
            </>
          ) : (
            <>
              <ToggleLeft className="h-5 w-5" /> Currently Unavailable
            </>
          )}
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="kc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Monthly Earnings</span>
            <IndianRupee className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {formatINR(stats.monthlyEarnings)}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Today: {formatINR(stats.dailyEarnings)}</p>
        </div>

        <Link to="/worker/accepted-jobs" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Accepted Jobs</span>
            <CheckSquare className="h-5 w-5 text-[#2878E5]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">{stats.acceptedJobsCount}</p>
          <p className="text-xs text-slate-500 mt-0.5">Completed: {stats.completedJobsCount}</p>
        </Link>

        <Link to="/worker/applications" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Pending Applications</span>
            <ClipboardList className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {stats.pendingApplicationsCount}
          </p>
        </Link>

        <div className="kc-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Customer Rating</span>
            <Star className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {stats.averageRating.toFixed(1)} ★
          </p>
          <p className="text-xs text-slate-500 mt-0.5">{stats.totalReviews} reviews</p>
        </div>
      </div>

      {/* Verification Prompt if not verified */}
      {worker.verificationStatus !== 'VERIFIED' && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-[#F59E0B] shrink-0" />
            <div>
              <p className="text-sm font-bold text-amber-950">
                Verification Status: {worker.verificationStatus}
              </p>
              <p className="text-xs text-amber-800">
                Upload your Aadhaar, PAN, or Skill Certificate to earn the Verified Worker badge.
              </p>
            </div>
          </div>
          <Link to="/worker/verification" className="kc-btn-primary text-xs shrink-0">
            Upload Documents
          </Link>
        </div>
      )}

      {/* Available Jobs Near Me */}
      <div className="kc-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#142B4A]">Available Jobs Near You</h2>
          <Link
            to="/worker/jobs"
            className="text-xs font-semibold text-[#2878E5] hover:underline inline-flex items-center gap-1"
          >
            Browse all jobs <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {nearbyJobs.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">
            No open jobs in your service areas right now. Check all available jobs!
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {nearbyJobs.map((job) => (
              <div key={job.id} className="rounded-xl border border-slate-200 p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2878E5]">{job.category.name}</span>
                    <StatusBadge status={job.urgency} />
                  </div>
                  <h3 className="mt-1.5 font-bold text-[#142B4A]">{job.title}</h3>
                  <p className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {job.area}, {job.city} ({job.pincode})
                  </p>
                  <p className="mt-2 text-xs text-slate-600 line-clamp-2">{job.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-extrabold text-emerald-700">
                      {formatINR(job.budgetMin)} – {formatINR(job.budgetMax)}
                    </p>
                    <p className="text-[11px] text-slate-400">{formatDate(job.preferredDate)}</p>
                  </div>
                  <Link to={`/worker/jobs/${job.id}`} className="kc-btn-primary py-1.5 px-3 text-xs">
                    View & Apply
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Accepted Bookings */}
      {acceptedBookings.length > 0 && (
        <div className="kc-card p-6">
          <h2 className="text-lg font-bold text-[#142B4A] mb-4">Your Active Bookings</h2>
          <div className="space-y-3">
            {acceptedBookings.map((b) => (
              <Link
                key={b.id}
                to="/worker/accepted-jobs"
                className="block rounded-xl border border-slate-200 p-4 hover:bg-slate-50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#142B4A]">{b.job.title}</span>
                  <StatusBadge status={b.status} />
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Customer: {b.customer?.user.name} • {formatDate(b.job.preferredDate)} •{' '}
                  {formatINR(b.agreedAmount)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
