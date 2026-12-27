import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileQuestion,
  BookOpen,
  Building2,
  Newspaper,
  FolderOpen,
  BarChart3,
  MessageSquareWarning,
  ScrollText,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  Loader2,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { useApp } from '../contexts/AppContext';
import { fetchCurrentUserRoles, isAdminRole } from '../services/meenprepService';

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/questions', label: 'Question Bank', icon: FileQuestion },
  { to: '/admin/syllabus', label: 'Syllabus & Notes', icon: BookOpen },
  { to: '/admin/institutions', label: 'Institutions & Courses', icon: Building2 },
  { to: '/admin/news', label: 'News & Updates', icon: Newspaper },
  { to: '/admin/resources', label: 'Resources Library', icon: FolderOpen },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/reports', label: 'Feedback & Reports', icon: MessageSquareWarning },
  { to: '/admin/audit', label: 'Audit Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings & Auth Gate', icon: Settings },
];

function GateScreen({ children }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F5] px-4 py-12 text-center">
      <BrandLogo />
      <div className="mt-8 w-full max-w-md surface-card p-7">{children}</div>
    </div>
  );
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, isSupabaseConfigured, authLoading, signOut } = useApp();
  const [gate, setGate] = useState('checking'); // checking | demo | denied | ok
  const [adminRoles, setAdminRoles] = useState([]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setGate('demo');
      return;
    }
    if (authLoading) {
      setGate('checking');
      return;
    }
    let cancelled = false;
    (async () => {
      if (!user || user.isDemo) {
        if (!cancelled) setGate('denied');
        return;
      }
      const { roles, error } = await fetchCurrentUserRoles();
      if (cancelled) return;
      if (error) {
        setGate('denied');
        return;
      }
      setAdminRoles(roles);
      setGate(roles.some(isAdminRole) ? 'ok' : 'denied');
    })();
    return () => {
      cancelled = true;
    };
  }, [isSupabaseConfigured, authLoading, user]);

  if (gate === 'checking') {
    return (
      <GateScreen>
        <Loader2 className="mx-auto h-6 w-6 animate-spin text-[#0B5D3B]" />
        <p className="mt-3 text-sm font-semibold text-[#111815]">Verifying admin session…</p>
      </GateScreen>
    );
  }

  if (gate === 'denied') {
    return (
      <GateScreen>
        <ShieldAlert className="mx-auto h-8 w-8 text-amber-700" />
        <h1 className="mt-3 font-display text-lg font-extrabold text-[#111815]">Admin access restricted</h1>
        <p className="mt-2 text-sm text-[#506058]">
          This area requires an active <code>admin</code> or <code>super_admin</code> role in{' '}
          <code>public.user_roles</code> (Option A). Roles are granted by the owner in the Supabase SQL Editor —
          there is no self-service escalation.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <Link to="/admin/login" className="rounded-lg bg-[#111815] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#2a332f]">
            Sign in as Admin
          </Link>
          <Link to="/" className="rounded-lg border border-[#D7DDD9] px-4 py-2.5 text-sm font-semibold text-[#111815] hover:bg-[#F1F4F2]">
            Back to public site
          </Link>
        </div>
      </GateScreen>
    );
  }

  const live = gate === 'ok';

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F5]">
      {/* Unmistakable mode banner */}
      {live ? (
        <div className="border-b border-[#BFE3CF] bg-[#ECF7F1] px-4 py-2 text-xs text-[#0B5D3B]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              LIVE ADMIN SESSION — signed in as {user?.email} · roles: {adminRoles.join(', ')}
            </span>
            <button
              type="button"
              onClick={() => signOut()}
              className="inline-flex items-center gap-1 font-bold underline hover:text-[#094A2F]"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      ) : (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-semibold">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
              ADMIN DEMO PREVIEW — Supabase not configured. All data is labelled mock data; live admin auth (Option A) activates with .env.local + the approved schema.
            </span>
            <Link to="/admin/login" className="font-bold underline hover:text-amber-800">
              Admin Sign In
            </Link>
          </div>
        </div>
      )}

      <div className="flex flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-[#DCE2DE] bg-[#111815] text-white lg:flex lg:flex-col">
          <div className="flex h-16 items-center border-b border-white/10 px-5">
            <Link to="/">
              <BrandLogo light />
            </Link>
          </div>
          <div className="px-4 pt-4 pb-1 text-[10px] font-bold tracking-wider text-white/45 uppercase">
            Administration Console
          </div>
          <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2" aria-label="Admin navigation">
            {adminNav.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#0B5D3B] text-white'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-white/10 p-3">
            <Link
              to="/dashboard"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-white/75 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Student Portal
            </Link>
          </div>
        </aside>

        {open && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/50" onClick={() => setOpen(false)} />
            <aside className="relative z-10 flex w-72 flex-col bg-[#111815] text-white">
              <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
                <BrandLogo light />
                <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-white/10">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {adminNav.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-[#0B5D3B] text-white' : 'text-white/75'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" /> {label}
                  </NavLink>
                ))}
              </nav>
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#DCE2DE] bg-white px-4 lg:px-8">
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setOpen(true)} className="rounded-lg p-1.5 hover:bg-[#F1F4F2] lg:hidden">
                <Menu className="h-5 w-5" />
              </button>
              <span className="text-sm font-semibold text-[#111815]">MEENPrep Operations</span>
            </div>
            {live ? (
              <span className="rounded-md border border-[#BFE3CF] bg-[#ECF7F1] px-2.5 py-1 text-[11px] font-semibold text-[#0B5D3B]">
                Live · Admin
              </span>
            ) : (
              <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
                Preview / Non-Production
              </span>
            )}
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
