// Supabase Edge Function: grade-attempt
// Privileged server-side grading for CBT Simulator submissions.
// Runs with SUPABASE_SERVICE_ROLE_KEY inside Supabase Edge runtime ONLY (never in browser!).
// Status: Prepared for Milestone 010 / 015 deployment after owner approves schema.sql.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Verify caller identity via their JWT
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: userErr } = await userClient.auth.getUser();
    if (userErr || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { attemptId, answers } = await req.json();
    if (!attemptId || !answers || typeof answers !== 'object') {
      return new Response(JSON.stringify({ error: 'Invalid payload' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    const { data: attempt, error: attemptErr } = await adminClient
      .from('cbt_attempts')
      .select('id, user_id, question_ids, subject_ids, status')
      .eq('id', attemptId)
      .single();

    if (attemptErr || !attempt || attempt.user_id !== user.id) {
      return new Response(JSON.stringify({ error: 'Attempt not found or forbidden' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (attempt.status === 'submitted') {
      return new Response(JSON.stringify({ error: 'Attempt already submitted' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // SECURITY_AUDIT F4: expired attempts cannot be graded after time has run out.
    if (attempt.status === 'expired') {
      return new Response(JSON.stringify({ error: 'Attempt expired — it can no longer be graded' }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { data: questions } = await adminClient
      .from('questions')
      .select('id, subject_id')
      .in('id', attempt.question_ids);

    const { data: keys } = await adminClient
      .from('question_answer_keys')
      .select('question_id, correct_label, explanation')
      .in('question_id', attempt.question_ids);

    const keyMap = new Map((keys ?? []).map((k) => [k.question_id, k]));
    const breakdown: Record<string, { correct: number; total: number; scaled: number }> = {};
    const validLabels = new Set(['A', 'B', 'C', 'D']);

    const results = [];
    for (const q of questions ?? []) {
      const k = keyMap.get(q.id);
      const raw = answers[q.id] ? String(answers[q.id]).toUpperCase() : null;
      // cbt_answers.selected_label has CHECK (A|B|C|D) — malformed input must be nulled
      // so a bad client payload can never break the persistence step.
      const selected = validLabels.has(raw ?? '') ? raw : null;
      const isCorrect = !!k && selected === k.correct_label;

      if (!breakdown[q.subject_id]) {
        breakdown[q.subject_id] = { correct: 0, total: 0, scaled: 0 };
      }
      breakdown[q.subject_id].total += 1;
      if (isCorrect) breakdown[q.subject_id].correct += 1;

      results.push({
        question_id: q.id,
        selected_label: selected,
        correct_label: k?.correct_label ?? null,
        is_correct: isCorrect,
        explanation: k?.explanation ?? '',
      });
    }

    // SECURITY_AUDIT F4: derive the subject count from the attempt's configured subject
    // set (fall back to the breakdown keys), so scaling stays correct for non-4-subject
    // exams instead of assuming an equal split of whatever subjects happen to have answers.
    const subjectCount =
      Array.isArray(attempt.subject_ids) && attempt.subject_ids.length > 0
        ? attempt.subject_ids.length
        : Object.keys(breakdown).length || 1;
    const perSubjectMax = 400 / subjectCount;
    let totalScore = 0;

    for (const sid of Object.keys(breakdown)) {
      const entry = breakdown[sid];
      entry.scaled = entry.total > 0 ? Math.round((entry.correct / entry.total) * perSubjectMax * 10) / 10 : 0;
      totalScore += entry.scaled;
    }

    await adminClient
      .from('cbt_attempts')
      .update({
        status: 'submitted',
        submitted_at: new Date().toISOString(),
        total_score: Math.round(totalScore * 10) / 10,
        subject_breakdown: breakdown,
      })
      .eq('id', attemptId);

    // SECURITY_AUDIT F4: persist server-graded results into cbt_answers so review data
    // is authoritative (students cannot rewrite it — their RLS policy is SELECT/INSERT only).
    for (const r of results) {
      await adminClient
        .from('cbt_answers')
        .upsert(
          {
            cbt_attempt_id: attemptId,
            user_id: attempt.user_id,
            question_id: r.question_id,
            selected_label: r.selected_label,
            is_correct: r.is_correct,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'cbt_attempt_id,question_id' }
        );
    }

    // SECURITY_AUDIT F4: audit every grading run (admin-readable via audit_logs_admin_select).
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'grade_cbt_attempt',
      entity_type: 'cbt_attempts',
      entity_id: attemptId,
      outcome: 'success',
    });

    return new Response(
      JSON.stringify({
        attemptId,
        totalScore: Math.round(totalScore * 10) / 10,
        subjectBreakdown: breakdown,
        results,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
