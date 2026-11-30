import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles, Star, Store, TrendingUp } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/useAuth';
import { getHomePathForRole } from '../utils/validation';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <div className="min-h-screen bg-[#FAFAFB]">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="space-y-7 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 bg-indigo-50/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
              <span>Social-First Store Discovery &amp; Verified Ratings</span>
            </div>

            <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Discover stores you&apos;ll love.{' '}
              <span className="brand-gradient-text">Rate every drop.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              StorePlus connects modern shoppers, independent brands, and platform admins in one
              sleek community-powered storefront directory with real-time 5-star ratings.
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              {isAuthenticated ? (
                <Link
                  to={getHomePathForRole(user?.role)}
                  className="brand-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
                >
                  <span>Open My Dashboard</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/signup"
                    className="brand-gradient inline-flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
                  >
                    <span>Get Started Free</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-xs transition hover:border-indigo-200 hover:bg-indigo-50/40"
                  >
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200/80">
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">1–5 ★</p>
                <p className="text-xs text-slate-500">Live Rating Updates</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-slate-900">3 Roles</p>
                <p className="text-xs text-slate-500">Shopper, Owner, Admin</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold text-emerald-600">Verified</p>
                <p className="text-xs text-slate-500">Community Reviews</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xl shadow-indigo-500/10">
              {!heroImgError ? (
                <img
                  src="/images/hero-showcase.png"
                  alt="StorePlus social commerce preview"
                  onError={() => setHeroImgError(true)}
                  className="h-[380px] w-full rounded-2xl object-cover"
                />
              ) : (
                <div className="relative flex h-[380px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 p-6 text-white">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                      <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Trending Storefronts
                    </span>
                    <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-semibold text-amber-300">
                      4.8 ★ Avg Platform Score
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        name: 'Lumina Lifestyle Concept Store',
                        city: 'SoHo, New York',
                        score: '4.9',
                        tag: 'Top Rated',
                      },
                      {
                        name: 'Kinetix Urban Sneaker Flagship',
                        city: 'Melrose Ave, Los Angeles',
                        score: '4.7',
                        tag: 'Trending',
                      },
                      {
                        name: 'Velvet Bean Artisan Coffee Co',
                        city: 'South Congress, Austin',
                        score: '5.0',
                        tag: 'Community Pick',
                      },
                    ].map((card) => (
                      <div
                        key={card.name}
                        className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-semibold text-white">{card.name}</p>
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          </div>
                          <p className="text-xs text-indigo-200">{card.city}</p>
                        </div>
                        <div className="flex items-center gap-1.5 rounded-xl bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-300">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          <span>{card.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-indigo-200/80">
                    Drop your own <code className="text-white">hero-showcase.png</code> into{' '}
                    <code className="text-white">frontend/public/images/</code> anytime.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <section className="mt-20 grid gap-6 md:grid-cols-3">
          {[
            {
              icon: Star,
              title: 'Instant Store Discovery',
              desc: 'Search stores by name or location, compare overall community ratings, and submit or update your 1–5 rating anytime.',
              accent: 'bg-amber-50 text-amber-600',
            },
            {
              icon: Store,
              title: 'Store Owner Insights',
              desc: 'Track your live average rating, star distribution, and inspect who reviewed your storefront in sortable tables.',
              accent: 'bg-indigo-50 text-indigo-600',
            },
            {
              icon: ShieldCheck,
              title: 'Unified Admin Console',
              desc: 'Manage stores, users, and role permissions with multi-field filtering and ascending/descending column sorting.',
              accent: 'bg-emerald-50 text-emerald-600',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl ${item.accent}`}>
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
