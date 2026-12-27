import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { ModeBanner } from '../components/ui/Badges';
import { useApp } from '../contexts/AppContext';

const navItems = [
  { to: '/jamb-prep', label: 'JAMB Prep' },
  { to: '/admissions', label: 'Admissions' },
  { to: '/resources', label: 'Resources' },
  { to: '/news', label: 'News' },
  { to: '/faqs', label: 'FAQs' },
];

export default function PublicLayout() {
  const { user, isSupabaseConfigured } = useApp();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8F6]">
      <ModeBanner isSupabaseConfigured={isSupabaseConfigured} />

      <header className="sticky top-0 z-40 border-b border-[#E2E7E3] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0" onClick={() => setOpen(false)}>
            <BrandLogo />
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-[#0B5D3B]' : 'text-[#506058] hover:text-[#111815]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[#506058] hover:bg-[#F1F4F2] hover:text-[#111815]"
              title="Admin Dashboard Preview"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin
            </Link>
            {user ? (
              <Link
                to="/dashboard"
                className="rounded-lg bg-[#0B5D3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#094A2F]"
              >
                Student Portal
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-[#111815] transition hover:bg-[#F1F4F2]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#0B5D3B] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#094A2F]"
                >
                  Start Free
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg p-2 text-[#111815] hover:bg-[#F1F4F2] md:hidden"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open && (
          <div className="border-t border-[#E2E7E3] bg-white px-4 py-4 md:hidden">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#111815] hover:bg-[#F1F4F2]"
                >
                  {item.label}
                </Link>
              ))}
              <Link to="/about" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#506058]">
                About MEENPrep
              </Link>
              <Link to="/contact" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#506058]">
                Contact
              </Link>
              <Link to="/admin" onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-[#506058]">
                Admin Preview
              </Link>
              <div className="mt-2 flex gap-2 border-t border-[#E2E7E3] pt-3">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-[#D7DDD9] px-3 py-2 text-center text-sm font-semibold text-[#111815]"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-[#0B5D3B] px-3 py-2 text-center text-sm font-semibold text-white"
                >
                  Start Free
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-[#E2E7E3] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <BrandLogo />
              <p className="mt-4 max-w-md text-sm text-[#506058]">
                A trustworthy Nigerian JAMB UTME preparation and tertiary admission intelligence platform by MEEN Technologies.
                Always verify official admission decisions on <a href="https://www.jamb.gov.ng/" target="_blank" rel="noreferrer" className="font-medium text-[#0B5D3B] underline">jamb.gov.ng</a> and <a href="https://efacility.jamb.gov.ng/" target="_blank" rel="noreferrer" className="font-medium text-[#0B5D3B] underline">efacility.jamb.gov.ng</a>.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#111815] uppercase">Platform</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#506058]">
                <li><Link to="/features" className="hover:text-[#0B5D3B]">Features</Link></li>
                <li><Link to="/how-it-works" className="hover:text-[#0B5D3B]">How It Works</Link></li>
                <li><Link to="/dashboard/cbt" className="hover:text-[#0B5D3B]">CBT Simulator</Link></li>
                <li><Link to="/dashboard/institutions" className="hover:text-[#0B5D3B]">Institutions & Checker</Link></li>
                <li><Link to="/about" className="hover:text-[#0B5D3B]">About MEEN Technologies</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold tracking-wider text-[#111815] uppercase">Official Links</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#506058]">
                <li><a href="https://ibass.jamb.gov.ng/" target="_blank" rel="noreferrer" className="hover:text-[#0B5D3B]">JAMB IBASS Syllabus</a></li>
                <li><a href="https://centres.jamb.gov.ng/public.php" target="_blank" rel="noreferrer" className="hover:text-[#0B5D3B]">Accredited CBT Centres</a></li>
                <li><a href="https://www.nuc.edu.ng/" target="_blank" rel="noreferrer" className="hover:text-[#0B5D3B]">NUC Universities</a></li>
                <li><a href="https://education.gov.ng/" target="_blank" rel="noreferrer" className="hover:text-[#0B5D3B]">Federal Ministry of Education</a></li>
                <li><Link to="/contact" className="hover:text-[#0B5D3B]">Contact & Reports</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E2E7E3] pt-6 text-xs text-[#506058] sm:flex-row">
            <p>© {new Date().getFullYear()} MEEN Technologies · MEENPrep. Not affiliated with or endorsed by JAMB.</p>
            <p>Never share your JAMB password, NIN, or OTP on third-party sites.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
