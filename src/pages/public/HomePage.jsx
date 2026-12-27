import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MonitorCheck,
  BookOpen,
  Building2,
  CheckSquare,
  ShieldCheck,
  Calendar,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { NUC_TOTALS, UTME_2027_TIMELINE, OFFICIAL_PORTALS } from '../../constants/appConfig';
import { SUBJECTS } from '../../data/subjects';
import { VERIFIED_NEWS } from '../../data/newsAndGuides';
import { VerificationBadge } from '../../components/ui/Badges';

const corePillars = [
  {
    icon: MonitorCheck,
    title: 'Realistic CBT Simulator',
    desc: 'Timed exam console with question grid, flagging for review, keyboard shortcuts, auto-submit, and subject breakdown.',
    to: '/dashboard/cbt',
  },
  {
    icon: BookOpen,
    title: 'Syllabus & Topic Notes',
    desc: 'All 25 UTME subjects mapped cleanly with original MEENPrep key points, formulas, and common examination mistakes.',
    to: '/dashboard/subjects',
  },
  {
    icon: CheckSquare,
    title: 'Admission Requirements Checker',
    desc: 'Compare your UTME subjects, O’Level credits, and sittings against verified starter course requirements.',
    to: '/dashboard/checker',
  },
  {
    icon: Building2,
    title: 'University & Polytechnic Directory',
    desc: 'Explore verified official institution portals, compare courses, and view honest source verification badges.',
    to: '/dashboard/institutions',
  },
];

