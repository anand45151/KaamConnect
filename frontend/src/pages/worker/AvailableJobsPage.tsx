import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, MapPin, Calendar, Clock } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { Job, ServiceCategory } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { formatDate, formatINR } from '../../lib/format';
import { useToast } from '../../context/ToastContext';

export function AvailableJobsPage() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || '');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [urgency, setUrgency] = useState('');
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['available-jobs', q, categoryId, city, pincode, urgency],
    queryFn: async () => {
      const res = await api.get<{ jobs: Job[] }>('/jobs/available', {
        params: {
          q: q || undefined,
          categoryId: categoryId || undefined,
          city: city || undefined,
          pincode: pincode || undefined,
          urgency: urgency || undefined,
        },
      });
      return res.data.jobs;
    },
  });

  const handleQuickAccept = async (jobId: string) => {
    try {
      await api.post(`/jobs/${jobId}/accept`);
      showToast('Job accepted! Booking confirmed.');
      queryClient.invalidateQueries({ queryKey: ['available-jobs'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Available Household Jobs</h1>
        <p className="text-sm text-slate-600">
          Discover open jobs by category, city, or PIN code. Exact addresses are shared after confirmation.
        </p>
      </div>

      <div className="kc-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keyword..." className="kc-input pl-9" />
        </div>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="kc-input">
          <option value="">All Categories</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (Mumbai)" className="kc-input" />
        <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="PIN (400053)" className="kc-input" />
        <select value={urgency} onChange={(e) => setUrgency(e.target.value)} className="kc-input">
          <option value="">Any Urgency</option>
          <option value="NORMAL">Normal</option>
          <option value="URGENT">Urgent</option>
          <option value="EMERGENCY">Emergency</option>
        </select>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : !jobs?.length ? (
        <EmptyState
          title="No open jobs match your filters"
          description="Try clearing some location or category filters to see more jobs."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <div key={job.id} className="kc-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2878E5]">{job.category.name}</span>
                  <div className="flex items-center gap-1.5">
                    {(job.locationScore ?? 0) >= 75 && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        NEAR YOU
                      </span>
                    )}
                    <StatusBadge status={job.urgency} />
                  </div>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#142B4A]">{job.title}</h2>
                <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">{job.description}</p>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#2878E5]" />
                    {job.area}, {job.city} ({job.pincode})
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#2878E5]" />
                    {formatDate(job.preferredDate)} • <Clock className="h-3.5 w-3.5" /> {job.preferredTime}
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <p className="text-base font-extrabold text-emerald-700">
                    {formatINR(job.budgetMin)} – {formatINR(job.budgetMax)}
                  </p>
                  <p className="text-[11px] text-slate-400">Posted {formatDate(job.createdAt)}</p>
                </div>
                <div className="flex gap-2">
                  <Link to={`/worker/jobs/${job.id}`} className="kc-btn-outline py-1.5 px-3 text-xs">
                    View Details
                  </Link>
                  {job.hasApplied ? (
                    <span className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      Applied
                    </span>
                  ) : (
                    <button
                      onClick={() => handleQuickAccept(job.id)}
                      className="kc-btn-primary py-1.5 px-3 text-xs"
                    >
                      Accept Job
                    </button>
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
