import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Play, CheckCircle2, MessageSquare, MapPin, Phone } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Booking } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export function AcceptedJobsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['worker-bookings'],
    queryFn: async () => {
      const res = await api.get<{ bookings: Booking[] }>('/bookings');
      return res.data.bookings;
    },
  });

  const active = (bookings ?? []).filter((b) => ['CONFIRMED', 'IN_PROGRESS'].includes(b.status));

  const handleStart = async (bookingId: string) => {
    try {
      await api.post(`/bookings/${bookingId}/start`);
      showToast('Job status updated to In Progress!');
      queryClient.invalidateQueries({ queryKey: ['worker-bookings'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleWorkerComplete = async (bookingId: string) => {
    try {
      await api.post(`/bookings/${bookingId}/worker-complete`);
      showToast('Marked complete! Customer notified to confirm.');
      queryClient.invalidateQueries({ queryKey: ['worker-bookings'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">My Accepted Jobs</h1>
        <p className="text-sm text-slate-600">
          Full customer address and contact details are unlocked for confirmed bookings.
        </p>
      </div>

      {active.length === 0 ? (
        <EmptyState
          title="No active bookings"
          description="Browse available jobs in your area and apply or accept one."
          action={<Link to="/worker/jobs" className="kc-btn-primary">Browse Available Jobs</Link>}
        />
      ) : (
        <div className="space-y-4">
          {active.map((b) => (
            <div key={b.id} className="kc-card p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2878E5]">{b.job.category?.name}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-[#142B4A]">{b.job.title}</h2>
                </div>
                <span className="text-lg font-extrabold text-emerald-700">
                  {formatINR(b.agreedAmount)}
                </span>
              </div>

              <div className="rounded-xl bg-[#F7F9FC] p-4 grid gap-2 sm:grid-cols-2 text-sm text-slate-700">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-[#2878E5] mt-0.5 shrink-0" />
                  <span>{b.job.fullAddress}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#2878E5] shrink-0" />
                  <span>
                    {b.customer?.user.name} • <strong>{b.customer?.user.mobile}</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-500">
                  Scheduled: {formatDate(b.job.preferredDate)} ({b.job.preferredTime})
                </span>
                <div className="flex flex-wrap gap-2">
                  <Link to={`/worker/messages?booking=${b.id}`} className="kc-btn-outline py-1.5 px-3 text-xs">
                    <MessageSquare className="h-3.5 w-3.5" /> Message Customer
                  </Link>
                  {b.status === 'CONFIRMED' && (
                    <button onClick={() => handleStart(b.id)} className="kc-btn-secondary py-1.5 px-3 text-xs">
                      <Play className="h-3.5 w-3.5" /> Start Work
                    </button>
                  )}
                  {b.status === 'IN_PROGRESS' && !b.completedAt && (
                    <button
                      onClick={() => handleWorkerComplete(b.id)}
                      className="kc-btn-primary bg-emerald-600 hover:bg-emerald-700 py-1.5 px-3 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark Completed
                    </button>
                  )}
                  {b.completedAt && (
                    <span className="text-xs font-semibold text-amber-700 py-1.5">
                      Awaiting customer confirmation
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
