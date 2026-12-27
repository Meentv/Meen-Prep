import React from 'react';
import { Link } from 'react-router-dom';
import {
  MonitorCheck,
  FileQuestion,
  BookOpen,
  CheckSquare,
  CalendarDays,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { SUBJECTS_MAP } from '../../data/subjects';
import { VERIFIED_NEWS } from '../../data/newsAndGuides';
import { VerificationBadge } from '../../components/ui/Badges';

export default function StudentDashboard() {
  const { user, selectedSubjects, practiceHistory, cbtAttempts, bookmarks, studyTasks } = useApp();
  const pendingTasks = studyTasks.filter((t) => !t.done);
  const practiceCorrect = practiceHistory.filter((h) => h.isCorrect).length;
  const practiceAccuracy = practiceHistory.length
    ? Math.round((practiceCorrect / practiceHistory.length) * 100)
    : null;
  const lastCbt = cbtAttempts[0] || null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111815] sm:text-3xl">
            Welcome{user?.fullName ? `, ${user.fullName.split(' ')[0]}` : ' to MEENPrep'}
          </h1>
          <p className="mt-1 text-sm text-[#506058]">
            Your stats reflect only real activity recorded in this workspace — zero fabricated numbers.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/cbt" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D3B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#094A2F]">
            <MonitorCheck className="h-4 w-4" /> Start CBT
          </Link>
          <Link to="/dashboard/practice" className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD7D2] bg-white px-4 py-2 text-sm font-semibold text-[#111815] hover:bg-[#F7F8F6]">
            <FileQuestion className="h-4 w-4" /> Practice
          </Link>
        </div>
      </div>

      {/* Real Activity Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#506058]">Practice Questions Answered</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{practiceHistory.length}</p>
          <p className="mt-1 text-[11px] text-[#506058]">
            {practiceAccuracy !== null ? `${practiceAccuracy}% accuracy so far` : 'Start practising to track accuracy'}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#506058]">CBT Attempts Completed</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{cbtAttempts.length}</p>
          <p className="mt-1 text-[11px] text-[#506058]">
            {lastCbt ? `Latest estimate: ${lastCbt.estimatedScore400} / 400` : 'No CBT completed yet'}
          </p>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#506058]">Pending Study Tasks</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{pendingTasks.length}</p>
          <Link to="/dashboard/planner" className="mt-1 inline-block text-[11px] font-semibold text-[#0B5D3B] hover:underline">
            Open planner →
          </Link>
        </div>
        <div className="surface-card p-4">
          <p className="text-xs font-medium text-[#506058]">Saved Bookmarks</p>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{bookmarks.length}</p>
          <Link to="/dashboard/bookmarks" className="mt-1 inline-block text-[11px] font-semibold text-[#0B5D3B] hover:underline">
            View saved items →
          </Link>
        </div>
      </div>

      {/* Selected UTME Subjects */}
      <div className="surface-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#111815]">Your 4 UTME Subjects</h2>
            <p className="text-xs text-[#506058]">Use of English is compulsory. Change electives anytime.</p>
          </div>
          <Link to="/dashboard/subjects" className="text-xs font-semibold text-[#0B5D3B] hover:underline">
            Edit subjects / Browse syllabus →
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {selectedSubjects.map((id) => {
            const sub = SUBJECTS_MAP[id];
            if (!sub) return null;
            return (
              <Link
                key={id}
                to={`/dashboard/practice?subject=${id}`}
                className="rounded-lg border border-[#E2E7E3] bg-[#FBFDFB] p-3.5 transition hover:border-[#0B5D3B]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-num text-[11px] font-bold text-[#0B5D3B]">{sub.code}</span>
                  {sub.isCompulsory && <span className="text-[10px] font-semibold text-[#506058]">Compulsory</span>}
                </div>
                <p className="mt-1 text-sm font-bold text-[#111815]">{sub.name}</p>
                <p className="mt-1 text-[11px] text-[#506058]">{sub.topics?.length || 0} starter topic notes</p>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Study Tasks & Quick Shortcuts */}
        <div className="space-y-4 lg:col-span-7">
          <div className="surface-card p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#111815] inline-flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#0B5D3B]" /> Upcoming Study Tasks
              </h2>
              <Link to="/dashboard/planner" className="text-xs font-semibold text-[#0B5D3B] hover:underline">Manage</Link>
            </div>
            {pendingTasks.length === 0 ? (
              <p className="mt-3 text-sm text-[#506058]">All tasks complete! Add your next study goal in the planner.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[#EEF2EF]">
                {pendingTasks.slice(0, 4).map((t) => (
                  <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-[#111815]">{t.title}</span>
                    <span className="shrink-0 font-mono-num text-xs text-[#506058]">{t.day} · {t.minutes}m</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Link to="/dashboard/checker" className="surface-card flex items-center justify-between p-4 hover:border-[#0B5D3B]/40">
              <span className="flex items-center gap-2.5 text-sm font-semibold text-[#111815]">
                <CheckSquare className="h-4 w-4 text-[#0B5D3B]" /> Requirements Checker
              </span>
              <ArrowRight className="h-4 w-4 text-[#506058]" />
            </Link>
            <Link to="/dashboard/guides" className="surface-card flex items-center justify-between p-4 hover:border-[#0B5D3B]/40">
              <span className="flex items-center gap-2.5 text-sm font-semibold text-[#111815]">
                <BookOpen className="h-4 w-4 text-[#0B5D3B]" /> CAPS & Safety Guides
              </span>
              <ArrowRight className="h-4 w-4 text-[#506058]" />
            </Link>
          </div>
        </div>

        {/* Verified News */}
        <div className="surface-card p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-[#111815]">Latest Verified Updates</h2>
            <Link to="/dashboard/news" className="text-xs font-semibold text-[#0B5D3B] hover:underline">All</Link>
          </div>
          <div className="mt-3 space-y-3">
            {VERIFIED_NEWS.slice(0, 3).map((n) => (
              <div key={n.id} className="rounded-lg border border-[#EEF2EF] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#506058]">{n.publishedDate}</span>
                  <VerificationBadge status={n.verificationStatus} />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#111815]">{n.title}</p>
                <a href={n.officialUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B5D3B] hover:underline">
                  Verify source <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
