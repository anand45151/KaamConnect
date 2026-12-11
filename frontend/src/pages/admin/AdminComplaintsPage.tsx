import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '../../lib/api';
import { ComplaintItem } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { useToast } from '../../context/ToastContext';

export function AdminComplaintsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [resolutionText, setResolutionText] = useState<Record<string, string>>({});

  const { data: complaints, isLoading } = useQuery({
    queryKey: ['admin-complaints'],
    queryFn: async () => {
      const res = await api.get<{ complaints: ComplaintItem[] }>('/admin/complaints');
      return res.data.complaints;
    },
  });

  const handleResolve = async (id: string, status: 'INVESTIGATING' | 'RESOLVED' | 'DISMISSED') => {
    try {
      await api.patch(`/admin/complaints/${id}`, {
        status,
        resolution: resolutionText[id] || `Marked as ${status}`,
      });
      showToast(`Complaint updated to ${status}`);
      queryClient.invalidateQueries({ queryKey: ['admin-complaints'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">Complaints & Disputes</h1>
      <div className="space-y-4">
        {(complaints ?? []).map((c) => (
          <div key={c.id} className="kc-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#142B4A]">{c.subject}</h3>
              <StatusBadge status={c.status} />
            </div>
            <p className="text-xs text-slate-500">
              Reported by: {c.reporter?.name} ({c.reporter?.role})
              {c.booking?.job.title && ` • Job: ${c.booking.job.title}`}
            </p>
            <p className="text-sm text-slate-700">{c.description}</p>
            {c.status !== 'RESOLVED' && c.status !== 'DISMISSED' && (
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                <input
                  value={resolutionText[c.id] || ''}
                  onChange={(e) => setResolutionText({ ...resolutionText, [c.id]: e.target.value })}
                  placeholder="Resolution notes for reporter..."
                  className="kc-input flex-1"
                />
                <button onClick={() => handleResolve(c.id, 'RESOLVED')} className="kc-btn-primary text-xs">
                  Resolve
                </button>
                <button onClick={() => handleResolve(c.id, 'DISMISSED')} className="kc-btn-outline text-xs">
                  Dismiss
                </button>
              </div>
            )}
          </div>
        ))}
        {!complaints?.length && <p className="text-sm text-slate-500">No complaints submitted.</p>}
      </div>
    </div>
  );
}
