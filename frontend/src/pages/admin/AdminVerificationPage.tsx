import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle, FileText } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { WorkerProfile } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export function AdminVerificationPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: workers, isLoading } = useQuery({
    queryKey: ['admin-verifications'],
    queryFn: async () => {
      const res = await api.get<{ workers: WorkerProfile[] }>('/admin/verifications');
      return res.data.workers;
    },
  });

  const handleDecision = async (workerId: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await api.patch(`/admin/verifications/${workerId}`, {
        status,
        notes: status === 'VERIFIED' ? 'Approved by admin' : 'Document unclear or incomplete',
      });
      showToast(`Worker marked ${status}`);
      queryClient.invalidateQueries({ queryKey: ['admin-verifications'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Worker Verification Requests</h1>
        <p className="text-sm text-slate-600">Review identity documents and approve verified professionals.</p>
      </div>

      <div className="space-y-4">
        {(workers ?? []).map((w) => (
          <div key={w.id} className="kc-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#142B4A]">{w.user?.name}</h3>
                <StatusBadge status={w.verificationStatus} />
              </div>
              <p className="text-xs text-slate-500">
                {w.user?.email} • {w.user?.mobile} • {w.experienceYears} yrs exp
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {w.documents && w.documents.length > 0 ? (
                  w.documents.map((d) => (
                    <span
                      key={d.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      <FileText className="h-3.5 w-3.5 text-[#2878E5]" />
                      {d.docType} ({d.docNumberMasked})
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400">No documents uploaded yet</span>
                )}
              </div>
            </div>

            <div className="flex gap-2 shrink-0">
              {w.verificationStatus !== 'VERIFIED' && (
                <button
                  onClick={() => handleDecision(w.id, 'VERIFIED')}
                  className="kc-btn-primary bg-emerald-600 hover:bg-emerald-700 py-2 px-3 text-xs"
                >
                  <CheckCircle2 className="h-4 w-4" /> Approve
                </button>
              )}
              {w.verificationStatus !== 'REJECTED' && (
                <button
                  onClick={() => handleDecision(w.id, 'REJECTED')}
                  className="kc-btn-outline py-2 px-3 text-xs text-rose-600"
                >
                  <XCircle className="h-4 w-4" /> Reject
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
