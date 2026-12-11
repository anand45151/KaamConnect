import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { formatINR } from '../../lib/format';

export function AdminReportsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const res = await api.get<{ stats: Record<string, number> }>('/admin/stats');
      return res.data.stats;
    },
  });

  if (isLoading || !data) return <LoadingSpinner />;

  const metrics = [
    { label: 'Total Registered Users', value: data.totalUsers },
    { label: 'Households / Customers', value: data.totalCustomers },
    { label: 'Registered Workers', value: data.totalWorkers },
    { label: 'Verified Workers', value: data.verifiedWorkers },
    { label: 'Total Posted Jobs', value: data.totalJobs },
    { label: 'Active Bookings', value: data.activeBookings },
    { label: 'Completed Bookings', value: data.completedBookings },
    { label: 'Total Booking Volume', value: formatINR(data.totalBookingVolumeInr ?? 0) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Platform Reports & Analytics</h1>
        <p className="text-sm text-slate-600">Real-time operational summary across KaamConnect.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="kc-card p-5">
            <p className="text-xs font-bold uppercase text-slate-500">{m.label}</p>
            <p className="mt-2 text-2xl font-extrabold text-[#142B4A]">{m.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
