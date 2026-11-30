import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  ArrowDownUp,
  LayoutGrid,
  MapPin,
  Search,
  Sparkles,
  Star,
  Table2,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import StarRating from '../components/StarRating';
import SortableTable from '../components/SortableTable';
import { EmptyStateVisual, StoreCoverBanner } from '../components/BrandAsset';
import { storeApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [addressFilter, setAddressFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [viewMode, setViewMode] = useState('cards');
  const [submittingId, setSubmittingId] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        sortBy,
        sortOrder,
      };
      if (search.trim()) params.search = search.trim();
      if (nameFilter.trim()) params.name = nameFilter.trim();
      if (addressFilter.trim()) params.address = addressFilter.trim();

      const data = await storeApi.getStores(params);
      setStores(data.stores || []);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load stores'));
    } finally {
      setLoading(false);
    }
  }, [search, nameFilter, addressFilter, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStores();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchStores]);

  const handleRateStore = async (storeId, ratingValue) => {
    setSubmittingId(storeId);
    try {
      const res = await storeApi.submitRating(storeId, ratingValue);
      setStores((prev) =>
        prev.map((store) =>
          store.id === storeId
            ? {
                ...store,
                userRating: ratingValue,
                overallRating: res.overallRating,
                totalRatings: res.totalRatings,
              }
            : store
        )
      );
      toast.success(res.message || `Rated ${ratingValue} out of 5`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Could not save rating'));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleSort = (field, order) => {
    setSortBy(field);
    setSortOrder(order);
  };

  const clearFilters = () => {
    setSearch('');
    setNameFilter('');
    setAddressFilter('');
  };

  const hasFilters = Boolean(search || nameFilter || addressFilter);

  const tableColumns = [
    {
      key: 'name',
      label: 'Store Name',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-400">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'address',
      label: 'Address',
      render: (row) => (
        <span className="inline-flex items-start gap-1.5 text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{row.address}</span>
        </span>
      ),
    },
    {
      key: 'overallRating',
      label: 'Overall Rating',
      render: (row) => (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span>{row.overallRating ? Number(row.overallRating).toFixed(1) : 'New'}</span>
          <span className="font-normal text-amber-600/80">({row.totalRatings})</span>
        </div>
      ),
    },
    {
      key: 'userRating',
      label: 'Your Rating',
      render: (row) =>
        row.userRating ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            {row.userRating} ★
          </span>
        ) : (
          <span className="text-xs text-slate-400">Not rated</span>
        ),
    },
    {
      key: 'action',
      label: 'Submit / Modify Rating',
      sortable: false,
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating
            value={row.userRating || 0}
            interactive
            disabled={submittingId === row.id}
            onChange={(val) => handleRateStore(row.id, val)}
            size="sm"
          />
          <span className="text-[11px] font-medium text-slate-500">
            {row.userRating ? 'Modify' : 'Rate'}
          </span>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-violet-800 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Store Discovery Feed
              </span>
              <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
                Explore &amp; Rate Registered Stores
              </h1>
              <p className="max-w-xl text-sm text-indigo-100/85">
                Search storefronts by name or neighborhood, compare community ratings, and tap any
                star (1–5) to submit or update your rating.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start rounded-2xl bg-white/10 p-1 backdrop-blur-md lg:self-auto">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-white/85 hover:text-white'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" /> Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-white/85 hover:text-white'
                }`}
              >
                <Table2 className="h-3.5 w-3.5" /> Table
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-4">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Quick search by name or address..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div className="md:col-span-3">
              <input
                type="text"
                value={nameFilter}
                onChange={(e) => setNameFilter(e.target.value)}
                placeholder="Filter by Store Name..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div className="md:col-span-3">
              <input
                type="text"
                value={addressFilter}
                onChange={(e) => setAddressFilter(e.target.value)}
                placeholder="Filter by Address..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-500/15"
              />
            </div>

            <div className="flex items-center gap-2 md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort field"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none"
              >
                <option value="name">Sort: Name</option>
                <option value="address">Sort: Address</option>
                <option value="overallRating">Sort: Rating</option>
                <option value="userRating">Sort: Your Rating</option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
                title={`Order: ${sortOrder.toUpperCase()}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ArrowDownUp className="h-3.5 w-3.5 text-indigo-600" />
                <span>{sortOrder.toUpperCase()}</span>
              </button>
            </div>
          </div>

          {hasFilters && (
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
              <span className="text-slate-500">
                Showing <strong className="text-slate-800">{stores.length}</strong> matching store(s)
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-500"
              >
                <X className="h-3.5 w-3.5" /> Clear search
              </button>
            </div>
          )}
        </section>

        {viewMode === 'table' ? (
          <SortableTable
            columns={tableColumns}
            data={stores}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onSort={handleSort}
            loading={loading}
            emptyTitle="No stores match your search"
            emptyDescription="Try searching with a different store name or neighborhood."
          />
        ) : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 animate-pulse rounded-3xl border border-slate-200 bg-white" />
            ))}
          </div>
        ) : stores.length === 0 ? (
          <EmptyStateVisual
            title="No matching stores found"
            description="Try clearing your search or searching by another city or street name."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {stores.map((store) => (
              <article
                key={store.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <StoreCoverBanner
                  storeId={store.id}
                  storeName={store.name}
                  bannerImage={store.bannerImage}
                />

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-display text-lg font-bold leading-snug text-slate-900">
                        {store.name}
                      </h2>
                      <div className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 ring-1 ring-amber-400/30">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span>
                          {store.overallRating ? Number(store.overallRating).toFixed(1) : 'New'}
                        </span>
                      </div>
                    </div>

                    <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-500">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{store.address}</span>
                    </p>
                  </div>

                  <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-500">
                        Overall ({store.totalRatings}{' '}
                        {store.totalRatings === 1 ? 'review' : 'reviews'})
                      </span>
                      {store.userRating ? (
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 font-semibold text-indigo-700">
                          Your Rating: {store.userRating}/5
                        </span>
                      ) : (
                        <span className="text-slate-400">Not rated yet</span>
                      )}
                    </div>

                    <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3.5 py-2.5">
                      <span className="text-xs font-semibold text-slate-700">
                        {store.userRating ? 'Modify Rating' : 'Submit Rating'}
                      </span>
                      <StarRating
                        value={store.userRating || 0}
                        interactive
                        disabled={submittingId === store.id}
                        onChange={(val) => handleRateStore(store.id, val)}
                      />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
