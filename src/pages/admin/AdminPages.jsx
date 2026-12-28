import React, { useEffect, useState } from 'react';
import { ShieldAlert, Plus, CheckCircle2, Loader2 } from 'lucide-react';
import { QUESTIONS } from '../../data/questions';
import { SUBJECTS } from '../../data/subjects';
import { INSTITUTIONS } from '../../data/institutions';
import { VERIFIED_NEWS, LEARNING_RESOURCES } from '../../data/newsAndGuides';
import { ADMIN_DEMO_USERS, ADMIN_DEMO_REPORTS, ADMIN_DEMO_AUDIT } from '../../data/adminMockData';
import { VerificationBadge, QuestionOriginBadge } from '../../components/ui/Badges';
import { useApp } from '../../contexts/AppContext';
import { fetchAdminUsers, fetchAdminFeedback, fetchAdminAuditLogs } from '../../services/meenprepService';

export function AdminOverviewPage() {
  const { feedbackItems, practiceHistory, cbtAttempts } = useApp();
  const cards = [
    ['UTME Subjects Indexed', SUBJECTS.length, 'Complete 25-subject catalogue'],
    ['Original Practice Qs', QUESTIONS.length, 'Starter bank (no pirated PQs)'],
    ['Starter Institutions', INSTITUTIONS.length, 'NUC national total: 355'],
    ['Published News Items', VERIFIED_NEWS.length, 'Manually verified sources'],
    ['Local Practice Attempts', practiceHistory.length, 'Demo session only'],
    ['Local CBT Attempts', cbtAttempts.length, 'Demo session only'],
    ['Open Reports (Incl. Local)', ADMIN_DEMO_REPORTS.filter((r) => r.status !== 'resolved').length + feedbackItems.length, 'Demo queue'],
    ['Admin Auth Gate', 'OPTION A (FILES)', 'Live on schema execution + role grant'],
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Administration Overview (Preview)</h1>
        <p className="mt-1 text-sm text-[#506058]">
          All metrics reflect actual starter catalog counts or local browser preview state — <strong>never invented live student numbers</strong>.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(([label, val, note]) => (
          <div key={label} className="surface-card p-4">
            <p className="text-xs font-medium text-[#506058]">{label}</p>
            <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{val}</p>
            <p className="mt-1 text-[11px] text-[#506058]">{note}</p>
          </div>
        ))}
      </div>
      <div className="surface-card p-5">
        <h2 className="font-display text-base font-bold text-[#111815]">Recent Audit & Gate Activity (Demo)</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E3] text-[#506058]">
                <th className="py-2 pr-3">Actor</th>
                <th className="py-2 pr-3">Action</th>
                <th className="py-2 pr-3">Entity</th>
                <th className="py-2 pr-3">Outcome</th>
                <th className="py-2">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EF]">
              {ADMIN_DEMO_AUDIT.map((row) => (
                <tr key={row.id}>
                  <td className="py-2 pr-3 font-medium">{row.actor}</td>
                  <td className="py-2 pr-3 font-mono-num">{row.action}</td>
                  <td className="py-2 pr-3">{row.entity}</td>
                  <td className="py-2 pr-3">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                      row.outcome === 'success'
                        ? 'bg-[#ECF7F1] text-[#0B5D3B]'
                        : 'bg-[#FEF6E7] text-[#8F5A0A]'
                    }`}>
                      {row.outcome}
                    </span>
                  </td>
                  <td className="py-2 text-[#506058]">{row.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { user, isSupabaseConfigured } = useApp();
  const liveMode = Boolean(isSupabaseConfigured && user && !user.isDemo);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!liveMode) return;
    let cancelled = false;
    fetchAdminUsers().then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) setError(err);
      else setRows(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [liveMode]);

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">
        User Directory {liveMode ? '(Live)' : '(Demo Preview)'}
      </h1>
      <p className="text-sm text-[#506058]">
        {liveMode
          ? 'Real profiles under RLS (profiles_select_own_or_admin). Emails live in Supabase Auth and are never exposed to the client.'
          : 'Connect Supabase to manage real student profiles under RLS + audit logging. Passwords & secrets are never exposed.'}
      </p>

      {liveMode && rows === null && !error && (
        <div className="surface-card flex items-center justify-center gap-2 p-8 text-sm text-[#506058]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading profiles…
        </div>
      )}

      {liveMode && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          Could not load profiles: {error} — check that the schema is applied.
        </div>
      )}

      {liveMode && rows !== null && rows.length === 0 && (
        <div className="surface-card p-8 text-center text-sm text-[#506058]">No student profiles yet.</div>
      )}

      <div className="surface-card overflow-x-auto p-5">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E7E3] text-[#506058]">
              <th className="py-2 pr-3">Name</th>
              {liveMode ? (
                <>
                  <th className="py-2 pr-3">Roles</th>
                  <th className="py-2 pr-3">Target Year</th>
                </>
              ) : (
                <>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Subjects</th>
                </>
              )}
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EF]">
            {liveMode
              ? (rows ?? []).map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-semibold">
                      <details>
                        <summary className="cursor-pointer">{u.full_name || u.display_name || 'Unnamed'}</summary>
                        <dl className="mt-2 space-y-1 text-xs font-normal text-[#506058]">
                          <div>State of origin: {u.state_of_origin || 'Not provided'}</div>
                          <div>Daily study goal: {u.daily_goal_minutes ?? '—'} minutes</div>
                          <div>Onboarding: {u.onboarding_completed ? 'Completed' : 'Pending'}</div>
                          <div>Joined: {u.created_at?.slice(0, 10) || '—'}</div>
                        </dl>
                      </details>
                    </td>
                    <td className="py-2.5 pr-3">
                      {(u.user_roles ?? []).length > 0
                        ? u.user_roles.map((r) => (
                            <span key={r.role} className="mr-1 rounded bg-[#ECF7F1] px-1.5 py-0.5 text-[10px] font-bold text-[#0B5D3B] uppercase">{r.role}</span>
                          ))
                        : <span className="text-[#506058]">student</span>}
                    </td>
                    <td className="py-2.5 pr-3 font-mono-num">{u.target_exam_year ?? '—'}</td>
                    <td className="py-2.5">
                      <span className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        u.is_suspended ? 'bg-red-50 text-red-700' : 'bg-[#F1F4F2] text-[#506058]'
                      }`}>
                        {u.is_suspended ? 'Suspended' : 'Active'}
                      </span>
                    </td>
                  </tr>
                ))
              : ADMIN_DEMO_USERS.map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 pr-3 font-semibold">{u.name}</td>
                    <td className="py-2.5 pr-3 text-[#506058]">{u.email}</td>
                    <td className="py-2.5 pr-3 font-mono-num">{u.subjects}</td>
                    <td className="py-2.5"><span className="rounded bg-[#F1F4F2] px-2 py-0.5 text-[10px] font-semibold uppercase">{u.status}</span></td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const WORKFLOW_STAGES = ['Draft', 'Under Review', 'Verified', 'Published', 'Archived'];

