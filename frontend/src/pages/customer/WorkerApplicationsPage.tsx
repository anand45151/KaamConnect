import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Job } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatINR } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export function WorkerApplicationsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['customer-jobs'],
    queryFn: async () => {
      const res = await api.get<{ jobs: Job[] }>('/jobs/my');
      return res.data.jobs;
    },
  });

  const applications = (jobs ?? []).flatMap((job) =>
    (job.applications ?? []).map((app) => ({ ...app, jobTitle: job.title, jobId: job.id }))
  );

  const handleAction = async (jobId: string, appId: string, action: 'select' | 'reject') => {
    try {
      await api.post(`/jobs/${jobId}/applications/${appId}/${action}`);
      showToast(action === 'select' ? 'Worker confirmed!' : 'Application rejected', action === 'select' ? 'success' : 'info');
      queryClient.invalidateQueries({ queryKey: ['customer-jobs'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Worker Applications</h1>
        <p className="text-sm text-slate-600">Review quotes from workers who applied to your jobs.</p>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          title="No applications yet"
          description="When workers apply to your posted household jobs, their quotes will appear here."
          action={<Link to="/customer/create-job" className="kc-btn-primary">Post a Job</Link>}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <div key={app.id} className="kc-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <Link to={`/customer/jobs/${app.jobId}`} className="text-xs font-bold text-[#2878E5] hover:underline">
                  Job: {app.jobTitle}
                </Link>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-bold text-[#142B4A]">{app.worker?.user?.name}</span>
                  {app.worker?.verificationStatus === 'VERIFIED' && (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  )}
                  <StatusBadge status={app.status} />
                </div>
                <p className="mt-1.5 text-sm text-slate-600">{app.coverMessage}</p>
              </div>
              <div className="flex flex-col sm:items-end gap-2 shrink-0">
                <span className="text-lg font-extrabold text-emerald-700">{formatINR(app.proposedAmount)}</span>
                {app.status === 'PENDING' && (
                  <div className="flex gap-2">
                    <button onClick={() => handleAction(app.jobId, app.id, 'select')} className="kc-btn-primary py-1.5 px-3 text-xs">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Confirm
                    </button>
                    <button onClick={() => handleAction(app.jobId, app.id, 'reject')} className="kc-btn-outline py-1.5 px-3 text-xs text-rose-600">
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
