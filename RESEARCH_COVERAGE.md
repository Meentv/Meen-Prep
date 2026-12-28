# Research Coverage & Gaps Report

**Last Checked:** 2026-12-26 · **Parent Org:** MEEN Technologies

## Honest Coverage Snapshot

| Area | Current Verified Coverage | Target | Status |
|------|---------------------------|--------|--------|
| Official JAMB Portals & Procedures | 7 primary portals + 55019/66019 SMS + 2027 age/registration timeline | Complete | Verified |
| UTME Subject List | 25 subjects identified (SR-10; cross-check against IBASS PDFs pending) | 25 subjects | Secondary verified |
| Full Official Syllabus PDFs (Objectives & Set Texts) | 0 of 25 PDFs parsed verbatim (direct PDF download blocked/not performed in automated session) | 25 PDFs | **Gap** |
| Past Questions (2020–2026) | 0 officially licensed past questions imported | Licensed/approved bank | **Licensing Gap** |
| Original MEENPrep Practice Questions | Starter bank across core subjects (clearly labelled `Original MEENPrep Practice Question`) | Expand by subject/topic | Seeded (Starter) |
| Nigerian Universities Count (NUC) | 79 Federal, 69 State, 207 Private = **355** (`nuc.edu.ng`) | Live NUC list | Count verified |
| Detailed Institution Profiles | 12 starter profiles (mix of verified `.edu.ng` URLs & secondary data) | 355+ universities + polytechnics + COEs | **Early starter** |
| Course & Admission Requirements | Representative starter rules (flagged as illustrative/check IBASS) | Per-institution verified matrix | **Early starter** |
| NBTE Polytechnics / NCCE Colleges | Official registers identified (`digitalnbte.nbte.gov.ng`, `ncce.gov.ng`) | Full directory import | **Pending scrape/import** |
| 2027 UTME Fees & Exam Dates | ₦7,200 / ₦8,700 (₦700/₦500 verified in SR-08; full breakdown SR-09); Exam end date **conflicting** (25 vs 26 Mar 2027) | Official JAMB PDF confirmation | **Partial / Conflict** |

## Critical Gaps Explained (`research-gaps.md` summary)
1. **Copyright & Licensing for Past Questions (2020–2026):** We do not have a licence to redistribute official JAMB question booklets or third-party textbook compilations. MEENPrep strictly labels all starter questions as **`Original MEENPrep Practice Question`** until legally licensed/public-domain datasets are obtained.
2. **Direct IBASS Syllabus PDFs:** The automated environment cannot scrape authenticated/client-rendered IBASS PDF bundles reliably. Download official PDFs manually from `https://ibass.jamb.gov.ng/e-syllabus` and ingest verified topics via the Admin Syllabus Manager.
3. **Institutional Variance:** Nigerian universities set different screening formulas, O'Level sitting limits (1 vs 2 sittings), and departmental cut-off marks each session. Never claim MEENPrep's checker is an official admission decision.
4. **Live Automated News Feed:** JAMB does not expose a public official JSON news API. News updates are manually curated by verified admins with source URLs and verification dates.
