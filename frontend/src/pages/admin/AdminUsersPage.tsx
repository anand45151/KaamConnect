import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Ban, CheckCircle } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { User } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../lib/format';

export function AdminUsersPage() {
  const [roleFilter, setRoleFilter] = useState('');
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: users, isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter],
    queryFn: async () => {
      const res = await api.get<{ users: User[] }>('/admin/users', {
        params: { role: roleFilter || undefined },
      });
      return res.data.users;
    },
  });

  const toggleSuspend = async (user: User) => {
    try {
      await api.patch(`/admin/users/${user.id}/suspend`, {
        isSuspended: !user.isSuspended,
        suspensionReason: !user.isSuspended ? 'Flagged by admin review' : undefined,
      });
      showToast(user.isSuspended ? 'Account unsuspended' : 'Account suspended', 'info');
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">User Management</h1>
          <p className="text-sm text-slate-600">Manage customers, workers, and account suspensions.</p>
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="kc-input w-auto">
          <option value="">All Roles</option>
          <option value="CUSTOMER">Customers</option>
          <option value="WORKER">Workers</option>
          <option value="ADMIN">Admins</option>
        </select>
      </div>

      <div className="kc-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email / Mobile</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(users ?? []).map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold text-[#142B4A]">{u.name}</td>
                <td className="px-4 py-3 text-slate-600">
                  <div>{u.email}</div>
                  <div className="text-xs text-slate-400">{u.mobile}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#EEF3F9] px-2.5 py-0.5 text-xs font-bold text-[#142B4A]">
                    {u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-500">{u.createdAt ? formatDate(u.createdAt) : '-'}</td>
                <td className="px-4 py-3">
                  {u.isSuspended ? (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                      Suspended
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {u.role !== 'ADMIN' && (
                    <button
                      onClick={() => toggleSuspend(u)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        u.isSuspended
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                      }`}
                    >
                      {u.isSuspended ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5" /> Restore
                        </>
                      ) : (
                        <>
                          <Ban className="h-3.5 w-3.5" /> Suspend
                        </>
                      )}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
