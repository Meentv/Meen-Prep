# MEENPrep — by MEEN Technologies

**Nigerian JAMB UTME Preparation & University Admission Intelligence Platform**

## Tech Stack (₦0 Free-Tier Starter)
- **Frontend:** React 19, Vite, JavaScript, Tailwind CSS v4, React Router, Lucide React
- **Backend:** Supabase (PostgreSQL, Auth, Private Storage, Edge Functions) — **Schema awaiting owner approval**
- **Hosting:** GitHub + Vercel

## Quick Start
```bash
npm install
npm run dev      # Start locally in Demo Mode (no Supabase keys needed yet)
npm test         # Run CBT timer, scoring & admission matcher unit tests
npm run lint     # Run oxlint checks
npm run build    # Build production bundle into dist/
```

## Key Documents (Read in Order)
1. [MEENPREP_PROGRESS.md](./MEENPREP_PROGRESS.md) — Milestone tracker & next steps
2. [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) — 18-step beginner-friendly Supabase guide
3. [SECURITY_NOTES.md](./SECURITY_NOTES.md) — Security architecture & **Admin Auth Decision Gate**
4. [RESEARCH_COVERAGE.md](./RESEARCH_COVERAGE.md) — Honest verified vs. pending research snapshot
5. [research/README.md](./research/README.md) — 18 research documents & source register
6. [supabase/schema.sql](./supabase/schema.sql) — Complete reviewed PostgreSQL schema (DO NOT run until approved)
7. [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) — GitHub + Vercel + Supabase deployment

## Important Notices
- **Not affiliated with JAMB.** MEENPrep never asks for your JAMB password, NIN, or Profile Code.
- **No fabricated data.** Starter questions are labelled *Original MEENPrep Practice Questions* (no pirated 2020–2026 booklets).
- **Approval Gates Active:** `supabase/schema.sql` has NOT been executed, and production Admin Authentication awaits owner selection (`Option A`, `B`, or `C`).
