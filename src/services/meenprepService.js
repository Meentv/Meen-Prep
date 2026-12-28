// Clean Supabase Service Layer for MEENPrep.
// Pages call these helpers instead of scattering raw Supabase queries in UI components.
// Automatically falls back to clearly labelled starter datasets while `.env.local` is unconfigured.

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { SUBJECTS } from '../data/subjects';
import { QUESTIONS } from '../data/questions';
import { INSTITUTIONS } from '../data/institutions';
import { VERIFIED_NEWS } from '../data/newsAndGuides';

export async function fetchSubjects() {
  if (!isSupabaseConfigured || !supabase) return { data: SUBJECTS, source: 'demo' };
  const { data, error } = await supabase.from('subjects').select('*').eq('is_active', true).order('name');
  if (error) return { data: SUBJECTS, error: error.message, source: 'fallback' };
  return { data, source: 'supabase' };
}

export async function fetchPublishedQuestions(subjectId = null) {
  if (!isSupabaseConfigured || !supabase) {
    const filtered = subjectId ? QUESTIONS.filter((q) => q.subjectId === subjectId) : QUESTIONS;
    return { data: filtered, source: 'demo' };
  }
  // Notice: `question_answer_keys` is NEVER selected here (blocked by RLS + revoked grants).
  let query = supabase
    .from('questions')
    .select('id, subject_id, topic_id, question_text, passage_text, difficulty, origin, exam_year, question_options(option_label, option_text)')
    .eq('status', 'published');
  if (subjectId) query = query.eq('subject_id', subjectId);
  const { data, error } = await query;
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return { data: (data ?? []).map(normalizeQuestionRow), source: 'supabase' };
}

export async function submitPracticeAnswerServer(attemptId, questionId, selectedLabel) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Server grading requires approved Supabase schema + .env.local keys.');
  }
  const { data, error } = await supabase.rpc('grade_practice_answer', {
    p_attempt_id: attemptId,
    p_question_id: questionId,
    p_selected_label: selectedLabel,
  });
  if (error) throw error;
  return data;
}

export async function createPracticeAttempt({ subjectId = null, topicId = null, questionIds = [] }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Server-tracked practice requires Supabase.');
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in required for server-tracked practice.');
  const { data, error } = await supabase
    .from('practice_attempts')
    .insert({
      user_id: user.id,
      subject_id: subjectId,
      topic_id: topicId,
      question_ids: questionIds,
      total_questions: questionIds.length,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function completePracticeAttempt(attemptId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Server grading requires Supabase.');
  }
  const { data, error } = await supabase.rpc('complete_practice_attempt', { p_attempt_id: attemptId });
  if (error) throw error;
  return data;
}

export async function createCbtAttempt({ subjectIds = [], questionIds = [], durationMinutes = 120, expiresAtIso = null }) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Server-tracked CBT requires Supabase.');
  }
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in required for server-tracked CBT.');
  const expiresAt = expiresAtIso || new Date(Date.now() + durationMinutes * 60_000).toISOString();
  const { data, error } = await supabase
    .from('cbt_attempts')
    .insert({
      user_id: user.id,
      subject_ids: subjectIds,
      question_ids: questionIds,
      duration_minutes: durationMinutes,
      expires_at: expiresAt,
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id;
}

export async function submitCbtAttemptServer(attemptId, answers) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Server CBT grading requires deployed grade-attempt Edge Function.');
  }
  const { data, error } = await supabase.functions.invoke('grade-attempt', {
    body: { attemptId, answers },
  });
  if (error) throw error;
  return data;
}

export async function fetchUserBookmarks() {
  if (!isSupabaseConfigured || !supabase) return { data: [], source: 'demo' };
  const { data, error } = await supabase
    .from('bookmarks')
    .select('entity_type, entity_id, title_snapshot, created_at')
    .order('created_at', { ascending: false });
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return {
    data: (data ?? []).map((b) => ({
      type: b.entity_type,
      id: b.entity_id,
      title: b.title_snapshot || '',
      savedAt: b.created_at,
    })),
    source: 'supabase',
  };
}

