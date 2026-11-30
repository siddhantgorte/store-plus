import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, CheckCircle2, Circle, Sparkles, UserPlus } from 'lucide-react';
import { BrandLogo } from '../components/BrandAsset';
import FormField from '../components/FormField';
import { useAuth } from '../context/useAuth';
import { extractErrorMessage } from '../api/client';
import {
  getHomePathForRole,
  getPasswordChecks,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

export default function SignupPage() {
  const { signup, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [visualError, setVisualError] = useState(false);

  if (isAuthenticated && user) {
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const passwordChecks = getPasswordChecks(form.password);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: validateName(form.name, 'Full Name'),
      email: validateEmail(form.email),
      address: validateAddress(form.address),
      password: validatePassword(form.password),
    };

    const activeErrors = Object.fromEntries(
      Object.entries(nextErrors).filter(([, value]) => Boolean(value))
    );

    if (Object.keys(activeErrors).length > 0) {
      setErrors(activeErrors);
      return;
    }

    setSubmitting(true);
    try {
      const data = await signup({
        name: form.name.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        password: form.password,
      });
      toast.success('Account created! Welcome to StorePlus.');
      navigate(getHomePathForRole(data.user.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Signup failed'));
    } finally {
      setSubmitting(false);
    }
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
              alt="Join StorePlus"
              onError={() => setVisualError(true)}
              className="h-[400px] w-full object-cover"
            />
          </div>
        ) : (
          <div className="my-8 space-y-5 rounded-3xl border border-white/15 bg-white/10 p-7 backdrop-blur-md">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-indigo-100">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Join the Community
            </span>
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Your honest ratings shape tomorrow&apos;s top storefronts.
            </h2>
            <p className="text-sm leading-relaxed text-indigo-100/80">
              Sign up in seconds to browse registered stores, search by neighborhood, and rate
              your experiences from 1 to 5 stars.
            </p>
          </div>
        )}

        <p className="text-xs text-indigo-200/70">StorePlus • Normal User Registration</p>
      </div>

      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:col-span-7 lg:px-20">
        <div className="mx-auto w-full max-w-md space-y-6">
          <div className="lg:hidden">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>

          <div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Sign up as a Normal User to explore and rate registered stores.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField
              label="Full Name"
              name="name"
              required
              maxLength={60}
              showCount
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
              helperText="Minimum 20 characters, maximum 60 characters"
              placeholder="e.g. Alexander Benjamin Carter"
            />

            <FormField
              label="Email Address"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              placeholder="alex.carter@example.com"
            />

            <FormField
              label="Address"
              name="address"
              required
              multiline
              rows={2}
              maxLength={400}
              showCount
              value={form.address}
              onChange={handleChange('address')}
              error={errors.address}
              placeholder="Street, suite, city, and state (max 400 characters)"
            />

            <FormField
              label="Password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              placeholder="8-16 characters"
            />

            <div className="rounded-xl bg-slate-50 p-3 text-xs space-y-1.5">
              {[
                { ok: passwordChecks.length, label: '8 to 16 characters' },
                { ok: passwordChecks.uppercase, label: 'At least 1 uppercase letter' },
                { ok: passwordChecks.special, label: 'At least 1 special character' },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-2 ${
                    item.ok ? 'font-medium text-emerald-600' : 'text-slate-500'
                  }`}
                >
                  {item.ok ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="brand-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" />
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
