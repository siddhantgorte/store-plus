import { useState } from 'react';
import { Star } from 'lucide-react';

export default function StarRating({
  value = 0,
  interactive = false,
  onChange,
  size = 'md',
  disabled = false,
}) {
  const [hovered, setHovered] = useState(0);
  const displayValue = interactive && hovered > 0 ? hovered : Number(value) || 0;

  const iconSize =
    size === 'sm' ? 'h-4 w-4' : size === 'lg' ? 'h-6 w-6' : 'h-5 w-5';

  return (
    <div
      className="inline-flex items-center gap-1"
      onMouseLeave={() => interactive && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = displayValue >= star;
        const halfFilled = !filled && displayValue >= star - 0.5;

        if (!interactive) {
          return (
            <Star
              key={star}
              className={`${iconSize} ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : halfFilled
                  ? 'fill-amber-300/70 text-amber-400'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          );
        }

        return (
          <button
            key={star}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHovered(star)}
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5`}
            className="rounded-md p-0.5 transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              className={`${iconSize} transition-colors ${
                filled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300 hover:text-amber-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
