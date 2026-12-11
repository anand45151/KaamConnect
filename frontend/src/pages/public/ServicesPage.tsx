import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ArrowRight } from 'lucide-react';
import { api } from '../../lib/api';
import { ServiceCategory } from '../../types';
import { CategoryIcon } from '../../components/CategoryIcon';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { formatINR } from '../../lib/format';
import { useAuth } from '../../context/AuthContext';

export function ServicesPage() {
  const [searchParams] = useSearchParams();
  const [q, setQ] = useState(searchParams.get('q') || '');
  const { user } = useAuth();

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/categories');
      return res.data.categories;
    },
  });

  const filtered = (categories ?? []).filter(
    (c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) ||
      c.description.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-[#142B4A]">Household Services</h1>
          <p className="mt-1 text-slate-600">
            Browse verified service categories available across Indian cities.
          </p>
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter services..."
            className="kc-input pl-10"
          />
        </div>
      </div>

      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((cat) => (
            <div key={cat.id} className="kc-card p-6 flex flex-col justify-between">
              <div>
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EEF3F9] text-[#2878E5]">
                  <CategoryIcon name={cat.iconName} className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-lg font-bold text-[#142B4A]">{cat.name}</h2>
                <p className="mt-1.5 text-sm text-slate-600">{cat.description}</p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-sm font-bold text-emerald-700">
                  {formatINR(cat.baseRateMin)} – {formatINR(cat.baseRateMax)}
                </span>
                <Link
                  to={
                    user?.role === 'CUSTOMER'
                      ? `/customer/create-job?category=${cat.id}`
                      : user?.role === 'WORKER'
                        ? `/worker/jobs?category=${cat.id}`
                        : '/register?role=CUSTOMER'
                  }
                  className="text-sm font-semibold text-[#2878E5] inline-flex items-center gap-1 hover:underline"
                >
                  {user?.role === 'WORKER' ? 'Browse Jobs' : 'Book Service'}{' '}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
