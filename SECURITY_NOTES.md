# MEENPrep — Security Notes & Admin Authentication Decision Gate

## Active Security Guarantees in `supabase/schema.sql`
1. **Zero Client-Side Role Escalation:** Roles live exclusively in `public.user_roles`. `anon` and `authenticated` have `INSERT`, `UPDATE`, `DELETE` revoked.
2. **Protected Answer Keys:** `public.question_answer_keys` has ALL privileges revoked from `anon` and `authenticated`. Students only receive correct answers/explanations *after* submitting through `grade_practice_answer()` RPC or the `grade-attempt` Edge Function.
3. **Strict Student Isolation:** Every personal table (`student_subjects`, `practice_attempts`, `student_answers`, `cbt_attempts`, `cbt_answers`, `bookmarks`, `study_plans`, `study_tasks`, `study_sessions`, `student_progress`) enforces `auth.uid() = user_id`.
4. **Private Storage:** `meenprep-resources` is `public = false`; uploads are restricted to content staff.
5. **No Sensitive Candidate Secrets:** MEENPrep never asks for JAMB passwords, NINs, OTPs, or Profile Codes.
6. **Admin UI Safety Notice:** The `/admin` interface contains NO hardcoded passwords, NO localStorage admin bypass, and NO fake authentication. When Supabase is unconfigured it renders a clearly-bannered **Demo Preview** with labelled mock data; when Supabase is configured, `AdminLayout` enforces a live `user_roles` gate (admin/super_admin only) with a dedicated `/admin/login` screen.

---

## DECISION GATE: Admin Authentication Approach — RESOLVED 2026-12-27 (Option A, owner-approved)

| Option | How It Works | Security | Complexity | Cost | Maintenance |
|--------|--------------|----------|------------|------|-------------|
| **A. (Recommended) Supabase Auth + Protected `user_roles` Table + Mandatory MFA** | Admins sign in through Supabase Auth on a dedicated `/admin/login` screen with TOTP MFA enabled. Every database/API action checks `public.is_admin()` via `user_roles`. First `super_admin` is inserted manually by you in SQL Editor. | **Very High** (server-side RLS + MFA + zero self-signup admin) | Low–Medium | **₦0 (Free tier)** | Low |
| **B. Separate Admin Supabase Project / Dedicated Auth Route + IP/Allowlist** | Same as A, plus Edge Function email/domain allowlist & optional second project or separate subdomain (`admin.meenprep.com`). | High | Medium–High | **₦0** | Medium |
| **C. Supabase Auth + Custom JWT Claims Hook + MFA** | Postgres Auth Hook injects `app_role` directly into signed JWT for slightly faster RLS checks, backed by `user_roles`. | Very High | Medium | **₦0** | Medium |

### How Students Are Prevented from Becoming Admins (All Options)
- Public signup triggers ONLY insert `'student'` into `user_roles`.
- No frontend endpoint or student UI can modify `user_roles`.
- Even if a student alters React code or localStorage, Supabase PostgreSQL rejects every admin query at the database layer.

**Decision:** **Option A** — Supabase Auth + protected `user_roles` + mandatory TOTP MFA. Simplest to operate, zero extra cost, rock-solid RLS security, MFA available before launch.

*Status (2026-12-27):* Frontend implemented on branch `audit-and-completion` (commit `eadaeb9`): `/admin/login` sign-in + role verification, `AdminLayout` gate with checking/demo/denied/live states, and live admin reads (profiles, student_feedback, audit_logs) under existing RLS policies. Remaining activation steps — all pending owner approval and NOT executed: (1) execute `supabase/schema.sql`, (2) insert the first `super_admin` row in SQL Editor, (3) enable TOTP MFA in Supabase Auth settings and enroll the owner account, (4) deploy the `grade-attempt` Edge Function.
