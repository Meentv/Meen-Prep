# MEENPrep — Technical Decisions Log

| ID | Decision | Rationale | Cost |
|----|----------|-----------|------|
| TD-01 | React 19 + Vite + JavaScript + Tailwind CSS v4 | Fast builds, modern DX, matches owner specification | ₦0 |
| TD-02 | Supabase Free Tier (PostgreSQL + Auth + Private Storage + Edge Functions) | Zero upfront infrastructure cost, relational integrity, built-in RLS | ₦0 |
| TD-03 | Automatic Demo Fallback Layer in `src/services/` | Allows instant preview & testing before Supabase keys are connected, with unmistakable "Demo Mode" badges | ₦0 |
| TD-04 | Separate `question_answer_keys` Table + Server-Side Grading | Prevents inspecting network responses to cheat before submitting | ₦0 |
| TD-05 | Original MEENPrep Practice Questions as Starter Bank | Avoids copyright/licensing violations on official 2020–2026 JAMB booklets | ₦0 |
| TD-06 | Curated News (Admin-Published) | JAMB exposes no public official JSON news API | ₦0 |
