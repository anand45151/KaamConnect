import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  PlusCircle,
  Search,
  Briefcase,
  ClipboardList,
  CheckCircle2,
  Bell,
  Star,
  MapPin,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { Booking, ServiceCategory, WorkerProfile } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { CategoryIcon } from '../../components/CategoryIcon';
import { formatDate, formatINR } from '../../lib/format';

interface DashboardResponse {
  stats: {
    totalJobsPosted: number;
    activeBookingsCount: number;
    pendingApplicationsCount: number;
    completedJobsCount: number;
    unreadNotifications: number;
  };
  activeBookings: Booking[];
  recentCompleted: Booking[];
  recommendedWorkers: WorkerProfile[];
}

export function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['customer-dashboard'],
    queryFn: async () => {
      const res = await api.get<DashboardResponse>('/customer/dashboard');
      return res.data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  if (isLoading) return <LoadingSpinner label="Loading your household dashboard..." />;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/customer/find-workers?q=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#142B4A] to-[#1D487C] p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Namaste, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="mt-1 text-slate-200 text-sm sm:text-base">
            Need help around the house? Post a requirement or connect with verified workers nearby.
          </p>
          <form onSubmit={handleSearch} className="mt-4 flex gap-2 max-w-md">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search plumber, electrician, cleaner..."
                className="w-full rounded-xl bg-white pl-9 pr-3 py-2 text-sm text-[#202B3C] placeholder:text-slate-400 focus:outline-none"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#2878E5] px-4 py-2 text-sm font-semibold hover:bg-[#1C62C4]">
              Search
            </button>
          </form>
        </div>

        <Link
          to="/customer/create-job"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#F59E0B] px-6 py-3.5 text-sm font-bold text-[#142B4A] shadow-lg hover:bg-amber-400 transition shrink-0"
        >
          <PlusCircle className="h-5 w-5" /> Post a New Job
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/customer/bookings" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Active Bookings</span>
            <Briefcase className="h-5 w-5 text-[#2878E5]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {data?.stats.activeBookingsCount ?? 0}
          </p>
        </Link>
        <Link to="/customer/applications" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Pending Applications</span>
            <ClipboardList className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {data?.stats.pendingApplicationsCount ?? 0}
          </p>
        </Link>
        <Link to="/customer/bookings" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Completed Jobs</span>
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {data?.stats.completedJobsCount ?? 0}
          </p>
        </Link>
        <Link to="/customer/notifications" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Unread Alerts</span>
            <Bell className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {data?.stats.unreadNotifications ?? 0}
          </p>
        </Link>
      </div>

      {/* Popular Service Categories */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-[#142B4A]">Popular Service Categories</h2>
          <Link to="/customer/create-job" className="text-sm font-semibold text-[#2878E5] hover:underline">
            Post custom requirement
          </Link>
        </div>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
          {(categories ?? []).slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              to={`/customer/create-job?category=${cat.id}`}
              className="kc-card p-3.5 text-center hover:border-[#2878E5] transition group"
            >
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF3F9] text-[#2878E5] group-hover:bg-[#2878E5] group-hover:text-white transition">
                <CategoryIcon name={cat.iconName} className="h-5 w-5" />
              </div>
              <p className="mt-2 text-xs font-semibold text-[#142B4A] line-clamp-1">{cat.name}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Active Bookings & Recommended Workers */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="kc-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#142B4A]">Active Bookings</h2>
            <Link to="/customer/bookings" className="text-xs font-semibold text-[#2878E5] hover:underline">
              View all
            </Link>
          </div>
          {data?.activeBookings.length ? (
            <div className="space-y-3">
              {data.activeBookings.map((b) => (
                <Link
                  key={b.id}
                  to={`/customer/jobs/${b.jobId}`}
                  className="block rounded-xl border border-slate-200 p-4 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-[#142B4A] truncate">{b.job.title}</h3>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    Worker: <span className="font-semibold text-slate-700">{b.worker?.user.name}</span> •{' '}
                    {formatDate(b.job.preferredDate)} • {formatINR(b.agreedAmount)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">
              No active bookings right now. Post a job to get started!
            </p>
          )}
        </div>

        <div className="kc-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#142B4A]">Recommended Verified Workers</h2>
            <Link to="/customer/find-workers" className="text-xs font-semibold text-[#2878E5] hover:underline inline-flex items-center gap-1">
              Browse all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {(data?.recommendedWorkers ?? []).map((w) => (
              <div key={w.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142B4A] text-sm font-bold text-white shrink-0">
                    {w.user?.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="font-bold text-sm text-[#142B4A] truncate">{w.user?.name}</p>
                      <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    </div>
                    <p className="text-xs text-slate-500 flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3" /> {w.serviceAreas?.[0]?.area || 'Local'}, {w.serviceAreas?.[0]?.city || 'India'}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="flex items-center justify-end gap-1 text-xs font-bold text-[#142B4A]">
                    <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                    {w.averageRating.toFixed(1)}
                  </div>
                  <p className="text-xs font-semibold text-emerald-700">{formatINR(w.hourlyRate)}/hr</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recently Completed */}
      {data?.recentCompleted && data.recentCompleted.length > 0 && (
        <div className="kc-card p-6">
          <h2 className="text-lg font-bold text-[#142B4A] mb-4">Recently Completed Jobs</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.recentCompleted.map((b) => (
              <Link
                key={b.id}
                to={`/customer/jobs/${b.jobId}`}
                className="rounded-xl border border-slate-200 p-4 hover:bg-slate-50 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#2878E5]">{b.job.category?.name}</span>
                  <StatusBadge status={b.status} />
                </div>
                <h3 className="mt-1.5 font-bold text-sm text-[#142B4A] line-clamp-1">{b.job.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  By {b.worker?.user.name} • {formatINR(b.agreedAmount)}
                </p>
                {!b.review && (
                  <span className="mt-2 inline-block text-xs font-semibold text-[#F59E0B]">
                    ★ Leave a review
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
