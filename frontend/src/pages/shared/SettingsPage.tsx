import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Lock, AlertTriangle } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { useToast } from '../../context/ToastContext';
import { ComplaintItem } from '../../types';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate } from '../../lib/format';

export function SettingsPage() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { data: complaints } = useQuery({
    queryKey: ['my-complaints'],
    queryFn: async () => {
      const res = await api.get<{ complaints: ComplaintItem[] }>('/complaints/my');
      return res.data.complaints;
    },
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      showToast('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">Account Settings</h1>

      <form onSubmit={handlePasswordChange} className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#2878E5]" /> Change Password
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            required
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current Password"
            className="kc-input"
          />
          <input
            required
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password (min 6 chars)"
            className="kc-input"
          />
        </div>
        <button type="submit" className="kc-btn-primary text-xs">Update Password</button>
      </form>

      <div className="kc-card p-6 space-y-4">
        <h2 className="font-bold text-[#142B4A] flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-[#F59E0B]" /> My Submitted Complaints & Disputes
        </h2>
        {complaints && complaints.length > 0 ? (
          <div className="space-y-2.5">
            {complaints.map((c) => (
              <div key={c.id} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#142B4A]">{c.subject}</span>
                  <StatusBadge status={c.status} />
                </div>
                <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                {c.resolution && (
                  <p className="text-xs text-emerald-700 mt-2 font-medium">
                    Resolution: {c.resolution}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-1">{formatDate(c.createdAt)}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500">You have no open complaints.</p>
        )}
      </div>
    </div>
  );
}
