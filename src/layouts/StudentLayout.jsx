import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileQuestion,
  MonitorCheck,
  Award,
  Building2,
  CheckSquare,
  Compass,
  Newspaper,
  Library,
  CalendarDays,
  Bookmark,
  User,
  LogOut,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { ModeBanner } from '../components/ui/Badges';
import { useApp } from '../contexts/AppContext';

const studentNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/subjects', label: 'Subjects & Syllabus', icon: BookOpen },
  { to: '/dashboard/practice', label: 'Question Practice', icon: FileQuestion },
  { to: '/dashboard/cbt', label: 'CBT Simulator', icon: MonitorCheck },
  { to: '/dashboard/results', label: 'Results & Scores', icon: Award },
  { to: '/dashboard/institutions', label: 'Institutions', icon: Building2 },
  { to: '/dashboard/courses', label: 'Course Finder', icon: Compass },
  { to: '/dashboard/checker', label: 'Admission Checker', icon: CheckSquare },
  { to: '/dashboard/guides', label: 'JAMB & CAPS Guides', icon: Library },
  { to: '/dashboard/news', label: 'Verified News', icon: Newspaper },
  { to: '/dashboard/resources', label: 'Learning Library', icon: BookOpen },
  { to: '/dashboard/planner', label: 'Study Planner', icon: CalendarDays },
  { to: '/dashboard/bookmarks', label: 'Bookmarks', icon: Bookmark },
  { to: '/dashboard/profile', label: 'Profile & Settings', icon: User },
];

export default function StudentLayout() {
  const { user, signOut, isSupabaseConfigured } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F6]">
      <ModeBanner isSupabaseConfigured={isSupabaseConfigured} />

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#E2E7E3] bg-white lg:flex lg:flex-col">
          <div className="flex h-16 items-center border-b border-[#E2E7E3] px-5">
            <Link to="/">
              <BrandLogo />
            </Link>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Student navigation">
            <div className="space-y-0.5">
              {studentNav.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#ECF7F1] text-[#0B5D3B]'
                        : 'text-[#506058] hover:bg-[#F1F4F2] hover:text-[#111815]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          </nav>
          <div className="border-t border-[#E2E7E3] p-3 space-y-1">
            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#506058] hover:bg-[#F1F4F2]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Dashboard Preview
            </Link>
            {user && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" /> Sign out
              </button>
            )}
          </div>
        </aside>

        {/* Mobile Drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <aside className="relative z-10 flex w-72 flex-col bg-white shadow-xl">
              <div className="flex h-16 items-center justify-between border-b border-[#E2E7E3] px-4">
                <BrandLogo />
                <button type="button" onClick={() => setSidebarOpen(false)} className="rounded-lg p-1.5 hover:bg-[#F1F4F2]">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <nav className="flex-1 overflow-y-auto px-3 py-4">
                {studentNav.map(({ to, label, icon: Icon, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium ${
                        isActive ? 'bg-[#ECF7F1] text-[#0B5D3B]' : 'text-[#506058]'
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

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E2E7E3] bg-white/95 px-4 backdrop-blur-sm lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-lg p-2 text-[#111815] hover:bg-[#F1F4F2] lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link to="/" className="text-xs font-medium text-[#506058] hover:text-[#0B5D3B] lg:hidden">
                MEENPrep
              </Link>
              <span className="hidden text-xs font-medium text-[#506058] sm:inline">
                2027/2028 UTME & Admission Workspace
              </span>
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link
                  to="/dashboard/profile"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#E2E7E3] bg-[#F7F8F6] px-3 py-1.5 text-xs font-semibold text-[#111815]"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0B5D3B] text-[11px] font-bold text-white">
                    {(user.fullName || 'S').charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[120px] truncate">{user.fullName || user.email}</span>
                </Link>
              ) : (
                <Link
                  to="/login"
                  className="rounded-lg bg-[#0B5D3B] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#094A2F]"
                >
                  Sign in / Save Progress
                </Link>
              )}
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
