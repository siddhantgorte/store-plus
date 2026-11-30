import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, LogOut, ShieldCheck, Store, User } from 'lucide-react';
import { BrandLogo } from './BrandAsset';
import UpdatePasswordModal from './UpdatePasswordModal';
import { useAuth } from '../context/useAuth';
import { formatRoleLabel, getHomePathForRole } from '../utils/validation';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [passwordOpen, setPasswordOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleBadge = (role) => {
    if (role === 'ADMIN') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-indigo-500/20">
          <ShieldCheck className="h-3.5 w-3.5" /> {formatRoleLabel(role)}
        </span>
      );
    }
    if (role === 'STORE_OWNER') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700 ring-1 ring-amber-500/20">
          <Store className="h-3.5 w-3.5" /> {formatRoleLabel(role)}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-500/20">
        <User className="h-3.5 w-3.5" /> {formatRoleLabel(role)}
      </span>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to={isAuthenticated ? getHomePathForRole(user?.role) : '/'}>
            <BrandLogo />
          </Link>

          {isAuthenticated ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden items-center gap-2.5 md:flex">
                {roleBadge(user.role)}
                <div className="text-right leading-tight">
                  <p className="max-w-[180px] truncate text-xs font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="max-w-[180px] truncate text-[11px] text-slate-500">{user.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPasswordOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/50 hover:text-indigo-700"
              >
                <KeyRound className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Password</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Log in
              </Link>
              <Link
                to="/signup"
                className="brand-gradient rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:opacity-95"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>
      </header>

      {isAuthenticated && (
        <UpdatePasswordModal open={passwordOpen} onClose={() => setPasswordOpen(false)} />
      )}
    </>
  );
}
