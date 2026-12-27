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
  return { data, source: 'supabase' };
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

export async function fetchInstitutions() {
  if (!isSupabaseConfigured || !supabase) return { data: INSTITUTIONS, source: 'demo' };
  const { data, error } = await supabase.from('institutions').select('*').eq('is_published', true).order('name');
  if (error) return { data: INSTITUTIONS, error: error.message, source: 'fallback' };
  return { data, source: 'supabase' };
}

export async function fetchPublishedNews() {
  if (!isSupabaseConfigured || !supabase) return { data: VERIFIED_NEWS, source: 'demo' };
  const { data, error } = await supabase
    .from('news_articles')
    .select('*')
    .eq('status', 'published')
    .order('published_date', { ascending: false });
  if (error) return { data: VERIFIED_NEWS, error: error.message, source: 'fallback' };
  return { data, source: 'supabase' };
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
