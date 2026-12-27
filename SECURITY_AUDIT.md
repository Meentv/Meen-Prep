# MEENPrep — Independent Security & Code Audit (AI Handover)

**Date:** 2026-12-27 · **Branch:** `audit-and-completion` · **Scope:** code, schema, Edge Function, demo data, build/tests.
**Status:** Read-only review. No schema executed, no production data touched. Changes below require owner approval.

---

## 1. Verification Results (Actual, Not Assumed)

| Check | Result |
|-------|--------|
| `npm install` | OK — 55 packages |
| `npm test` | PASS — timer, CBT scoring, admission matcher (tests/scoring.test.mjs) |
| `npm run lint` (oxlint) | 0 errors, 3 warnings (setState-in-effect in AppContext) |
| `npm run build` (vite) | OK — 2316 modules, dist/ produced (451 kB JS, 129 kB gzip) |
| Dev server smoke test | HTTP 200 on `/` |
| Secrets in repo | None found. No `.env*` files; `.gitignore` covers `.env`/`.env.*` |
| `schema.sql` vs `migrations/001_initial_schema.sql` | Identical |
| Supabase CLI / credentials on this machine | Not present — DB inspection not yet possible (needs owner credentials) |
| `gh` CLI | Not installed — GitHub push/PR needs owner setup |

## 2. Critical Finding: Secure Grading Layer Is Unwired (Dead Code)

`src/services/meenprepService.js` exports `fetchSubjects`, `fetchPublishedQuestions`,
`submitPracticeAnswerServer` (RPC), `submitCbtAttemptServer` (Edge Function),
`getSignedResourceUrl`, etc. **No page or component imports this module** (verified by grep).

Consequence: even if `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are configured, every feature
(practice grading, CBT submission, subjects, institutions, news) still runs on the local demo
datasets, and grading stays client-side. Only Auth is Supabase-aware (via AppContext).

This is the top functional gap for the completion milestones: the pages must be wired to the
service layer (with demo fallback preserved).

## 3. Security Findings (Schema & Edge Function)

### F1 — HIGH — Answer-key extraction oracle in `grade_practice_answer` RPC
Any authenticated student can create unlimited practice attempts and call the RPC for every
published `question_id` with each label A–D, receiving `correct_label` + `explanation` back on
every call. This brute-forces the entire protected answer bank. `question_answer_keys` is
correctly hidden from SELECT, but the RPC hands the key out per-call.
**Proposed fix (needs approval):** track `question_ids` on `practice_attempts`; the RPC may only
grade questions in the attempt's set; return `correct_label`/`explanation` only after the attempt
is submitted (review mode). For instant-feedback mode return only `is_correct` + `explanation`,
never the label. Add audit-log writes and (optionally) rate limiting.

### F2 — HIGH — Students can overwrite their own stored scores
Owner policies use `for all`, so `practice_attempts.correct_count/score_percent`,
`cbt_attempts.total_score/subject_breakdown/status`, `student_answers.is_correct`,
`cbt_answers.is_correct`, `student_progress.questions_correct` are all owner-UPDATable via
PostgREST. A crafted client can inflate history after server grading.
**Proposed fix:** narrow student policies to SELECT + INSERT only; updates flow exclusively
through SECURITY DEFINER RPCs / the Edge Function (service role). Admins keep update.

### F3 — MEDIUM — `question_answer_keys`: revoke vs policy contradiction
`revoke all ... from anon, authenticated` combined with the `answer_keys_staff_only` RLS policy
means content staff (who are `authenticated`) also cannot touch keys via PostgREST — the policy
is unreachable; only service_role works. The admin UI therefore cannot manage answer keys.
**Proposed fix:** remove the blanket revoke; grant SELECT/INSERT/UPDATE to `authenticated` and
let the RLS policy enforce staff-only. (Or keep service-role-only and document that the admin UI
needs a staff Edge Function for key edits.)

### F4 — MEDIUM — `grade-attempt` Edge Function gaps
- Does not persist grading results into `cbt_answers` (review data stays client-authored).
- Does not reject `status = 'expired'` attempts from grading.
- Score scaling assumes equal per-subject weighting using subjects present in the breakdown
  (correct for the standard 4-subject 100-marks-each UTME model; drifts if subject count ≠ 4).
- No `audit_logs` write, no rate limiting. CORS `*` is acceptable for Supabase Edge + JWT auth.

### F5 — LOW — Role-check functions executable by `anon`
`has_role()`, `is_admin()`, `is_content_staff()` are callable by `anon` (they only reveal the
caller's own role — low impact). Tighten with `revoke execute ... from anon, public`.

### F6 — LOW — `subtopics_public_read` policy is `(true)`
Exposes subtopics belonging to draft topics. Minor information leak; align with topics policy.

### F7 — INFO — `profiles_update_own` suspension guard
The `is_suspended` immutability check works (subquery reads the old row during WITH CHECK), but
it is subtle and undocumented. Recommend a comment or a trigger-based guard.

### F8 — INFO — Admin Auth Decision Gate still open
Owner must choose Option A / B / C per SECURITY_NOTES.md. `/admin` is Demo Preview only; no
hardcoded credentials exist (verified).

### F9 — INFO — Honesty of demo data (verified good)
`src/data/questions.js` is explicitly original MEENPrep content (`origin: 'original_meenprep'`,
`examYear: null`), no pirated past questions. Admin demo data is clearly labelled placeholder.

## 4. What Was NOT Changed
- `supabase/schema.sql` untouched (still awaiting owner approval to execute).
- No RLS policy, grant, trigger, or Edge Function modified.
- No production/Supabase credentials used; none exist in the archive or this machine.
