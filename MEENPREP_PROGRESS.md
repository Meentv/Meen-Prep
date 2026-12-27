# MEENPrep — Progress Tracker

**Parent Organisation:** MEEN Technologies · **Last Updated:** 2026-12-27
**Working branch:** `audit-and-completion` (never force-pushed; `main` untouched)

## Milestone Status

| Milestone | Name | Status | Verified Notes |
|-----------|------|--------|----------------|
| 001 | Repository & Environment Audit | COMPLETE | Node v22.23.5, npm 12.2.2, git 2.56.1; handover archive extracted and inspected file-by-file |
| 002 | Research Foundation | STARTER VERIFIED | 18 research docs; NUC 355, JAMB 2027 reg dates & official portals verified. IBASS PDFs & 2020–2026 PQ licensing documented as gaps (never pirated) |
| 003 | Product Design System | COMPLETE | Nigerian academic emerald theme, responsive shells, mobile verified |
| 004 | Public Website | COMPLETE | All public pages + legal/safety notices |
| 005 | Supabase Architecture | FIXED IN FILES — NOT EXECUTED | `supabase/schema.sql` + `001_initial_schema.sql` (byte-identical) + `grade-attempt` Edge Function. **Live probe 2026-12-27 confirmed zero tables (PGRST205) — schema still requires explicit owner approval before execution.** |
| 006 | Authentication & Onboarding | COMPLETE (Demo + Supabase wired) | Supabase Auth sign-in/register/reset + demo fallback; SIGNED_OUT now clears session |
| 007 | Student Dashboard & Profile | COMPLETE | Local persistence + Supabase service hooks |
| 008 | Subjects, Syllabus & Content Centre | DEMO CONTENT | 25-subject starter notes honestly labelled "Original MEENPrep summaries"; DB topic seeding is a seed-time task |
| 009 | Question Bank & Practice Engine | COMPLETE (M2b) | Server mode: published questions → `practice_attempts` → `grade_practice_answer` RPC → `complete_practice_attempt` review (≥5 answered). Anti-oracle: keys never selected client-side |
| 010 | CBT Simulator & Results | COMPLETE (M2b) | Server mode: `cbt_attempts` + `grade-attempt` Edge Function (409 on expired, A–D sanitised). Demo mode byte-equivalent local scoring |
| 011 | Admission Intelligence Centre | COMPLETE (M2a) | Directory/Compare wired to `institutions` with honest empty states; checker & course finder run on starter records |
| 012 | JAMB Info, News & CAPS | COMPLETE (M2a) | News page wired to `news_articles`; guides/CAPS remain verified static content |
| 013 | Learning Library & Study Planner | COMPLETE (M2c) | Bookmarks & study tasks persist to `bookmarks`/`study_tasks` for real accounts (own RLS); planner uses DB subject uuids in server mode |
| 014 | Admin Dashboard | OPTION A IMPLEMENTED (M3) | `/admin/login` (Supabase Auth + `user_roles` gate), role-gated `AdminLayout` (denied/live states), live reads for Users/Feedback/Audit. Demo preview only when Supabase unconfigured. **Live activation awaits schema execution + super_admin grant + TOTP enrollment.** |
| 015 | Security, Testing & Deployment | GREEN (files) | `npm test` all pass; `npm run lint` 0 errors (7 fetch-effect warnings, pre-existing pattern); `npm run build` clean. GitHub push + PR handed to owner (gh CLI login unavailable in this environment). |

## Milestone Commits (branch `audit-and-completion`)

| Commit | Change |
|--------|--------|
| `0a14138` | Baseline: handover snapshot as received |
| `5d60967` | Security audit documentation (SECURITY_AUDIT.md) |
| `eb551d7` | M1 — owner-approved security fixes F1–F7 (schema files + Edge Function, files only) |
| `0770955` | M2a — news & institution pages wired to Supabase with demo fallback |
| `d713b1c` | M2b — practice & CBT server grading (RPC + Edge Function) with demo fallback |
| `7f8ab60` | M2c — bookmarks & study tasks persisted to Supabase for real accounts |
| `eadaeb9` | M3 — Admin Auth Option A: `/admin/login`, role-gated layout, live Users/Feedback/Audit |

## GitHub Delivery (handed to owner — not yet pushed)

`gh` login could not be completed in this environment, so the owner pushes manually. Working tree is clean on `audit-and-completion` (HEAD `d5f0bc4`); no remote is configured yet.

Manual steps (repo visibility agreed: **Private**, repo name `meenprep`):

```bash
cd C:\Users\HP\Documents\Qoder\2026-12-27\2c31160e\meenprep-handover
git remote add origin https://github.com/<your-username>/meenprep.git
git push -u origin audit-and-completion
# then either push main as the default branch or open the PR below first:
git push -u origin main
# open PR: audit-and-completion -> main (GitHub web UI, or `gh pr create`)
```

Pre-push check: `.gitignore` already excludes `.env.local`; no service-role key is committed anywhere. Do not force-push or overwrite `main`.

## Open Owner Decisions (blocking production activation)

1. **Execute the schema** on `https://rvcdrywkerrtfcduthil.supabase.co` — the reviewed + F1–F7-fixed `supabase/schema.sql` is idempotent (`create table if not exists`). Nothing has been executed without this approval.
2. **Grant the first super_admin** in the SQL Editor (`INSERT INTO public.user_roles ...`) — documented on the Admin Settings page.
3. **Enable TOTP MFA** in Supabase Auth settings and enroll the owner account (Option A requirement).
4. **Deploy the `grade-attempt` Edge Function** and seed question bank / institutions / news content.

## Honest Limitations (as of 2026-12-27)

- No fabricated questions, admission requirements, statistics, or announcements. Starter question bank is Original MEENPrep content only.
- JAMB /400 scaling is an equal-weight estimate, not JAMB's proprietary psychometric scaling (labelled in UI).
- `complete_practice_attempt` review payload is only returned for sets with ≥5 answered questions (anti-oracle threshold). Documented residual risk: a dedicated cheater can still harvest keys one set at a time by completing ≥5-question sets; closing this fully requires rate limiting / content rotation, listed in SECURITY_AUDIT.md as future hardening.
- Practice/CBT local timer enforcement is client-side; server-side expiry is only enforced by the Edge Function's `status='expired'` check, and nothing currently marks attempts expired server-side (documented follow-up).
- Admin question/syllabus/institutions/news/resources **editors remain demo-preview** — live write paths need seed-time + Edge Function work (documented, not hidden).
- Admin emails are never exposed client-side (live in Supabase Auth, out of scope of PostgREST reads).