export async function createBookmark({ entityType, entityId, titleSnapshot }) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Bookmark sync requires Supabase.');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in required for bookmark sync.');
  const { error } = await supabase
    .from('bookmarks')
    .upsert(
      { user_id: user.id, entity_type: entityType, entity_id: entityId, title_snapshot: titleSnapshot },
      { onConflict: 'user_id,entity_type,entity_id' }
    );
  if (error) throw error;
}

export async function deleteBookmark(entityType, entityId) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Bookmark sync requires Supabase.');
  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('entity_type', entityType)
    .eq('entity_id', entityId);
  if (error) throw error;
}

export async function fetchUserStudyTasks() {
  if (!isSupabaseConfigured || !supabase) return { data: [], source: 'demo' };
  const { data, error } = await supabase
    .from('study_tasks')
    .select('id, subject_id, title, day_of_week, duration_minutes, is_completed, subjects(slug)')
    .order('created_at', { ascending: false });
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return {
    data: (data ?? []).map((t) => ({
      id: t.id,
      subjectId: t.subjects?.slug || t.subject_id,
      title: t.title,
      day: t.day_of_week,
      minutes: t.duration_minutes,
      done: t.is_completed,
    })),
    source: 'supabase',
  };
}

export async function createStudyTask({ title, dayOfWeek, subjectId, durationMinutes }) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Study task sync requires Supabase.');
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Sign in required for study task sync.');
  // The interface uses subject slugs, while the database stores UUIDs.
  let databaseSubjectId = subjectId || null;
  if (databaseSubjectId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(databaseSubjectId)) {
    const { data: subject, error: subjectError } = await supabase
      .from('subjects').select('id').eq('slug', databaseSubjectId).maybeSingle();
    if (subjectError) throw subjectError;
    if (!subject) throw new Error('This subject is not available in the connected database yet.');
    databaseSubjectId = subject.id;
  }
  const { data, error } = await supabase
    .from('study_tasks')
    .insert({
      user_id: user.id,
      title,
      day_of_week: dayOfWeek,
      subject_id: databaseSubjectId,
      duration_minutes: durationMinutes,
    })
    .select('id, subject_id, title, day_of_week, duration_minutes, is_completed')
    .single();
  if (error) throw error;
  return {
    id: data.id,
    subjectId: subjectId || data.subject_id,
    title: data.title,
    day: data.day_of_week,
    minutes: data.duration_minutes,
    done: data.is_completed,
  };
}

export async function updateStudyTask(taskId, { isCompleted }) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Study task sync requires Supabase.');
  const { error } = await supabase
    .from('study_tasks')
    .update({ is_completed: isCompleted, completed_at: isCompleted ? new Date().toISOString() : null })
    .eq('id', taskId);
  if (error) throw error;
}

export async function deleteStudyTaskDb(taskId) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Study task sync requires Supabase.');
  const { error } = await supabase.from('study_tasks').delete().eq('id', taskId);
  if (error) throw error;
}

// === Admin (Option A: Supabase Auth + protected user_roles).
// Reads are governed by admin/staff RLS policies; writes stay out of the client
// (role grants happen in SQL Editor only — see schema.sql appendix).

const ADMIN_ROLES = ['admin', 'super_admin'];

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

export async function fetchCurrentUserRoles() {
  if (!isSupabaseConfigured || !supabase) return { roles: [], source: 'demo' };
  const { data, error } = await supabase.from('user_roles').select('role').eq('is_active', true);
  if (error) return { roles: [], error: error.message, source: 'supabase' };
  return { roles: (data ?? []).map((r) => r.role), source: 'supabase' };
}

export async function fetchAdminUsers() {
  if (!isSupabaseConfigured || !supabase) return { data: [], source: 'demo' };
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, display_name, state_of_origin, target_exam_year, daily_goal_minutes, onboarding_completed, is_suspended, created_at, user_roles(role)')
    .order('created_at', { ascending: false });
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return { data: data ?? [], source: 'supabase' };
}

export async function fetchAdminFeedback() {
  if (!isSupabaseConfigured || !supabase) return { data: [], source: 'demo' };
  const { data, error } = await supabase
    .from('student_feedback')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return { data: data ?? [], source: 'supabase' };
}

