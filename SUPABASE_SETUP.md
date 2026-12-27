# MEENPrep — Beginner-Friendly Supabase Setup Guide

> **Never share your database password, `service_role` key, or access tokens in chat or GitHub.**  
> **Do NOT run `supabase/schema.sql` until you have reviewed and approved it.**

## 1. Create or Inspect Your Supabase Project
1. Sign in at https://supabase.com/dashboard.
2. Open your existing project (you previously referenced `rvcdrywkerrtfcduthil`) — OR click **New project** on the **Free** plan.

## 2. Select an Appropriate Region
- Choose the closest low-latency region to Nigeria (typically **Europe (eu-west-1 Ireland)** or **eu-central-1 Frankfurt**).

## 3. Find Your Project URL
- Go to **Project Settings → API** (or **Data API**).
- Copy the **Project URL** (`https://xxxxxxxx.supabase.co`).

## 4. Find Your Publishable / Anon Key
- On the same page, copy the **Publishable** (or **anon public**) key.
- **Do NOT copy or use the `service_role` / secret key in the React frontend.**

## 5. Open the SQL Editor
- Left sidebar → **SQL Editor → New query**.

## 6. Paste and Run the Approved Schema
- After reviewing `supabase/schema.sql`, copy its entire contents into the SQL Editor and click **Run**.

## 7. Inspect Created Tables
- Left sidebar → **Table Editor**. Confirm you see `profiles`, `user_roles`, `subjects`, `topics`, `questions`, `question_answer_keys`, `institutions`, `courses`, `cbt_attempts`, `news_articles`, `learning_resources`, `audit_logs`, etc.

## 8. Verify RLS (Row Level Security)
- In **Table Editor**, click any table → check the shield badge reads **RLS Enabled**. Every single public table should have RLS enabled.

## 9. Configure Authentication
- Left sidebar → **Authentication → Providers → Email**.
- Enable **Email** sign-in. Keep **Confirm email** enabled in production (you can temporarily disable during local dev if desired).

## 10. Configure Redirect URLs
- **Authentication → URL Configuration**:
  - Site URL: `http://localhost:5173` (change to your Vercel URL when deployed)
  - Additional Redirect URLs: `http://localhost:5173/**`, `https://your-app.vercel.app/**`

## 11. Verify the Private Storage Bucket (`meenprep-resources`)
- Left sidebar → **Storage**.
- Confirm bucket **`meenprep-resources`** exists and is marked **PRIVATE** (not Public).

## 12. Verify File Type & Size Limits
- Bucket settings allow PDF, PNG, JPEG, TXT up to **10 MB** (safe for the 1 GB free tier).

## 13. Verify Storage Policies
- Storage → **Policies** → confirm only staff (`is_content_staff()`) can insert/update/delete, and students can read only objects linked to published `learning_resources`.

## 14. Configure Environment Variables (`.env.local`)
1. Copy `.env.example` to `.env.local`.
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Double-check `.env.local` is ignored by Git (`.gitignore` includes `*.local`).

## 15. Test the Application
- Run `npm run dev`.
- The yellow "Demo Mode" notice disappears automatically once valid keys are detected!
- Register a test student account, sign in, select UTME subjects, practice, and submit a CBT attempt.

## 16. Verify Student Data Isolation
- Create a second test student account. Confirm Student B cannot see Student A's `bookmarks`, `practice_attempts`, `cbt_attempts`, or `study_tasks`.

## 17. Verify Admin Permissions
- Try running `insert into public.user_roles (user_id, role) values (auth.uid(), 'admin')` as a logged-in student — it MUST fail with a permission/RLS error.
- Only you (in SQL Editor, after approving the Admin Auth Decision Gate) should grant your own account `'super_admin'`.

## 18. Verify Protected Question Answers
- Open browser DevTools → try querying `supabase.from('question_answer_keys').select('*')` as a student. It MUST fail with permission denied / return 0 rows!
