import { useQuery } from '@tanstack/react-query';
import { IndianRupee } from 'lucide-react';
import { api } from '../../lib/api';
import { Booking } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { formatDate, formatINR } from '../../lib/format';

export function EarningsPage() {
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['worker-earnings'],
    queryFn: async () => {
      const res = await api.get<{ bookings: Booking[] }>('/worker/earnings');
      return res.data.bookings;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  const list = bookings ?? [];
  const total = list.reduce((acc, b) => acc + (b.payment?.finalAgreedAmount ?? b.agreedAmount), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Earnings Summary</h1>
        <p className="text-sm text-slate-600">Track your direct customer payments (Cash, UPI, Bank Transfer).</p>
      </div>

      <div className="kc-card p-6 bg-gradient-to-r from-[#142B4A] to-[#1D487C] text-white">
        <p className="text-xs font-bold uppercase text-slate-300">Total Lifetime Earnings</p>
        <p className="mt-2 text-3xl font-extrabold flex items-center gap-2">
          <IndianRupee className="h-7 w-7 text-[#F59E0B]" /> {formatINR(total)}
        </p>
        <p className="mt-1 text-xs text-slate-300">Across {list.length} completed bookings</p>
      </div>

      <div className="kc-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Job</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Method</th>
              <th className="px-4 py-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {list.map((b) => (
              <tr key={b.id}>
                <td className="px-4 py-3 font-medium text-[#142B4A]">{b.job.title}</td>
                <td className="px-4 py-3 text-slate-600">{b.customer?.user.name}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(b.completedAt || b.createdAt)}</td>
                <td className="px-4 py-3 text-xs font-semibold">{b.payment?.paymentMethod || 'CASH'}</td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {formatINR(b.payment?.finalAgreedAmount ?? b.agreedAmount)}
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No earnings recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
