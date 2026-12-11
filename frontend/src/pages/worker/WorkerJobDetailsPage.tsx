import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MapPin, Calendar, Clock, IndianRupee, CheckCircle2 } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Job } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatINR } from '../../lib/format';

export function WorkerJobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [proposedAmount, setProposedAmount] = useState('');
  const [coverMessage, setCoverMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const { data: job, isLoading } = useQuery({
    queryKey: ['worker-job-detail', id],
    queryFn: async () => {
      const res = await api.get<{ job: Job }>(`/jobs/${id}`);
      return res.data.job;
    },
  });

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.post(`/jobs/${id}/apply`, {
        proposedAmount: Number(proposedAmount),
        coverMessage,
      });
      showToast('Application submitted to customer!');
      queryClient.invalidateQueries({ queryKey: ['worker-job-detail', id] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAccept = async () => {
    setBusy(true);
    try {
      await api.post(`/jobs/${id}/accept`);
      showToast('Job accepted and booking confirmed!');
      navigate('/worker/accepted-jobs');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusy(false);
    }
  };

  if (isLoading || !job) return <LoadingSpinner />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="kc-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase text-[#2878E5]">{job.category.name}</span>
          <StatusBadge status={job.status} />
          <StatusBadge status={job.urgency} />
        </div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">{job.title}</h1>
        <p className="text-sm text-slate-600 whitespace-pre-line">{job.description}</p>

        <div className="grid gap-3 sm:grid-cols-2 rounded-xl bg-[#F7F9FC] p-4 text-sm text-slate-700">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#2878E5]" />
            <span>
              {job.fullAddress || `${job.area}, ${job.city} - ${job.pincode} (Exact address shared after confirmation)`}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#2878E5]" />
            <span>{formatDate(job.preferredDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#2878E5]" />
            <span>{job.preferredTime}</span>
          </div>
          <div className="flex items-center gap-2 font-bold text-emerald-700">
            <IndianRupee className="h-4 w-4" />
            <span>{formatINR(job.budgetMin)} – {formatINR(job.budgetMax)}</span>
          </div>
        </div>
      </div>

      {job.myApplication ? (
        <div className="kc-card p-6 border-l-4 border-l-emerald-500">
          <h2 className="font-bold text-[#142B4A]">Your Application Status</h2>
          <div className="mt-2 flex items-center gap-3">
            <StatusBadge status={job.myApplication.status} />
            <span className="text-sm font-bold text-emerald-700">
              Your Quote: {formatINR(job.myApplication.proposedAmount)}
            </span>
          </div>
        </div>
      ) : (
        ['OPEN', 'APPLICATIONS_RECEIVED'].includes(job.status) && (
          <div className="kc-card p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#142B4A]">Apply or Accept This Job</h2>
                <p className="text-xs text-slate-500">Submit your custom quote or accept at the estimated budget.</p>
              </div>
              <button onClick={handleAccept} disabled={busy} className="kc-btn-secondary">
                <CheckCircle2 className="h-4 w-4" /> Accept Job Directly
              </button>
            </div>

            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-[#142B4A] mb-1">
                  Your Proposed Quote (₹)
                </label>
                <input
                  required
                  type="number"
                  min={100}
                  value={proposedAmount}
                  onChange={(e) => setProposedAmount(e.target.value)}
                  placeholder={`Between ${job.budgetMin} and ${job.budgetMax}`}
                  className="kc-input"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#142B4A] mb-1">
                  Message to Customer
                </label>
                <textarea
                  required
                  rows={3}
                  value={coverMessage}
                  onChange={(e) => setCoverMessage(e.target.value)}
                  placeholder="Share your relevant experience, tools you bring, and arrival time..."
                  className="kc-input"
                />
              </div>
              <button type="submit" disabled={busy} className="kc-btn-primary w-full py-3">
                {busy ? 'Submitting...' : 'Submit Application'}
              </button>
            </form>
          </div>
        )
      )}
    </div>
  );
}