export default function HomePage() {
  const featuredNews = VERIFIED_NEWS.slice(0, 3);

  return (
    <div className="bg-[#F7F8F6]">
      {/* Hero */}
      <section className="border-b border-[#E2E7E3] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8 lg:py-20">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold tracking-wider text-[#0B5D3B] uppercase">
              MEEN Technologies · 2027/2028 UTME Cycle
            </p>
            <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-[#111815] sm:text-5xl lg:leading-[1.12]">
              Prepare for JAMB UTME with clarity, verified facts, and zero guesswork.
            </h1>
            <p className="mt-5 max-w-2xl text-base text-[#506058] sm:text-lg">
              MEENPrep brings together structured syllabus notes, original practice questions, a realistic CBT simulator, and transparent Nigerian admission intelligence — built strictly around official JAMB, NUC, NBTE, and institutional sources.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0B5D3B] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#094A2F]"
              >
                Start Preparing Free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/cbt"
                className="inline-flex items-center gap-2 rounded-lg border border-[#CFD7D2] bg-white px-5 py-3 text-sm font-semibold text-[#111815] transition hover:bg-[#F7F8F6]"
              >
                Try CBT Simulator
              </Link>
              <Link
                to="/dashboard/checker"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-[#0B5D3B] transition hover:bg-[#ECF7F1]"
              >
                Check Requirements
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#506058]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#0B5D3B]" /> Never asks for your JAMB password or NIN
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#0B5D3B]" /> Sources checked 26 Dec 2026
              </span>
            </div>
          </div>

          {/* Real 2027 UTME Verified Timeline Card */}
          <div className="lg:col-span-5">
            <div className="rounded-xl border border-[#DCE3DE] bg-[#FBFDFB] p-6">
              <div className="flex items-center justify-between gap-2 border-b border-[#E2E7E3] pb-4">
                <div>
                  <h2 className="font-display text-base font-bold text-[#111815]">2027 UTME Key Dates</h2>
                  <p className="text-xs text-[#506058]">Verified against Dec 2026 advisories</p>
                </div>
                <VerificationBadge status="officially_verified" />
              </div>
              <ul className="mt-4 divide-y divide-[#EEF2EF]">
                {UTME_2027_TIMELINE.map((item) => (
                  <li key={item.label} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-[#506058]">{item.label}</span>
                    <span className="text-right font-mono-num text-xs font-semibold text-[#111815]">{item.date}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 rounded-lg border border-[#F2D59B] bg-[#FEF6E7] p-3 text-xs text-[#7C4C06]">
                <div className="flex items-start gap-1.5">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    Exam end date conflicts across secondary sources (25 vs 26 Mar 2027). Confirm on{' '}
                    <a href="https://www.jamb.gov.ng/" target="_blank" rel="noreferrer" className="font-semibold underline">
                      jamb.gov.ng
                    </a>.
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real Grounded Figures */}
      <section className="border-b border-[#E2E7E3] bg-[#F7F8F6]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="font-mono-num text-3xl font-bold text-[#0B5D3B]">{NUC_TOTALS.total}</p>
            <p className="mt-1 text-xs font-semibold text-[#111815]">Approved Nigerian Universities</p>
            <p className="text-[11px] text-[#506058]">{NUC_TOTALS.federal} Fed · {NUC_TOTALS.state} State · {NUC_TOTALS.private} Private (NUC)</p>
          </div>
          <div>
            <p className="font-mono-num text-3xl font-bold text-[#0B5D3B]">{SUBJECTS.length}</p>
            <p className="mt-1 text-xs font-semibold text-[#111815]">UTME Subjects Indexed</p>
            <p className="text-[11px] text-[#506058]">Use of English compulsory + 24 electives</p>
          </div>
          <div>
            <p className="font-mono-num text-3xl font-bold text-[#0B5D3B]">180</p>
            <p className="mt-1 text-xs font-semibold text-[#111815]">Standard UTME Questions</p>
            <p className="text-[11px] text-[#506058]">60 English + 3×40 Electives · 120 mins</p>
          </div>
          <div>
            <p className="font-mono-num text-3xl font-bold text-[#0B5D3B]">₦7,200</p>
            <p className="mt-1 text-xs font-semibold text-[#111815]">2027 UTME e-PIN (No Mock)</p>
            <p className="text-[11px] text-[#506058]">₦8,700 with optional mock (reported)</p>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-extrabold text-[#111815] sm:text-3xl">
            Everything a Nigerian candidate needs — cleanly organised.
          </h2>
          <p className="mt-2 text-sm text-[#506058] sm:text-base">
            From choosing the right subject combination to practising under timed CBT conditions and understanding CAPS.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {corePillars.map(({ icon: Icon, title, desc, to }) => (
            <Link
              key={title}
              to={to}
              className="group rounded-xl border border-[#E2E7E3] bg-white p-5 transition hover:border-[#0B5D3B]/40 hover:shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#ECF7F1] text-[#0B5D3B]">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-display text-base font-bold text-[#111815] group-hover:text-[#0B5D3B]">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-[#506058]">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Verified Announcements */}
      <section className="border-y border-[#E2E7E3] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#111815]">Verified Admission Updates</h2>
              <p className="mt-1 text-sm text-[#506058]">Curated manually with exact sources and check dates — never fabricated headlines.</p>
            </div>
            <Link to="/news" className="text-sm font-semibold text-[#0B5D3B] hover:underline">
              View all updates →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {featuredNews.map((item) => (
              <article key={item.id} className="flex flex-col rounded-xl border border-[#E2E7E3] bg-[#FBFDFB] p-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[#506058] uppercase">{item.category}</span>
                  <VerificationBadge status={item.verificationStatus} />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-[#111815]">{item.title}</h3>
                <p className="mt-2 flex-1 text-sm text-[#506058]">{item.summary}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#E8ECE9] pt-3 text-xs text-[#506058]">
                  <span>{item.publishedDate}</span>
                  <a
                    href={item.officialUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0B5D3B] hover:underline"
                  >
                    Source <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Official Portals Strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-[#DCE3DE] bg-[#0B5D3B] p-7 text-white sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-extrabold sm:text-3xl">
                Built on transparency & candidate safety.
              </h2>
              <p className="mt-3 max-w-xl text-sm text-white/85 sm:text-base">
                MEENPrep clearly distinguishes <strong>Original MEENPrep Practice Questions</strong> from official past questions, flags conflicting dates openly, and links you straight to official Nigerian portals for real results and CAPS offers.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/dashboard"
                  className="rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-[#0B5D3B] hover:bg-[#ECF7F1]"
                >
                  Open Student Workspace
                </Link>
                <Link
                  to="/about"
                  className="rounded-lg border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Our Research Standards
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:col-span-5">
              {OFFICIAL_PORTALS.slice(0, 6).map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg bg-white/10 px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-white/20"
                >
                  <span className="truncate">{p.label}</span>
                  <ExternalLink className="ml-2 h-3.5 w-3.5 shrink-0 text-white/70" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