export function AdminQuestionsPage() {
  const { notify } = useApp();
  const [statusMap, setStatusMap] = useState({});
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111815]">Question Bank Workflow</h1>
          <p className="text-sm text-[#506058]">Draft → Under Review → Verified → Published → Archived (preview state).</p>
        </div>
        <button type="button" onClick={() => notify('Connect Supabase to persist new questions & protected answer keys.', 'info')} className="inline-flex items-center gap-1 rounded-lg bg-[#0B5D3B] px-3.5 py-2 text-xs font-semibold text-white">
          <Plus className="h-4 w-4" /> New Question
        </button>
      </div>
      <div className="surface-card overflow-x-auto p-4">
        <table className="w-full min-w-[680px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E7E3] text-[#506058]">
              <th className="py-2 pr-3">Question</th>
              <th className="py-2 pr-3">Subject</th>
              <th className="py-2 pr-3">Origin</th>
              <th className="py-2">Workflow Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EF]">
            {QUESTIONS.slice(0, 12).map((q) => (
              <tr key={q.id}>
                <td className="py-2.5 pr-3 max-w-sm truncate font-medium text-[#111815]">{q.questionText}</td>
                <td className="py-2.5 pr-3">{q.subjectId}</td>
                <td className="py-2.5 pr-3"><QuestionOriginBadge origin={q.origin} /></td>
                <td className="py-2.5">
                  <select
                    value={statusMap[q.id] || 'Published'}
                    onChange={(e) => {
                      setStatusMap((p) => ({ ...p, [q.id]: e.target.value }));
                      notify(`Preview status updated to ${e.target.value}.`);
                    }}
                    className="rounded border border-[#D7DDD9] px-2 py-1 text-xs"
                  >
                    {WORKFLOW_STAGES.map((st) => <option key={st}>{st}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSyllabusPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Syllabus & Notes Manager</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SUBJECTS.map((s) => (
          <div key={s.id} className="surface-card p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs font-bold text-[#0B5D3B]">{s.code}</span>
              <span className="text-[11px] text-[#506058]">{s.topics?.length || 0} starter topic(s)</span>
            </div>
            <p className="mt-1 text-sm font-bold text-[#111815]">{s.name}</p>
            <p className="mt-1 text-[11px] text-[#506058] capitalize">{s.category}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminInstitutionsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Institutions & Courses Manager</h1>
      <div className="surface-card overflow-x-auto p-4">
        <table className="w-full min-w-[640px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E7E3] text-[#506058]">
              <th className="py-2 pr-3">Name</th>
              <th className="py-2 pr-3">Type</th>
              <th className="py-2 pr-3">State</th>
              <th className="py-2 pr-3">Courses</th>
              <th className="py-2">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EF]">
            {INSTITUTIONS.map((i) => (
              <tr key={i.id}>
                <td className="py-2.5 pr-3 font-semibold">{i.name}</td>
                <td className="py-2.5 pr-3">{i.type}</td>
                <td className="py-2.5 pr-3">{i.state}</td>
                <td className="py-2.5 pr-3 font-mono-num">{i.courses.length}</td>
                <td className="py-2.5"><VerificationBadge status={i.verificationStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminNewsPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">News & Announcements Manager</h1>
      <div className="space-y-3">
        {VERIFIED_NEWS.map((n) => (
          <div key={n.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-bold text-[#111815]">{n.title}</p>
              <p className="text-xs text-[#506058]">{n.sourceOrg} · Checked {n.lastVerified}</p>
            </div>
            <VerificationBadge status={n.verificationStatus} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminResourcesPage() {
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Resources Library (Private Bucket: <code>meenprep-resources</code>)</h1>
      <p className="text-sm text-[#506058]">Only content staff can upload PDFs/sheets once Supabase Storage is activated. Students receive short-lived signed download URLs.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {LEARNING_RESOURCES.map((r) => (
          <div key={r.id} className="surface-card p-4">
            <p className="text-xs font-bold text-[#0B5D3B]">{r.type}</p>
            <p className="mt-1 text-sm font-bold text-[#111815]">{r.title}</p>
            <p className="mt-1 text-xs text-[#506058]">{r.origin}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const { practiceHistory, cbtAttempts } = useApp();
  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Analytics & Reporting</h1>
      <div className="surface-card p-6 text-sm text-[#506058]">
        No fake trend charts are displayed before live Supabase data exists. Current local session records: <strong className="text-[#111815]">{practiceHistory.length}</strong> practice answers and <strong className="text-[#111815]">{cbtAttempts.length}</strong> CBT attempts.
      </div>
    </div>
  );
}

export function AdminReportsPage() {
  const { feedbackItems, user, isSupabaseConfigured } = useApp();
  const liveMode = Boolean(isSupabaseConfigured && user && !user.isDemo);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!liveMode) return;
    let cancelled = false;
    fetchAdminFeedback().then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) setError(err);
      else setRows(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [liveMode]);

  const combined = liveMode
    ? (rows ?? []).map((f) => ({
        id: f.id,
        type: f.category,
        entity: 'Student Submission',
        reason: f.message,
        status: f.status,
        date: f.created_at?.slice(0, 10),
      }))
    : [
        ...feedbackItems.map((f) => ({ id: f.id, type: f.category, entity: 'Student Submission', reason: f.message, status: 'open', date: f.createdAt?.slice(0, 10) })),
        ...ADMIN_DEMO_REPORTS,
      ];

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Feedback & Content Accuracy Reports</h1>
      {liveMode && rows === null && !error && (
        <div className="surface-card flex items-center justify-center gap-2 p-8 text-sm text-[#506058]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading reports…
        </div>
      )}
      {liveMode && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          Could not load reports: {error} — check that the schema is applied.
        </div>
      )}
      {liveMode && rows !== null && rows.length === 0 && (
        <div className="surface-card p-8 text-center text-sm text-[#506058]">No student feedback submitted yet.</div>
      )}
      <div className="space-y-2">
        {combined.map((r) => (
          <div key={r.id} className="surface-card flex flex-wrap items-start justify-between gap-2 p-4">
            <div>
              <span className="text-xs font-bold text-[#0B5D3B] uppercase">{r.type} · {r.entity}</span>
              <p className="mt-1 text-sm text-[#111815]">{r.reason}</p>
            </div>
            <span className="rounded bg-[#F1F4F2] px-2 py-0.5 text-[10px] font-bold uppercase text-[#506058]">{r.status} · {r.date}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminAuditPage() {
  const { user, isSupabaseConfigured } = useApp();
  const liveMode = Boolean(isSupabaseConfigured && user && !user.isDemo);
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!liveMode) return;
    let cancelled = false;
    fetchAdminAuditLogs(100).then(({ data, error: err }) => {
      if (cancelled) return;
      if (err) setError(err);
      else setRows(data ?? []);
    });
    return () => {
      cancelled = true;
    };
  }, [liveMode]);

  const displayRows = liveMode
    ? (rows ?? []).map((row) => ({
        id: row.id,
        actor: row.actor_id ? row.actor_id.slice(0, 8) : 'system',
        action: row.action,
        entity: `${row.entity_type}${row.entity_id ? ` · ${row.entity_id.slice(0, 8)}` : ''}`,
        outcome: row.outcome,
        timestamp: row.created_at?.slice(0, 16).replace('T', ' '),
      }))
    : ADMIN_DEMO_AUDIT;

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-extrabold text-[#111815]">Audit Logs {liveMode ? '(Live)' : '(Preview)'}</h1>
      {liveMode && rows === null && !error && (
        <div className="surface-card flex items-center justify-center gap-2 p-8 text-sm text-[#506058]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading audit logs…
        </div>
      )}
      {liveMode && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          Could not load audit logs: {error} — check that the schema is applied.
        </div>
      )}
      {liveMode && rows !== null && rows.length === 0 && (
        <div className="surface-card p-8 text-center text-sm text-[#506058]">
          No audit entries yet — sensitive admin actions are logged here once the schema is live.
        </div>
      )}
      <div className="surface-card overflow-x-auto p-4">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E2E7E3] text-[#506058]">
              <th className="py-2 pr-3">Actor</th>
              <th className="py-2 pr-3">Action</th>
              <th className="py-2 pr-3">Entity</th>
              <th className="py-2 pr-3">Outcome</th>
              <th className="py-2">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF2EF]">
            {displayRows.map((row) => (
              <tr key={row.id}>
                <td className="py-2.5 pr-3 font-medium">{row.actor}</td>
                <td className="py-2.5 pr-3 font-mono-num">{row.action}</td>
                <td className="py-2.5 pr-3">{row.entity}</td>
                <td className="py-2.5 pr-3">
                  <span className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                    row.outcome === 'success'
                      ? 'bg-[#ECF7F1] text-[#0B5D3B]'
                      : 'bg-[#FEF6E7] text-[#8F5A0A]'
                  }`}>
                    {row.outcome}
                  </span>
                </td>
                <td className="py-2.5 text-[#506058]">{row.timestamp}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const options = [
    {
      id: 'A',
      title: 'Option A (Recommended): Supabase Auth + Protected user_roles + Mandatory TOTP MFA',
      pros: 'Very high security, zero extra cost (₦0), simple to maintain, database-enforced via public.is_admin(). First super_admin granted manually in SQL Editor.',
      cons: 'Admin shares the same Supabase Auth project (still strictly isolated at DB/RLS layer).',
    },
    {
      id: 'B',
      title: 'Option B: Dedicated Admin Subdomain + Email Allowlist Edge Gate',
      pros: 'Extra separation of admin UI route and allowlist enforcement.',
      cons: 'Slightly more setup and DNS configuration.',
    },
    {
      id: 'C',
      title: 'Option C: Supabase Auth + Custom JWT Claims Hook + MFA',
      pros: 'Signed role claims avoid extra lookup per query at high scale.',
      cons: 'More Postgres Auth Hook configuration complexity.',
    },
  ];
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Settings & Admin Authentication Gate</h1>
        <p className="mt-1 text-sm text-[#506058]">
          Owner decision (2026-12-27): <strong>Option A selected and implemented in code</strong> — Supabase Auth +
          protected <code>user_roles</code> + mandatory TOTP MFA. No hardcoded passwords or localStorage bypasses exist.
        </p>
      </div>
      <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex gap-2">
        <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
        <span>
          <strong>Activation steps (require owner approval — nothing is executed yet):</strong>
          <ol className="mt-1 list-decimal pl-4 space-y-0.5">
            <li>Execute the approved <code>supabase/schema.sql</code> (idempotent, uses <code>create table if not exists</code>).</li>
            <li>Grant the first admin in the SQL Editor:
              <code className="ml-1 break-all">INSERT INTO public.user_roles (user_id, role, granted_reason) VALUES ('&lt;owner auth user id&gt;', 'super_admin', 'Owner bootstrap');</code>
            </li>
            <li>Enable TOTP MFA in Supabase Auth settings and enroll the owner account (enforced by the auth policy referenced in SECURITY_NOTES.md).</li>
            <li>Deploy the <code>grade-attempt</code> Edge Function and seed content via the admin console.</li>
          </ol>
        </span>
      </div>
      <div className="space-y-3">
        {options.map((opt) => (
          <div key={opt.id} className={`surface-card p-5 ${opt.id === 'A' ? 'border-[#0B5D3B]/50' : ''}`}>
            <div className="flex items-center gap-2">
              {opt.id === 'A' && <CheckCircle2 className="h-4 w-4 text-[#0B5D3B]" />}
              <h2 className="font-display text-base font-bold text-[#111815]">
                {opt.title}
                {opt.id === 'A' && <span className="ml-2 rounded bg-[#ECF7F1] px-2 py-0.5 text-[10px] font-bold text-[#0B5D3B] uppercase">Chosen & Implemented</span>}
              </h2>
            </div>
            <p className="mt-2 text-xs text-[#111815]"><strong>Strengths:</strong> {opt.pros}</p>
            <p className="mt-1 text-xs text-[#506058]"><strong>Trade-offs:</strong> {opt.cons}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
