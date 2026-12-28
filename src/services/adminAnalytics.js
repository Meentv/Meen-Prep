import { supabase } from '../lib/supabase';

// Read only the fields needed for the activity summary.
async function readPages(table, columns, dateColumn, since) {
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase.from(table).select(columns)
      .gte(dateColumn, since).order('id').range(offset, offset + 499);
    if (error) throw new Error(error.message);
    rows.push(...(data || []));
    if (!data || data.length < 500) return rows;
  }
}

export async function loadAdminAnalytics(days = 30) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const since = new Date(Date.now() - days * 86400000).toISOString();
  const [profiles, recentProfiles, practice, cbt, tasks, feedback, subjects] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    readPages('profiles', 'id,created_at', 'created_at', since),
    readPages('practice_attempts', 'id,user_id,subject_id,started_at,completed_at,score_percent', 'started_at', since),
    readPages('cbt_attempts', 'id,user_id,started_at,status,total_score', 'started_at', since),
    readPages('study_tasks', 'id,is_completed', 'created_at', since),
    readPages('student_feedback', 'id,category,status', 'created_at', since),
    supabase.from('subjects').select('id,name'),
  ]);
  if (profiles.error) throw new Error(profiles.error.message);
  if (subjects.error) throw new Error(subjects.error.message);
  const active = new Set([...practice, ...cbt].map((row) => row.user_id));
  const scores = practice.filter((row) => row.completed_at && row.score_percent != null).map((row) => Number(row.score_percent));
  const cbtScores = cbt.filter((row) => row.status === 'submitted' && row.total_score != null).map((row) => Number(row.total_score));
  const average = (values) => values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  const activity = new Map();
  const subjectNames = new Map((subjects.data || []).map((s) => [s.id, s.name]));
  const subjectScores = new Map();
  const midpoint = Date.now() - days * 86400000 / 2;
  for (const row of practice) {
    if (!row.subject_id || !row.completed_at || row.score_percent == null) continue;
    const entry = subjectScores.get(row.subject_id) || { name: subjectNames.get(row.subject_id) || 'Unknown subject', count: 0, total: 0, earlyCount: 0, earlyTotal: 0, lateCount: 0, lateTotal: 0 };
    entry.count += 1;
    entry.total += Number(row.score_percent);
    if (new Date(row.started_at).getTime() < midpoint) {
      entry.earlyCount += 1;
      entry.earlyTotal += Number(row.score_percent);
    } else {
      entry.lateCount += 1;
      entry.lateTotal += Number(row.score_percent);
    }
    subjectScores.set(row.subject_id, entry);
  }
  const feedbackCategories = new Map();
  for (const row of feedback) feedbackCategories.set(row.category, (feedbackCategories.get(row.category) || 0) + 1);
  for (const row of [...practice, ...cbt]) {
    const day = row.started_at.slice(0, 10);
    activity.set(day, (activity.get(day) || 0) + 1);
  }
  return {
    totalProfiles: profiles.count ?? 0, newProfiles: recentProfiles.length,
    activeUsers: active.size, practiceCount: practice.length, cbtCount: cbt.length,
    averagePractice: average(scores), averageCbt: average(cbtScores),
    activity: [...activity].sort(([a], [b]) => a.localeCompare(b)),
    subjectPerformance: [...subjectScores.values()].map((entry) => ({
      name: entry.name, count: entry.count, average: entry.total / entry.count,
      change: entry.earlyCount && entry.lateCount ? entry.lateTotal / entry.lateCount - entry.earlyTotal / entry.earlyCount : null,
    })).sort((a, b) => b.count - a.count),
    tasksCreated: tasks.length, tasksCompleted: tasks.filter((task) => task.is_completed).length,
    feedbackCount: feedback.length, feedbackCategories: [...feedbackCategories].sort((a, b) => b[1] - a[1]),
  };
}
