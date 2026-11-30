import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Lock, Sparkles, Star } from 'lucide-react';
import { BrandLogo } from '../components/BrandAsset';
import FormField from '../components/FormField';
import { useAuth } from '../context/useAuth';
import { extractErrorMessage } from '../api/client';
import { getHomePathForRole, validateEmail } from '../utils/validation';

const DEMO_ACCOUNTS = [
  { label: 'System Admin', email: 'admin@storeplus.app', password: 'Admin@1234' },
  { label: 'Normal User', email: 'alex.user@storeplus.app', password: 'User@12345' },
  { label: 'Store Owner', email: 'owner.lumina@storeplus.app', password: 'Owner@1234' },
];

export default function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [visualError, setVisualError] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) nextErrors.email = emailErr;
    if (!password) nextErrors.password = 'Password is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
      navigate(getHomePathForRole(data.user.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Invalid email or password'));
    } finally {
      setSubmitting(false);
    }
  };

  const applyDemo = (demo) => {
    setEmail(demo.email);
    setPassword(demo.password);
    setErrors({});
  };

  return (
    <div className="grid min-h-screen bg-white lg:grid-cols-12">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-violet-900 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
        <Link to="/">
          <BrandLogo darkText={false} size="lg" />
        </Link>

        {!visualError ? (
          <div className="relative my-8 overflow-hidden rounded-3xl border border-white/15 bg-white/5 shadow-2xl">
            <img
              src="/images/auth-visual.png"
              alt="StorePlus community"
              onError={() => setVisualError(true)}
              className="h-[400px] w-full object-cover"
            />
          </div>
        ) : (
          <div className="my-8 space-y-5 rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> One Login, Every Role
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Rate favorite storefronts &amp; track live community trust.
            </h2>
            <p className="text-sm leading-relaxed text-indigo-100/80">
              Whether you&apos;re discovering new brands, managing your store&apos;s reputation, or
              curating the marketplace — your workspace awaits.
            </p>
            <div className="flex items-center gap-2 pt-2 text-amber-300">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star key={n} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
              <span className="ml-1 text-xs font-semibold text-white">4.9 avg community rating</span>
            </div>
          </div>
        )}

        <p className="text-xs text-indigo-200/70">StorePlus • Social Storefront Ratings</p>
      </div>

      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-7 lg:px-20">
        <div className="mx-auto w-full max-w-md space-y-7">
          <div className="lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign in with your StorePlus account. You&apos;ll be routed automatically to your
              dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Email Address"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setErrors((prev) => ({ ...prev, email: '' }));
              }}
              error={errors.email}
              placeholder="you@example.com"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((prev) => ({ ...prev, password: '' }));
              }}
              error={errors.password}
              placeholder="Enter your password"
            />

            <button
              type="submit"
              disabled={submitting}
              className="brand-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Quick-Fill Seeded Demo Accounts
            </p>
            <div className="flex flex-wrap gap-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.label}
                  type="button"
                  onClick={() => applyDemo(demo)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {demo.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-slate-600">
            New to StorePlus?{' '}
            <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Create a Normal User account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
