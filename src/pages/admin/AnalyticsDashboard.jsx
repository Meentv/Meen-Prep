import React, { useEffect, useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { loadAdminAnalytics } from '../../services/adminAnalytics';

export default function AnalyticsDashboard() {
  const { user, isSupabaseConfigured } = useApp();
  const live = Boolean(isSupabaseConfigured && user && !user.isDemo);
  const [days, setDays] = useState(30);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    loadAdminAnalytics(days).then((data) => {
      if (!cancelled) { setResult(data); setError(''); }
    }).catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [live, days, refresh]);
  const metric = (value, suffix = '') => value == null ? '—' : `${Number(value).toFixed(1)}${suffix}`;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="font-display text-2xl font-extrabold text-[#111815]">Student Analytics</h1>
          <p className="mt-1 text-sm text-[#506058]">Student growth, learning activity and practice performance.</p></div>
        <div className="flex gap-2">
          <select aria-label="Analytics period" value={days} onChange={(e) => { setDays(Number(e.target.value)); setResult(null); setError(''); }} className="rounded-lg border border-[#D7DDD9] bg-white px-3 py-2 text-sm">
            {[7, 30, 90].map((n) => <option key={n} value={n}>Last {n} days</option>)}
          </select>
          <button type="button" onClick={() => { setResult(null); setError(''); setRefresh((n) => n + 1); }} className="rounded-lg bg-[#0B5D3B] px-3 py-2 text-sm font-semibold text-white">Refresh</button>
        </div>
      </div>
      {!live ? <div className="surface-card p-5 text-sm">Live analytics are available after connecting the project and signing in to the admin dashboard.</div>
        : error ? <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-900">Analytics could not be loaded: {error}</div>
        : !result ? <p role="status" className="text-sm">Loading analytics…</p> : <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Total profiles', result.totalProfiles], ['New profiles', result.newProfiles],
              ['Active learners', result.activeUsers], ['Practice attempts', result.practiceCount],
              ['CBT attempts', result.cbtCount], ['Average practice score', metric(result.averagePractice, '%')],
              ['Average CBT score', metric(result.averageCbt, ' / 400')],
            ].map(([label, value]) => <div key={label} className="surface-card p-4"><p className="text-xs text-[#506058]">{label}</p><p className="mt-2 text-2xl font-bold text-[#0B5D3B]">{value}</p></div>)}
          </div>
          <div className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Daily learning activity</h2>
            <p className="mt-1 text-xs text-[#506058]">Practice and CBT starts by UTC date. Active learners have at least one attempt in the selected period. Scores include completed attempts only.</p>
            {result.activity.length === 0 ? <p className="mt-4 text-sm">No attempts in this period.</p> : <div className="mt-4 space-y-2">
              {result.activity.map(([date, count]) => <div key={date} className="flex items-center gap-3 text-xs">
                <span className="w-24 shrink-0">{date}</span><div className="h-3 flex-1 rounded bg-[#ECF7F1]"><div className="h-3 rounded bg-[#0B5D3B]" style={{ width: `${100 * count / Math.max(...result.activity.map((r) => r[1]))}%` }} /></div><span>{count}</span>
              </div>)}
            </div>}
          </div>
          <div className="surface-card p-5">
            <h2 className="font-display text-lg font-bold">Subject performance</h2>
            <p className="mt-1 text-xs text-[#506058]">Completed practice attempts. Change compares the later half of the period with the earlier half, in percentage points.</p>
            {result.subjectPerformance.length === 0 ? <p className="mt-3 text-sm">No completed subject practice in this period.</p> :
              <div className="mt-3 overflow-x-auto"><table className="w-full text-left text-sm">
                <thead><tr className="border-b text-xs text-[#506058]"><th className="py-2">Subject</th><th>Attempts</th><th>Average</th><th>Change</th></tr></thead>
                <tbody>{result.subjectPerformance.map((s) => <tr key={s.name} className="border-b border-[#EEF2EF]">
                  <td className="py-2 font-medium">{s.name}</td><td>{s.count}</td><td>{metric(s.average, '%')}</td>
                  <td>{s.change == null ? '—' : `${s.change > 0 ? '+' : ''}${s.change.toFixed(1)} pp`}</td>
                </tr>)}</tbody>
              </table></div>}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="surface-card p-5">
              <h2 className="font-display text-lg font-bold">Study-plan completion</h2>
              <p className="mt-2 text-2xl font-bold text-[#0B5D3B]">{result.tasksCreated ? metric(100 * result.tasksCompleted / result.tasksCreated, '%') : '—'}</p>
              <p className="mt-1 text-sm text-[#506058]">{result.tasksCompleted} of {result.tasksCreated} tasks created in this period are complete.</p>
            </div>
            <div className="surface-card p-5">
              <h2 className="font-display text-lg font-bold">Content & student feedback</h2>
              <p className="mt-2 text-sm text-[#506058]">{result.feedbackCount} submissions in this period.</p>
              {result.feedbackCategories.length > 0 && <ul className="mt-3 space-y-1 text-sm">{result.feedbackCategories.map(([category, count]) => <li key={category} className="flex justify-between gap-2"><span>{category || 'Uncategorised'}</span><strong>{count}</strong></li>)}</ul>}
            </div>
          </div>
        </>}
    </div>
  );
}
