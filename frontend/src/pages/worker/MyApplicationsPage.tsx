import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { JobApplication } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

export function MyApplicationsPage() {
  const { data: applications, isLoading } = useQuery({
    queryKey: ['worker-applications'],
    queryFn: async () => {
      const res = await api.get<{ applications: JobApplication[] }>('/worker/applications');
      return res.data.applications;
    },
  });

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">My Job Applications</h1>
        <p className="text-sm text-slate-600">Track the status of your submitted quotes.</p>
      </div>

      {!applications?.length ? (
        <EmptyState
          title="No applications submitted yet"
          description="Browse available jobs and submit your quote to start getting booked."
          action={<Link to="/worker/jobs" className="kc-btn-primary">Browse Jobs</Link>}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => (
            <Link
              key={app.id}
              to={`/worker/jobs/${app.jobId}`}
              className="kc-card p-5 block hover:border-[#2878E5] transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#2878E5]">{app.job?.category?.name}</span>
                    <StatusBadge status={app.status} />
                  </div>
                  <h3 className="mt-1 font-bold text-[#142B4A]">{app.job?.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {app.job?.area}, {app.job?.city} • Applied {formatDate(app.createdAt)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-base font-extrabold text-emerald-700">
                    Quote: {formatINR(app.proposedAmount)}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
