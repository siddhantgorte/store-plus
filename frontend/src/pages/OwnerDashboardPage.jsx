import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Award, MapPin, MessageSquare, Star, Store } from 'lucide-react';
import Navbar from '../components/Navbar';
import SortableTable from '../components/SortableTable';
import StarRating from '../components/StarRating';
import { EmptyStateVisual } from '../components/BrandAsset';
import { ownerApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';

export default function OwnerDashboardPage() {
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalRatings: 0,
    storeCount: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [stores, setStores] = useState([]);
  const [raters, setRaters] = useState([]);
  const [selectedStoreId, setSelectedStoreId] = useState('');
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const params = { sortBy, sortOrder };
    if (selectedStoreId) params.storeId = selectedStoreId;

    ownerApi
      .getDashboard(params)
      .then((data) => {
        if (!active) return;
        setSummary(data.summary);
        setStores(data.stores || []);
        setRaters(data.raters || []);
      })
      .catch((err) => {
        if (active) toast.error(extractErrorMessage(err, 'Failed to load store analytics'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedStoreId, sortBy, sortOrder]);

  const columns = [
    {
      key: 'name',
      label: 'Customer Name',
      render: (row) => <span className="font-semibold text-slate-900">{row.name}</span>,
    },
    { key: 'email', label: 'Email' },
    {
      key: 'address',
      label: 'Address',
      render: (row) => (
        <span className="inline-flex items-start gap-1 text-slate-600">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
          <span>{row.address}</span>
        </span>
      ),
    },
    ...(stores.length > 1
      ? [
          {
            key: 'storeName',
            label: 'Store',
            render: (row) => <span className="text-xs font-semibold text-indigo-700">{row.storeName}</span>,
          },
        ]
      : []),
    {
      key: 'rating',
      label: 'Submitted Rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={row.rating} size="sm" />
          <span className="text-xs font-bold text-slate-800">{row.rating}/5</span>
        </div>
      ),
    },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      render: (row) => (
        <span className="text-xs text-slate-500">
          {new Date(row.updatedAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const primaryStore = stores[0];

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        <section className="flex flex-col justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-indigo-800 p-6 text-white shadow-lg sm:flex-row sm:items-center sm:p-8">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Store className="h-3.5 w-3.5 text-amber-300" /> Store Owner Analytics
            </span>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {stores.length === 1 && primaryStore ? primaryStore.name : 'Your Store Performance'}
            </h1>
            {stores.length === 1 && primaryStore && (
              <p className="flex items-center gap-1.5 text-sm text-indigo-100/85">
                <MapPin className="h-4 w-4 text-indigo-300" />
                <span>{primaryStore.address}</span>
              </p>
            )}
          </div>

          {stores.length > 1 && (
            <select
              value={selectedStoreId}
              onChange={(e) => setSelectedStoreId(e.target.value)}
              className="rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-md focus:outline-none"
            >
              <option value="" className="text-slate-900">
                All My Stores ({stores.length})
              </option>
              {stores.map((st) => (
                <option key={st.id} value={st.id} className="text-slate-900">
                  {st.name}
                </option>
              ))}
            </select>
          )}
        </section>

        <section className="grid gap-5 lg:grid-cols-12">
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            <div className="flex items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Average Store Rating
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-display text-4xl font-extrabold text-slate-900">
                    {Number(summary.averageRating || 0).toFixed(2)}
                  </span>
                  <span className="text-sm font-semibold text-slate-400">/ 5.0</span>
                </div>
                <div className="mt-2">
                  <StarRating value={summary.averageRating} size="sm" />
                </div>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
                <Award className="h-7 w-7" />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Total User Ratings
                </p>
                <p className="font-display mt-2 text-3xl font-extrabold text-slate-900">
                  {summary.totalRatings}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Across {summary.storeCount} registered {summary.storeCount === 1 ? 'store' : 'stores'}
                </p>
              </div>
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                <MessageSquare className="h-7 w-7" />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs lg:col-span-7">
            <h2 className="font-display text-base font-bold text-slate-900">
              Rating Breakdown
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Distribution of customer ratings from 5 stars down to 1 star
            </p>

            <div className="mt-5 space-y-3">
              {[5, 4, 3, 2, 1].map((starValue) => {
                const count = summary.distribution?.[starValue] || 0;
                const percent =
                  summary.totalRatings > 0
                    ? Math.round((count / summary.totalRatings) * 100)
                    : 0;
                return (
                  <div key={starValue} className="flex items-center gap-3 text-xs">
                    <span className="inline-flex w-10 items-center gap-1 font-semibold text-slate-700">
                      {starValue} <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    </span>
                    <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-medium text-slate-500">
                      {count} ({percent}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              Users Who Rated Your Store
            </h2>
            <p className="text-xs text-slate-500">
              Click any column header to sort reviewers ascending or descending.
            </p>
          </div>

          {!loading && raters.length === 0 ? (
            <EmptyStateVisual
              title="No ratings submitted yet"
              description="Once customers rate your store, their names, addresses, and scores will appear here."
            />
          ) : (
            <SortableTable
              columns={columns}
              data={raters}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSort={(field, order) => {
                setSortBy(field);
                setSortOrder(order);
              }}
              loading={loading}
            />
          )}
        </section>
      </main>
    </div>
  );
}
