# MEENPrep production handover

## Working branch

Continue on `audit-and-completion`. Keep `main` intact until the owner reviews the branch. No remote push or deployment is implied by this handover.

## Product scope

- Public site — JAMB preparation guides, news, resources, FAQs, contact and clear independent-platform notices.
- Student journey — registration, onboarding, four UTME subjects, dashboard, syllabus notes, practice, timed CBT, results, bookmarks, study planner and profile.
- Admission intelligence — institution directory, course finder, comparison and informational eligibility checks with official confirmation links.
- Administration — owner-controlled access, content review and publishing, student support, reporting and activity history. Live content editors remain outstanding.

## Owner setup sequence

1. Follow `SUPABASE_SETUP.md` to create the project and configure the local application with the public project URL and publishable/anon key. Keep private credentials out of chat and source control.
2. Review the database setup with the owner before applying the schema. No live database changes have been made in this session.
3. Configure authentication redirect URLs and verify registration, confirmation, login and password recovery in the deployed environment.
4. Complete the documented grading function deployment and seed real subjects, topics, original questions and verified institution/news records.
5. Verify student workflows against the configured project, including persistence across devices and clear handling of unavailable data.
6. When the owner is ready, complete admin setup and enrollment using the existing owner-controlled process. Verify the admin workflow with the owner.
7. Deploy the reviewed branch to Vercel, check direct route refreshes and run a student acceptance session before merging to `main`.

## Remaining product work

- Replace illustrative admission rules with dated, institution-specific verified records. Show source and verification date on each record.
- Obtain official syllabus PDFs and map topics and prescribed texts to the catalogue. Keep original summaries labelled until verified.
- Expand the original practice bank across all subjects and topics. Import past questions only with appropriate permission.
- Finish live admin content editors for questions, syllabuses, institutions, news and resources. Review publishing and moderation with the owner.
- Expand automated coverage beyond pure scoring tests to student journeys, persistence, error states and responsive layouts.
- Confirm the official registration dates, fees and admission guidance before publishing each new session. See `RESEARCH_COVERAGE.md` for unresolved source conflicts.

## Local verification

Run `npm test`, `npm run lint` and `npm run build`. Passing local checks does not establish that the connected production services work. Record live acceptance results after setup.
