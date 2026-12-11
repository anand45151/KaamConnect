import { Star } from 'lucide-react';

export function RatingStars({
  rating,
  size = 'sm',
  interactive = false,
  onChange,
}: {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (value: number) => void;
}) {
  const sizeCls = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-5 w-5' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange?.(star)}
            className={interactive ? 'cursor-pointer transition hover:scale-110' : 'cursor-default'}
          >
            <Star
              className={`${sizeCls} ${
                filled ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