export async function fetchAdminAuditLogs(limit = 100) {
  if (!isSupabaseConfigured || !supabase) return { data: [], source: 'demo' };
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return { data: [], error: error.message, source: 'supabase' };
  return { data: data ?? [], source: 'supabase' };
}

export async function submitFeedbackServer({ category, message }) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Feedback sync requires Supabase.');
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('student_feedback')
    .insert({ user_id: user?.id ?? null, category, message });
  if (error) throw error;
}

export async function fetchInstitutions() {
  if (!isSupabaseConfigured || !supabase) return { data: INSTITUTIONS, source: 'demo' };
  const { data, error } = await supabase.from('institutions').select('*').eq('is_published', true).order('name');
  if (error) return { data: INSTITUTIONS, error: error.message, source: 'fallback' };
  return { data: (data ?? []).map(normalizeInstitutionRow), source: 'supabase' };
}

export async function fetchPublishedNews() {
  if (!isSupabaseConfigured || !supabase) return { data: VERIFIED_NEWS, source: 'demo' };
  const { data, error } = await supabase
    .from('news_articles')
    .select('*')
    .eq('status', 'published')
    .order('published_date', { ascending: false });
  if (error) return { data: VERIFIED_NEWS, error: error.message, source: 'fallback' };
  return { data: (data ?? []).map(normalizeNewsRow), source: 'supabase' };
}

// === Row normalizers: DB snake_case rows -> the camelCase shapes the UI already renders.
// Fields that live in related tables (courses, cut-offs, topic notes) are empty/neutral
// until those tables are seeded — never invented client-side.

const INSTITUTION_TYPE_LABELS = {
  federal_university: 'Federal University',
  state_university: 'State University',
  private_university: 'Private University',
  federal_polytechnic: 'Federal Polytechnic',
  state_polytechnic: 'State Polytechnic',
  private_polytechnic: 'Private Polytechnic',
  college_of_education: 'College of Education',
  iei: 'Innovation Enterprise Institution',
};

function toDateStr(value) {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

export function normalizeInstitutionRow(row) {
  return {
    id: row.slug || row.id,
    name: row.name,
    shortName: row.short_name || '',
    type: INSTITUTION_TYPE_LABELS[row.institution_type] || row.institution_type,
    state: row.state,
    city: row.city || '',
    website: row.official_website || '',
    admissionPortal: row.admission_portal || row.official_website || '',
    minUtmeHistorical: null, // from cut_off_marks once seeded
    screeningNote: row.summary || '',
    courses: [], // from institution_courses once seeded
    verificationStatus: row.verification_status,
    lastVerified: toDateStr(row.last_verified_at),
  };
}

export function normalizeNewsRow(row) {
  return {
    id: row.slug || row.id,
    title: row.title,
    category: row.category,
    publishedDate: toDateStr(row.published_date) || '',
    lastVerified: toDateStr(row.last_verified_at) || '',
    admissionYear: row.admission_year || '',
    sourceOrg: row.source_organisation,
    officialUrl: row.official_url || '#',
    verificationStatus: row.verification_status,
    isFeatured: row.is_featured ?? false,
    summary: row.summary,
    body: row.body_markdown,
  };
}

// Server questions intentionally have NO answer key: correctAnswer/explanation stay null
// and come exclusively from the grading RPC / Edge Function responses.
export function normalizeQuestionRow(row) {
  return {
    id: row.id,
    subjectId: row.subject_id,
    questionText: row.question_text,
    passageText: row.passage_text || '',
    difficulty: row.difficulty || 'medium',
    origin: row.origin || 'original_meenprep',
    examYear: row.exam_year ?? null,
    topicTitle: '',
    options: (row.question_options ?? []).map((o) => ({ label: o.option_label, text: o.option_text })),
    correctAnswer: null,
    explanation: null,
  };
}

export async function getSignedResourceUrl(storagePath, expiresInSeconds = 300) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Private storage signed URLs require configured Supabase Storage.');
  }
  const { data, error } = await supabase.storage
    .from('meenprep-resources')
    .createSignedUrl(storagePath, expiresInSeconds);
  if (error) throw error;
  return data.signedUrl;
}
