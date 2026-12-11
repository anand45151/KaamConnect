import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { Job } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

export function AdminJobsPage() {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => {
      const res = await api.get<{ jobs: Job[] }>('/admin/jobs');
      return res.data.jobs;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">All Platform Jobs</h1>
        <p className="text-sm text-slate-600">Monitor posted, confirmed, and completed household jobs.</p>
      </div>

      <div className="kc-card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Job Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Budget</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {(jobs ?? []).map((j) => (
              <tr key={j.id}>
                <td className="px-4 py-3">
                  <div className="font-semibold text-[#142B4A]">{j.title}</div>
                  <div className="text-xs text-slate-400">{formatDate(j.preferredDate)}</div>
                </td>
                <td className="px-4 py-3 text-xs font-bold text-[#2878E5]">{j.category.name}</td>
                <td className="px-4 py-3 text-slate-600">{j.area}, {j.city}</td>
                <td className="px-4 py-3 text-slate-600">{j.customer?.user.name}</td>
                <td className="px-4 py-3 font-semibold text-emerald-700">
                  {formatINR(j.budgetMin)}–{formatINR(j.budgetMax)}
                </td>
                <td className="px-4 py-3"><StatusBadge status={j.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
