import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Booking } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

export function WorkHistoryPage() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['worker-earnings'],
    queryFn: async () => {
      const res = await api.get<{ bookings: Booking[] }>('/worker/earnings');
      return res.data.bookings;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Completed Work History</h1>
        <p className="text-sm text-slate-600">Record of all household tasks you have completed.</p>
      </div>

      {!bookings?.length ? (
        <EmptyState
          title="No completed jobs yet"
          description="Your completed bookings will appear here once customers confirm completion."
        />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <div key={b.id} className="kc-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#2878E5]">{b.job.category?.name}</span>
                  <StatusBadge status={b.status} />
                </div>
                <h3 className="mt-1 font-bold text-[#142B4A]">{b.job.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Customer: {b.customer?.user.name} • Completed {formatDate(b.completedAt || b.createdAt)}
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-base font-extrabold text-emerald-700">
                  {formatINR(b.payment?.finalAgreedAmount ?? b.agreedAmount)}
                </p>
                <p className="text-xs text-slate-500">{b.payment?.paymentMethod} • {b.payment?.paymentStatus}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
