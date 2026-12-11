import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Star, ShieldCheck } from 'lucide-react';
import { api } from '../../lib/api';
import { ServiceCategory, WorkerProfile } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { EmptyState } from '../../components/EmptyState';
import { formatINR } from '../../lib/format';

export function FindWorkersPage() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [categoryId, setCategoryId] = useState('');

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const { data: workers, isLoading } = useQuery({
    queryKey: ['find-workers', q, city, pincode, categoryId],
    queryFn: async () => {
      const res = await api.get<{ workers: WorkerProfile[] }>('/customer/workers', {
        params: {
          q: q || undefined,
          city: city || undefined,
          pincode: pincode || undefined,
          categoryId: categoryId || undefined,
        },
      });
      return res.data.workers;
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Find Local Workers</h1>
        <p className="text-sm text-slate-600">
          Search verified household professionals by skill, city, or PIN code.
        </p>
      </div>

      <div className="kc-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or skill..." className="kc-input pl-9" />
        </div>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="kc-input">
          <option value="">All Categories</option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (e.g., Mumbai)" className="kc-input" />
        <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="PIN Code (e.g., 400053)" className="kc-input" />
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : !workers?.length ? (
        <EmptyState
          title="No matching workers found"
          description="Try broadening your city or PIN code filter, or post a job so workers can apply."
          action={<Link to="/customer/create-job" className="kc-btn-primary">Post a Job</Link>}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {workers.map((w) => (
            <div key={w.id} className="kc-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#142B4A] text-white font-bold">
                      {w.user?.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-bold text-[#142B4A]">{w.user?.name}</h3>
                        {w.verificationStatus === 'VERIFIED' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <ShieldCheck className="h-3 w-3" /> VERIFIED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500">
                        {w.experienceYears} yrs exp • {w.totalJobsCompleted} jobs done
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 font-bold text-sm text-[#142B4A]">
                      <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
                      {w.averageRating.toFixed(1)}
                    </div>
                    <p className="text-xs font-bold text-emerald-700">{formatINR(w.hourlyRate)}/hr</p>
                  </div>
                </div>

                <p className="mt-3 text-sm text-slate-600 line-clamp-2">{w.bio || 'Skilled local household professional.'}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {w.skills?.map((s) => (
                    <span key={s.id} className="rounded-lg bg-[#EEF3F9] px-2.5 py-1 text-xs font-semibold text-[#142B4A]">
                      {s.category.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#2878E5]" />
                  {w.serviceAreas?.map((a) => `${a.area} (${a.pincode})`).join(', ') || 'Flexible'}
                </span>
                <Link to="/customer/create-job" className="text-xs font-bold text-[#2878E5] hover:underline">
                  Post Job →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
