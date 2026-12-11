import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff } from 'lucide-react';
import { api } from '../../lib/api';
import { Review } from '../../types';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { RatingStars } from '../../components/RatingStars';
import { useToast } from '../../context/ToastContext';

export function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => {
      const res = await api.get<{ reviews: Review[] }>('/admin/reviews');
      return res.data.reviews;
    },
  });

  const toggleVisibility = async (r: Review) => {
    await api.patch(`/admin/reviews/${r.id}/visibility`, { isHidden: !r.isHidden });
    showToast(r.isHidden ? 'Review restored' : 'Review hidden', 'info');
    queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-[#142B4A]">Reviews Moderation</h1>
      <div className="space-y-3">
        {(reviews ?? []).map((r) => (
          <div key={r.id} className="kc-card p-5 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <RatingStars rating={r.rating} />
                <span className="text-sm font-bold text-[#142B4A]">
                  {r.customer?.user.name} → {r.worker?.user.name}
                </span>
                {r.isHidden && (
                  <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                    HIDDEN
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-slate-600">{r.comment}</p>
            </div>
            <button onClick={() => toggleVisibility(r)} className="kc-btn-outline py-1.5 px-3 text-xs shrink-0">
              {r.isHidden ? <><Eye className="h-3.5 w-3.5" /> Show</> : <><EyeOff className="h-3.5 w-3.5" /> Hide</>}
            </button>
          </div>
        ))}
        {!reviews?.length && <p className="text-sm text-slate-500">No reviews yet.</p>}
      </div>
    </div>
  );
}
