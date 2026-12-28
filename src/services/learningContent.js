import { supabase } from '../lib/supabase';

export async function loadLearningContent() {
  if (!supabase) return null;
  const [subjects, topics, notes] = await Promise.all([
    supabase.from('subjects').select('*').eq('is_active', true).order('name'),
    supabase.from('topics').select('*').eq('status', 'published').order('sort_order'),
    supabase.from('topic_notes').select('*').eq('status', 'published'),
  ]);
  const error = subjects.error || topics.error || notes.error;
  if (error) throw new Error(error.message);
  return subjects.data.map((s) => ({
    id: s.slug, name: s.name, code: s.code, category: s.category, description: s.description,
    isCompulsory: s.is_compulsory,
    topics: topics.data.filter((t) => t.subject_id === s.id).map((t) => {
      const note = notes.data.find((n) => n.topic_id === t.id);
      return { id: t.id, title: t.title, summary: note?.body_markdown || t.summary || '',
        keyPoints: note?.key_points || t.learning_objectives || [], formulas: note?.formulas || [],
        commonMistakes: note?.common_mistakes || [], verificationStatus: t.verification_status };
    }),
  }));
}
