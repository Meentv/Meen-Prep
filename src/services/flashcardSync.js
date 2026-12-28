import { supabase } from '../lib/supabase';

// Requires the student_flashcard_states data contract described in HANDOVER_STATUS.md.
export async function loadFlashcardState(userId) {
  if (!supabase || !userId) return null;
  const { data, error } = await supabase.from('student_flashcard_states')
    .select('state,updated_at').eq('user_id', userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? { ...data.state, updatedAt: Date.parse(data.updated_at) } : null;
}

export async function saveFlashcardState(userId, state) {
  if (!supabase || !userId) throw new Error('Cloud sync is unavailable.');
  const { error } = await supabase.from('student_flashcard_states').upsert({
    user_id: userId, state, updated_at: new Date(state.updatedAt).toISOString(),
  }, { onConflict: 'user_id' });
  if (error) throw new Error(error.message);
}

export function mergeFlashcardStates(local, remote) {
  if (!remote) return local;
  if (!local?.updatedAt || remote.updatedAt >= local.updatedAt) return remote;
  return local;
}
