import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  ShieldCheck,
  Briefcase,
  AlertTriangle,
  IndianRupee,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../../lib/api';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

interface AdminStatsResp {
  stats: {
    totalUsers: number;
    totalCustomers: number;
    totalWorkers: number;
    verifiedWorkers: number;
    pendingVerifications: number;
    totalJobs: number;
    openJobs: number;
    activeBookings: number;
    completedBookings: number;
    openComplaints: number;
    totalCategories: number;
    totalBookingVolumeInr: number;
  };
  recentJobs: Array<{
    id: string;
    title: string;
    city: string;
    status: string;
    createdAt: string;
    category: { name: string };
    customer: { user: { name: string } };
  }>;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    isSuspended: boolean;
    createdAt: string;
  }>;
}

export function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await api.get<AdminStatsResp>('/admin/stats');
      return res.data;
    },
  });

  if (isLoading || !data) return <LoadingSpinner label="Loading admin analytics..." />;

  const s = data.stats;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Admin Control Center</h1>
        <p className="text-sm text-slate-600">
          Platform-wide metrics, worker verification queue, and dispute resolution.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link to="/admin/users" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Total Users</span>
            <Users className="h-5 w-5 text-[#2878E5]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">{s.totalUsers}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {s.totalCustomers} Customers • {s.totalWorkers} Workers
          </p>
        </Link>

        <Link to="/admin/verifications" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Pending Verifications</span>
            <ShieldCheck className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">{s.pendingVerifications}</p>
          <p className="text-xs text-emerald-700 mt-0.5">{s.verifiedWorkers} Verified Workers</p>
        </Link>

        <Link to="/admin/jobs" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Jobs & Bookings</span>
            <Briefcase className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">{s.totalJobs}</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {s.openJobs} Open • {s.completedBookings} Completed
          </p>
        </Link>

        <Link to="/admin/complaints" className="kc-card p-5 hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold uppercase text-slate-500">Booking Volume</span>
            <IndianRupee className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">
            {formatINR(s.totalBookingVolumeInr)}
          </p>
          <p className="text-xs text-rose-600 mt-0.5 flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> {s.openComplaints} Open Complaints
          </p>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="kc-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#142B4A]">Recent Jobs</h2>
            <Link to="/admin/jobs" className="text-xs font-semibold text-[#2878E5]">View all</Link>
          </div>
          <div className="space-y-3">
            {data.recentJobs.map((j) => (
              <div key={j.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-[#142B4A]">{j.title}</p>
                  <p className="text-xs text-slate-500">
                    {j.category.name} • {j.city} • By {j.customer.user.name}
                  </p>
                </div>
                <StatusBadge status={j.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="kc-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-[#142B4A]">Recent Registrations</h2>
            <Link to="/admin/users" className="text-xs font-semibold text-[#2878E5]">View all</Link>
          </div>
          <div className="space-y-3">
            {data.recentUsers.map((u) => (
              <div key={u.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0">
                <div>
                  <p className="text-sm font-semibold text-[#142B4A]">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email} • {formatDate(u.createdAt)}</p>
                </div>
                <span className="rounded-full bg-[#EEF3F9] px-2.5 py-0.5 text-xs font-bold text-[#142B4A]">
                  {u.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
