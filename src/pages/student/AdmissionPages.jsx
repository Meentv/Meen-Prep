import React, { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search, Bookmark, BookmarkCheck, CheckCircle2, XCircle, Info } from 'lucide-react';
import { INSTITUTIONS, COURSE_COMBINATIONS, NIGERIAN_STATES } from '../../data/institutions';
import { NUC_TOTALS } from '../../constants/appConfig';
import { SUBJECTS } from '../../data/subjects';
import { evaluateAdmissionMatch } from '../../utils/scoring';
import { fetchInstitutions } from '../../services/meenprepService';
import { VerificationBadge } from '../../components/ui/Badges';
import { useApp } from '../../contexts/AppContext';

export function InstitutionDirectoryPage() {
  const { toggleBookmark, isBookmarked } = useApp();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All States');
  const [compareIds, setCompareIds] = useState([]);
  // Demo Mode shows the curated starter directory; once Supabase is configured the page
  // switches to published institutions rows (honest empty state if none seeded).
  const [institutions, setInstitutions] = useState(INSTITUTIONS);
  const [dataSource, setDataSource] = useState('demo');

  useEffect(() => {
    let cancelled = false;
    fetchInstitutions().then(({ data, source }) => {
      if (cancelled) return;
      if (source === 'supabase') {
        setInstitutions(data ?? []);
        setDataSource('supabase');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const types = ['All', ...Array.from(new Set(institutions.map((i) => i.type)))];

  const filtered = useMemo(() => {
    return institutions.filter((i) => {
      if (typeFilter !== 'All' && i.type !== typeFilter) return false;
      if (stateFilter !== 'All States' && i.state !== stateFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        return (
          i.name.toLowerCase().includes(q) ||
          i.shortName.toLowerCase().includes(q) ||
          (i.courses ?? []).some((c) => c.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [query, typeFilter, stateFilter, institutions]);

  const toggleCompare = (id) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const compareList = institutions.filter((i) => compareIds.includes(i.id));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Nigerian Institution Directory</h1>
        <p className="mt-1 text-sm text-[#506058]">
          {dataSource === 'supabase' ? (
            <>Showing <strong>{institutions.length} published institutions</strong> from the MEENPrep directory.</>
          ) : (
            <>Showing <strong>{institutions.length} verified starter profiles</strong>.</>
          )}{' '}
          NUC officially lists <strong>{NUC_TOTALS.total} universities</strong> ({NUC_TOTALS.federal} Federal, {NUC_TOTALS.state} State, {NUC_TOTALS.private} Private) — full nationwide import is tracked in <code>research/research-gaps.md</code>.
        </p>
      </div>

      <div className="surface-card flex flex-wrap gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#506058]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search institution or course..."
            className="w-full rounded-lg border border-[#D7DDD9] py-2 pl-9 pr-3 text-sm"
          />
        </div>
        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select value={stateFilter} onChange={(e) => setStateFilter(e.target.value)} className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
          {NIGERIAN_STATES.map((st) => <option key={st}>{st}</option>)}
        </select>
      </div>

      {compareList.length > 0 && (
        <div className="surface-card overflow-x-auto p-5 border-[#0B5D3B]/40">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-sm font-bold text-[#0B5D3B]">Side-by-Side Comparison ({compareList.length}/3)</h2>
            <button type="button" onClick={() => setCompareIds([])} className="text-xs font-semibold text-[#506058] hover:underline">Clear</button>
          </div>
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2E7E3] text-[#506058]">
                <th className="py-2 pr-3">Institution</th>
                <th className="py-2 pr-3">Type</th>
                <th className="py-2 pr-3">State</th>
                <th className="py-2 pr-3">Historical Min</th>
                <th className="py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF2EF]">
              {compareList.map((i) => (
                <tr key={i.id}>
                  <td className="py-2 pr-3 font-semibold text-[#111815]">{i.name}</td>
                  <td className="py-2 pr-3">{i.type}</td>
                  <td className="py-2 pr-3">{i.state}</td>
                  <td className="py-2 pr-3 font-mono-num">{i.minUtmeHistorical ? `${i.minUtmeHistorical.score} (${i.minUtmeHistorical.year})` : 'Check portal'}</td>
                  <td className="py-2"><VerificationBadge status={i.verificationStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {institutions.length === 0 && dataSource === 'supabase' && (
        <div className="surface-card p-8 text-center">
          <p className="font-display text-base font-bold text-[#111815]">No published institutions yet</p>
          <p className="mt-1 text-sm text-[#506058]">
            The directory is empty. Institutions are published through the Admin Institutions manager after verification.
          </p>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((inst) => (
          <article key={inst.id} className="surface-card flex flex-col p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <VerificationBadge status={inst.verificationStatus} />
                <h2 className="mt-2 font-display text-lg font-bold text-[#111815]">{inst.name}</h2>
                <p className="text-xs text-[#506058]">{inst.shortName} · {inst.type} · {inst.city}, {inst.state}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleBookmark({ type: 'institution', id: inst.id, title: `${inst.name} (${inst.shortName})` })}
                className="rounded-lg border border-[#E2E7E3] p-2 text-[#506058] hover:text-[#0B5D3B]"
              >
                {isBookmarked('institution', inst.id) ? <BookmarkCheck className="h-4 w-4 text-[#0B5D3B]" /> : <Bookmark className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-3 flex-1 text-sm text-[#506058]">{inst.screeningNote}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {inst.courses.slice(0, 4).map((c) => (
                <span key={c} className="rounded bg-[#F1F4F2] px-2 py-0.5 text-[11px] font-medium text-[#111815]">{c}</span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEF2EF] pt-3">
              <button
                type="button"
                onClick={() => toggleCompare(inst.id)}
                className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                  compareIds.includes(inst.id) ? 'border-[#0B5D3B] bg-[#ECF7F1] text-[#0B5D3B]' : 'border-[#D7DDD9] text-[#111815]'
                }`}
              >
                {compareIds.includes(inst.id) ? 'In Compare' : '+ Compare'}
              </button>
              <a href={inst.admissionPortal} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] hover:underline">
                Official Portal <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function CourseFinderPage() {
  const [query, setQuery] = useState('');
  const filtered = COURSE_COMBINATIONS.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase()) ||
    c.facultyGroup.toLowerCase().includes(query.toLowerCase())
  );
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Course & Subject Combination Finder</h1>
        <p className="mt-1 text-sm text-[#506058]">
          Reference UTME combinations — always confirm institution-specific variances on <a href="https://ibass.jamb.gov.ng/eligibility-checker" target="_blank" rel="noreferrer" className="font-semibold text-[#0B5D3B] underline">JAMB IBASS</a>.
        </p>
      </div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search course (e.g. Medicine, Law, Computer Science)..."
        className="w-full max-w-md rounded-lg border border-[#D7DDD9] bg-white px-4 py-2.5 text-sm"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((c) => (
          <div key={c.id} className="surface-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#0B5D3B] uppercase">{c.facultyGroup}</span>
              <VerificationBadge status={c.verificationStatus} />
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#111815]">{c.name}</h2>
            <p className="mt-2 text-xs font-semibold text-[#111815]">Required UTME Subjects:</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {c.utmeRequired.map((s) => (
                <span key={s} className="rounded bg-[#ECF7F1] px-2 py-0.5 text-xs font-medium text-[#0B5D3B]">{s}</span>
              ))}
              {c.utmeChoiceGroup?.length > 0 && (
                <span className="rounded bg-[#FEF6E7] px-2 py-0.5 text-xs font-medium text-[#8F5A0A]">
                  +1 of: {c.utmeChoiceGroup.join(' / ')}
                </span>
              )}
            </div>
            <p className="mt-3 text-xs text-[#506058]"><strong>O’Level baseline:</strong> {c.minCredits} credits (max {c.maxSittings} sitting{c.maxSittings > 1 ? 's' : ''}) incl. {c.oLevelRequired.join(', ')}.</p>
            <p className="mt-2 rounded bg-[#F7F8F6] p-2.5 text-[11px] text-[#506058]">{c.cautionNote}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const GRADES = ['', 'A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'];

export function AdmissionCheckerPage() {
  const { selectedSubjects } = useApp();
  const [institutionId, setInstitutionId] = useState(INSTITUTIONS[0].id);
  const [courseId, setCourseId] = useState(COURSE_COMBINATIONS[1].id);
  const [sittings, setSittings] = useState(1);
  const [utmeNames, setUtmeNames] = useState(
    selectedSubjects.map((id) => SUBJECTS.find((s) => s.id === id)?.name || '').filter(Boolean)
  );
  const [oLevels, setOLevels] = useState(Array.from({ length: 5 }, () => ({ subject: '', grade: '' })));

  const requirement = COURSE_COMBINATIONS.find((c) => c.id === courseId);
  const result = evaluateAdmissionMatch({
    requirement,
    selectedUtmeSubjects: utmeNames,
    oLevelEntries: oLevels,
    sittings,
  });

  const toggleUtmeName = (name) => {
    if (name === 'English Language') return;
    setUtmeNames((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : prev.length < 4 ? [...prev, name] : prev
    );
  };

  const updateOLevel = (idx, field, val) => {
    setOLevels((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Admission Requirements Checker</h1>
        <p className="mt-1 text-sm text-[#506058]">
          Compare your entries with a general course guideline. Institution-specific requirements may differ. Confirm them on JAMB IBASS and the institution’s official portal.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-card p-6 space-y-5 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111815]">Institution to verify</label>
              <select value={institutionId} onChange={(e) => setInstitutionId(e.target.value)} className="w-full rounded-lg border border-[#D7DDD9] py-2 pl-3 pr-8 text-sm">
                {INSTITUTIONS.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.shortName})</option>)}
              </select>
              <a className="mt-1 block text-xs text-[#0B5D3B] underline" href={INSTITUTIONS.find((i) => i.id === institutionId)?.admissionPortal} target="_blank" rel="noreferrer">Open institution portal</a>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111815]">Desired Course</label>
              <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
                {COURSE_COMBINATIONS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#111815]">Your 4 UTME Subjects ({utmeNames.length}/4)</label>
            <div className="flex flex-wrap gap-1.5">
              {SUBJECTS.map((s) => {
                const active = utmeNames.includes(s.name);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => toggleUtmeName(s.name)}
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                      active ? 'border-[#0B5D3B] bg-[#ECF7F1] text-[#0B5D3B]' : 'border-[#D7DDD9] text-[#506058]'
                    }`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#111815]">O’Level Subjects & Grades</label>
              <select value={sittings} onChange={(e) => setSittings(Number(e.target.value))} className="rounded border border-[#D7DDD9] px-2 py-1 text-xs">
                <option value={1}>1 Sitting</option>
                <option value={2}>2 Sittings</option>
              </select>
            </div>
            <div className="space-y-2">
              {oLevels.map((row, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2">
                  <select value={row.subject} onChange={(e) => updateOLevel(idx, 'subject', e.target.value)} className="col-span-8 rounded-lg border border-[#D7DDD9] px-2.5 py-1.5 text-xs">
                    <option value="">Select subject</option>
                    {SUBJECTS.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                  <select value={row.grade} onChange={(e) => updateOLevel(idx, 'grade', e.target.value)} className="col-span-4 rounded-lg border border-[#D7DDD9] px-2.5 py-1.5 text-xs">
                    {GRADES.map((g) => <option key={g} value={g}>{g || 'Grade'}</option>)}
                  </select>
                </div>
              ))}
              <button type="button" onClick={() => setOLevels((prev) => [...prev, { subject: '', grade: '' }])} className="text-xs font-semibold text-[#0B5D3B] underline">Add another subject</button>
            </div>
          </div>
        </div>

        <div className="surface-card p-6 space-y-4 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-[#111815]">Comparison Summary</h2>
          <div className={`rounded-lg border p-3 text-xs font-semibold ${
            result.summaryStatus === 'appears_aligned'
              ? 'border-[#BFE3CF] bg-[#ECF7F1] text-[#0B5D3B]'
              : 'border-[#F2D59B] bg-[#FEF6E7] text-[#8F5A0A]'
          }`}>
            {result.summaryStatus === 'appears_aligned'
              ? 'Your entered subjects & grades appear aligned with the starter guideline.'
              : 'Gaps or missing details found — review items below.'}
          </div>

          {result.satisfied.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-[#0B5D3B] uppercase">Apparently Satisfied</h3>
              <ul className="mt-1.5 space-y-1 text-xs text-[#111815]">
                {result.satisfied.map((s) => <li key={s} className="flex gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0B5D3B] mt-0.5" />{s}</li>)}
              </ul>
            </div>
          )}

          {result.notSatisfied.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-red-700 uppercase">Not Satisfied</h3>
              <ul className="mt-1.5 space-y-1 text-xs text-red-900">
                {result.notSatisfied.map((s) => <li key={s} className="flex gap-1.5"><XCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />{s}</li>)}
              </ul>
            </div>
          )}

          {result.confirmOfficially.length > 0 && (
            <div className="rounded-lg bg-[#F7F8F6] p-3 text-[11px] text-[#506058] space-y-1">
              <p className="inline-flex items-center gap-1 font-bold text-[#111815]"><Info className="h-3.5 w-3.5" /> Official Confirmation Needed</p>
              {result.confirmOfficially.map((c) => <p key={c}>{c}</p>)}
              <a href="https://ibass.jamb.gov.ng/eligibility-checker" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#0B5D3B] underline">
                Open JAMB IBASS Checker <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ResultsCentrePage() {
  const { cbtAttempts } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Results & Score Education Centre</h1>
        <p className="mt-1 text-sm text-[#506058]">
          Understand JAMB scores, national minimums, aggregates, and departmental cut-off marks.
        </p>
      </div>

      <div className="rounded-xl border border-[#BFE3CF] bg-[#ECF7F1] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-bold text-[#0B5D3B]">Check Your Official JAMB UTME Result</h2>
          <p className="mt-1 text-xs text-[#111815]">
            MEENPrep never creates fake result-checkers or asks for your JAMB credentials. Use official portals only.
          </p>
        </div>
        <a
          href="https://efacility.jamb.gov.ng/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D3B] px-4 py-2.5 text-xs font-semibold text-white"
        >
          Go to efacility.jamb.gov.ng <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {[
          ['JAMB National Minimum Score', 'Annual policy floor below which schools cannot admit (reported 2026: 150 universities, 100 polytechnics — secondary source).'],
          ['Institution-Wide Minimum', 'Each school sets its own minimum score to apply for Post-UTME screening (often higher than the national floor).'],
          ['Aggregate Admission Score', 'Weighted formula combining UTME, Post-UTME, and O’Level grades (example reported for UNILORIN 2026/2027: 50% / 30% / 20%).'],
          ['Departmental Cut-Off Mark', 'Merit/catchment/ELDS threshold for a specific course — varies annually.'],
        ].map(([t, d]) => (
          <div key={t} className="surface-card p-5">
            <h3 className="font-display text-base font-bold text-[#111815]">{t}</h3>
            <p className="mt-1.5 text-sm text-[#506058]">{d}</p>
          </div>
        ))}
      </div>

      <div className="surface-card p-5">
        <h2 className="font-display text-base font-bold text-[#111815]">Your Recent MEENPrep CBT Attempts</h2>
        {cbtAttempts.length === 0 ? (
          <p className="mt-2 text-sm text-[#506058]">No CBT attempts completed yet. Complete a timed session in the CBT Simulator.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#E2E7E3] text-[#506058]">
                  <th className="py-2 pr-3">Session</th>
                  <th className="py-2 pr-3">Date</th>
                  <th className="py-2 pr-3">Questions</th>
                  <th className="py-2 pr-3">Est. /400</th>
                  <th className="py-2">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEF2EF]">
                {cbtAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-2 pr-3 font-medium">{a.configName}</td>
                    <td className="py-2 pr-3 text-[#506058]">{new Date(a.date).toLocaleDateString()}</td>
                    <td className="py-2 pr-3 font-mono-num">{a.totalQuestions}</td>
                    <td className="py-2 pr-3 font-mono-num font-bold text-[#0B5D3B]">{a.estimatedScore400}</td>
                    <td className="py-2 font-mono-num">{a.percentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
