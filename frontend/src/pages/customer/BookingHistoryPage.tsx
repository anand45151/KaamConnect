import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Booking } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

export function BookingHistoryPage() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['customer-bookings'],
    queryFn: async () => {
      const res = await api.get<{ bookings: Booking[] }>('/bookings');
      return res.data.bookings;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Booking History</h1>
        <p className="text-sm text-slate-600">All your confirmed, ongoing, and completed household bookings.</p>
      </div>

      {!bookings?.length ? (
        <EmptyState
          title="No bookings yet"
          description="Confirm a worker application on any of your posted jobs to create a booking."
          action={<Link to="/customer/jobs" className="kc-btn-primary">View My Jobs</Link>}
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Link key={b.id} to={`/customer/jobs/${b.jobId}`} className="kc-card p-5 block hover:border-[#2878E5] transition">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2878E5]">{b.job.category?.name}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <h3 className="mt-1 font-bold text-[#142B4A]">{b.job.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Worker: <strong>{b.worker?.user.name}</strong> • Date: {formatDate(b.job.preferredDate)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-base font-extrabold text-emerald-700">{formatINR(b.agreedAmount)}</p>
                  <p className="text-xs text-slate-500">
                    Payment: {b.payment?.paymentMethod} ({b.payment?.paymentStatus})
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
