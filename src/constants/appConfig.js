export const APP_NAME = 'MEENPrep';
export const PARENT_ORG = 'MEEN Technologies';
export const CURRENT_ADMISSION_CYCLE = '2027/2028';
export const LAST_RESEARCH_CHECK = '2026-12-26';

export const OFFICIAL_PORTALS = [
  {
    id: 'jamb-main',
    label: 'JAMB Official Website',
    url: 'https://www.jamb.gov.ng/',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Official announcements, brochures, matriculation list, and bulletins.',
  },
  {
    id: 'jamb-efacility',
    label: 'JAMB e-Facility & CAPS',
    url: 'https://efacility.jamb.gov.ng/',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Check real UTME results, CAPS admission status, and print slips.',
  },
  {
    id: 'jamb-ibass',
    label: 'JAMB IBASS (Syllabus & Brochure)',
    url: 'https://ibass.jamb.gov.ng/',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Official UTME syllabus PDFs and institution brochure.',
  },
  {
    id: 'jamb-eligibility',
    label: 'IBASS Eligibility Checker',
    url: 'https://eligibility.jamb.gov.ng/',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Official UTME and Direct Entry eligibility check.',
  },
  {
    id: 'jamb-prereg',
    label: 'JAMB Pre-Registration Portal',
    url: 'https://prereg.jamb.gov.ng/',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Start 2027 UTME pre-registration before biometric capture at a CBT centre.',
  },
  {
    id: 'jamb-centres',
    label: 'Accredited CBT Centres',
    url: 'https://centres.jamb.gov.ng/public.php',
    org: 'JAMB',
    status: 'officially_verified',
    description: 'Official directory of JAMB-approved registration and exam centres.',
  },
  {
    id: 'nuc',
    label: 'National Universities Commission',
    url: 'https://www.nuc.edu.ng/',
    org: 'NUC',
    status: 'government_verified',
    description: '355 approved universities (79 Federal, 69 State, 207 Private as checked Dec 2026).',
  },
  {
    id: 'nbte',
    label: 'NBTE Polytechnic Register',
    url: 'https://www.digitalnbte.nbte.gov.ng/Public/Institutions?type=polytechnic',
    org: 'NBTE',
    status: 'government_verified',
    description: 'Official public register of approved polytechnics and TVET programmes.',
  },
  {
    id: 'ncce',
    label: 'NCCE Accredited Colleges',
    url: 'https://ncce.gov.ng/AccreditedColleges',
    org: 'NCCE',
    status: 'government_verified',
    description: 'Official register of accredited Colleges of Education.',
  },
  {
    id: 'fme',
    label: 'Federal Ministry of Education',
    url: 'https://education.gov.ng/',
    org: 'FME',
    status: 'government_verified',
    description: 'National education policies, circulars, and rankings.',
  },
];

export const VERIFICATION_META = {
  officially_verified: {
    label: 'Officially Verified',
    className: 'bg-[#ECF7F1] text-[#0B5D3B] border-[#BFE3CF]',
  },
  government_verified: {
    label: 'Government Verified',
    className: 'bg-[#EBF4FA] text-[#145374] border-[#C1DDF0]',
  },
  institution_verified: {
    label: 'Institution Verified',
    className: 'bg-[#EEF5F2] text-[#1D5B47] border-[#C5DDD3]',
  },
  secondary_source_only: {
    label: 'Secondary Source',
    className: 'bg-[#FEF6E7] text-[#8F5A0A] border-[#F2D59B]',
  },
  conflicting: {
    label: 'Conflicting Info',
    className: 'bg-[#FDECEC] text-[#9A2525] border-[#F2C2C2]',
  },
  outdated: {
    label: 'Historical / Outdated',
    className: 'bg-[#F3F4F3] text-[#4E5A54] border-[#D7DDD9]',
  },
  unverified: {
    label: 'Awaiting Verification',
    className: 'bg-[#F3F4F3] text-[#4E5A54] border-[#D7DDD9]',
  },
};

export const EXAM_CONFIGS = {
  standard: {
    id: 'jamb-utme-standard',
    name: 'Full UTME Format (180 Questions · 120 Mins)',
    durationMinutes: 120,
    englishCount: 60,
    electiveCount: 40,
    totalMarks: 400,
    note: 'Matches reported JAMB UTME structure (English 60 + 3 electives × 40). Starter bank scales proportionally when fewer questions are available.',
  },
  quick: {
    id: 'quick-drill',
    name: 'Quick CBT Drill (Up to 20 Questions · 15 Mins)',
    durationMinutes: 15,
    englishCount: 5,
    electiveCount: 5,
    totalMarks: 400,
    note: 'Fast timed practice session using currently available original MEENPrep questions.',
  },
  focused: {
    id: 'focused-mock',
    name: 'Focused Subject Mock (Up to 40 Questions · 30 Mins)',
    durationMinutes: 30,
    englishCount: 10,
    electiveCount: 10,
    totalMarks: 400,
    note: 'Balanced mini-mock across your 4 chosen UTME subjects.',
  },
};

export const NUC_TOTALS = {
  federal: 79,
  state: 69,
  private: 207,
  total: 355,
  checkedDate: '2026-12-26',
  sourceUrl: 'https://www.nuc.edu.ng/',
};

export const UTME_2027_TIMELINE = [
  { label: 'e-PIN Vending Opens', date: '3 Dec 2026', status: 'officially_verified' },
  { label: 'Registration Opens', date: '7 Dec 2026', status: 'officially_verified' },
  { label: 'e-PIN Vending Closes', date: '15 Jan 2027', status: 'officially_verified' },
  { label: 'Registration Closes', date: '17 Jan 2027', status: 'officially_verified' },
  { label: 'Optional Mock UTME', date: '20 Feb 2027 (reported)', status: 'secondary_source_only' },
  { label: 'Main UTME Exam', date: '15–25/26 Mar 2027 (verify)', status: 'conflicting' },
];
