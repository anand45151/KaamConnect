import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, MapPin, Calendar, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { Job } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';

export function MyJobsPage() {
  const [filter, setFilter] = useState<string>('ALL');

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['customer-jobs'],
    queryFn: async () => {
      const res = await api.get<{ jobs: Job[] }>('/jobs/my');
      return res.data.jobs;
    },
  });

  const filtered = (jobs ?? []).filter((j) => (filter === 'ALL' ? true : j.status === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#142B4A]">My Posted Jobs</h1>
          <p className="text-sm text-slate-600">Track applications, confirmed workers, and job progress.</p>
        </div>
        <Link to="/customer/create-job" className="kc-btn-primary">
          <PlusCircle className="h-4 w-4" /> Post a New Job
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {['ALL', 'OPEN', 'APPLICATIONS_RECEIVED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'DRAFT'].map(
          (st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === st
                  ? 'bg-[#142B4A] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          )
        )}
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No jobs found"
          description="You haven't posted any jobs matching this filter yet."
          action={
            <Link to="/customer/create-job" className="kc-btn-primary">
              Post Your First Job
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4">
          {filtered.map((job) => (
            <Link
              key={job.id}
              to={`/customer/jobs/${job.id}`}
              className="kc-card p-5 hover:border-[#2878E5] transition block"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#2878E5]">{job.category.name}</span>
                    <StatusBadge status={job.status} />
                    <StatusBadge status={job.urgency} />
                  </div>
                  <h2 className="mt-1.5 text-lg font-bold text-[#142B4A]">{job.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {job.area}, {job.city} ({job.pincode})
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {formatDate(job.preferredDate)} • {job.preferredTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {job.applications?.length ?? 0} applications
                    </span>
                  </div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <p className="text-base font-extrabold text-emerald-700">
                    {formatINR(job.budgetMin)} – {formatINR(job.budgetMax)}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">View Details →</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
