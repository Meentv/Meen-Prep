// CLEARLY LABELLED DEMONSTRATION DATA FOR THE ADMIN DASHBOARD PREVIEW ONLY.
// Real production stats will load from Supabase once schema.sql is approved & Admin Auth Decision Gate is resolved.

export const ADMIN_DEMO_USERS = [
  { id: 'demo-u1', name: 'Sample Student A', email: 'student-a@example.test', subjects: 'ENG, MTH, PHY, CHM', attempts: 0, status: 'demo_placeholder', joined: 'Demo preview' },
  { id: 'demo-u2', name: 'Sample Student B', email: 'student-b@example.test', subjects: 'ENG, LIT, GOV, CRS', attempts: 0, status: 'demo_placeholder', joined: 'Demo preview' },
];

export const ADMIN_DEMO_REPORTS = [
  { id: 'rep-1', type: 'Broken Link', entity: 'net.nbte.gov.ng', reason: 'Replaced with active digitalnbte.nbte.gov.ng register.', status: 'resolved', date: '2026-12-26' },
  { id: 'rep-2', type: 'Conflicting Info', entity: '2027 UTME Exam End Date', reason: 'Secondary sources report both 25 Mar and 26 Mar 2027 — awaiting official JAMB PDF verification.', status: 'open', date: '2026-12-26' },
  { id: 'rep-3', type: 'Licensing Review', entity: '2020–2026 Past Questions', reason: 'Do not import copyrighted collections without written licence; using Original MEENPrep questions.', status: 'in_review', date: '2026-12-26' },
];

export const ADMIN_DEMO_AUDIT = [
  { id: 'aud-1', actor: 'System Bootstrap', action: 'SCHEMA_GENERATED', entity: 'supabase/schema.sql', outcome: 'success', timestamp: '2026-12-26' },
  { id: 'aud-2', actor: 'Owner Gate', action: 'AWAITING_SCHEMA_APPROVAL', entity: 'public.*', outcome: 'pending', timestamp: '2026-12-26' },
  { id: 'aud-3', actor: 'Owner Gate', action: 'AWAITING_ADMIN_AUTH_CHOICE', entity: 'auth.user_roles', outcome: 'pending', timestamp: '2026-12-26' },
];
