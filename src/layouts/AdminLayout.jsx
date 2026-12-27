import React, { useState } from 'react';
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
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';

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

export default function AdminLayout() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F6F5]">
      {/* Unmistakable owner-gate security banner */}
      <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-950">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-semibold">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" />
            ADMIN PREVIEW MODE — Demonstration UI only. Production admin authentication is intentionally paused awaiting owner approval (see SECURITY_NOTES.md).
          </span>
          <Link to="/admin/settings" className="font-bold underline hover:text-amber-800">
            Review Auth Options
          </Link>
        </div>
      </div>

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
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              Preview / Non-Production
            </span>
          </header>
          <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
