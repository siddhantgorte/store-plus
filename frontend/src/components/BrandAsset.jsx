import { useState } from 'react';
import { ShoppingBag, Sparkles, Star, Search } from 'lucide-react';

export function BrandLogo({ size = 'md', showWordmark = true, darkText = true }) {
  const [imgError, setImgError] = useState(false);

  const dims = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {!imgError ? (
        <img
          src="/images/logo.png"
          alt="StorePlus logo"
          onError={() => setImgError(true)}
          className={`${dims} rounded-xl object-cover shadow-sm ring-1 ring-indigo-500/15`}
        />
      ) : (
        <div
          className={`${dims} brand-gradient relative flex items-center justify-center rounded-xl text-white shadow-md shadow-indigo-500/25`}
        >
          <ShoppingBag className="h-4 w-4" />
          <Star className="absolute -right-1 -top-1 h-3.5 w-3.5 fill-amber-400 text-amber-400 drop-shadow" />
        </div>
      )}
      {showWordmark && (
        <span
          className={`font-display text-lg font-extrabold tracking-tight ${
            darkText ? 'text-slate-900' : 'text-white'
          }`}
        >
          Store<span className="text-indigo-500">Plus</span>
        </span>
      )}
    </div>
  );
}

export function StoreCoverBanner({ storeId = 1, storeName = '', bannerImage = '' }) {
  const [failedSrc, setFailedSrc] = useState('');
  const numericId = Number(storeId);
  const seededFallback =
    numericId >= 1 && numericId <= 3 ? `/images/store-cover-${numericId}.png` : '';
  const src = bannerImage || seededFallback;

  const gradients = [
    'from-indigo-500/90 via-violet-500/80 to-fuchsia-500/80',
    'from-slate-900 via-indigo-900 to-violet-800',
    'from-amber-400/90 via-orange-400/85 to-rose-500/85',
  ];
  const gradientIndex = ((numericId || 1) - 1) % gradients.length;
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <div className="relative h-36 w-full overflow-hidden bg-slate-100">
      {showImage ? (
        <img
          key={src}
          src={src}
          alt={storeName || 'Store cover'}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div
          className={`flex h-full w-full items-center justify-between bg-gradient-to-br ${gradients[gradientIndex]} px-5 text-white`}
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm">
              <Sparkles className="h-3 w-3" /> Verified Storefront
            </span>
            <p className="font-display line-clamp-1 max-w-[210px] text-sm font-bold text-white/95">
              {storeName}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
            <ShoppingBag className="h-6 w-6 text-white" />
          </div>
        </div>
      )}
    </div>
  );
}

export function EmptyStateVisual({ title = 'Nothing found', description = '' }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center">
      {!imgError ? (
        <img
          src="/images/empty-state.png"
          alt={title}
          onError={() => setImgError(true)}
          className="mb-4 h-28 w-28 rounded-2xl object-contain"
        />
      ) : (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Search className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-base font-bold text-slate-900">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
    </div>
  );
}
