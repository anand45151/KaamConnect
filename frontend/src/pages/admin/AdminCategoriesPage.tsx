import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { ServiceCategory } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { useToast } from '../../context/ToastContext';
import { formatINR } from '../../lib/format';

export function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [baseRateMin, setBaseRateMin] = useState('250');
  const [baseRateMax, setBaseRateMax] = useState('1500');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const res = await api.get<{ categories: ServiceCategory[] }>('/admin/categories');
      return res.data.categories;
    },
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', {
        name,
        description,
        baseRateMin: Number(baseRateMin),
        baseRateMax: Number(baseRateMax),
      });
      setName('');
      setDescription('');
      showToast('Category added!');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const toggleActive = async (cat: ServiceCategory) => {
    await api.patch(`/admin/categories/${cat.id}`, { isActive: !cat.isActive });
    queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    showToast(`${cat.name} ${cat.isActive ? 'disabled' : 'enabled'}`, 'info');
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#142B4A]">Service Categories</h1>
        <p className="text-sm text-slate-600">Create and manage household service categories.</p>
      </div>

      <form onSubmit={handleAdd} className="kc-card p-5 grid gap-3 sm:grid-cols-4">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Category Name" className="kc-input" />
        <input required value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="kc-input" />
        <div className="grid grid-cols-2 gap-2">
          <input type="number" value={baseRateMin} onChange={(e) => setBaseRateMin(e.target.value)} placeholder="Min ₹" className="kc-input" />
          <input type="number" value={baseRateMax} onChange={(e) => setBaseRateMax(e.target.value)} placeholder="Max ₹" className="kc-input" />
        </div>
        <button type="submit" className="kc-btn-primary">
          <Plus className="h-4 w-4" /> Add Category
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(categories ?? []).map((cat) => (
          <div key={cat.id} className="kc-card p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#142B4A]">{cat.name}</h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    cat.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {cat.isActive ? 'ACTIVE' : 'DISABLED'}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{cat.description}</p>
              <p className="mt-2 text-xs font-bold text-emerald-700">
                {formatINR(cat.baseRateMin)} – {formatINR(cat.baseRateMax)}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500">{cat._count?.jobs ?? 0} jobs</span>
              <button onClick={() => toggleActive(cat)} className="font-semibold text-[#2878E5] hover:underline">
                {cat.isActive ? 'Disable' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
