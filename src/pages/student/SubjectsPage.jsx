import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Bookmark, BookmarkCheck, ExternalLink, AlertCircle, Check, TriangleAlert, CircleDot } from 'lucide-react';
import { SUBJECTS } from '../../data/subjects';
import { useApp } from '../../contexts/AppContext';
import { VerificationBadge } from '../../components/ui/Badges';
import { WORKED_EXAMPLES, OFFICIAL_SYLLABUS_REFERENCES } from '../../data/workedExamples';
import { loadLearningContent } from '../../services/learningContent';

export default function SubjectsPage() {
  const { selectedSubjects, setSelectedSubjects, toggleBookmark, isBookmarked } = useApp();
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(selectedSubjects[0] || 'english-language');
  const [catalog, setCatalog] = useState(null);
  const [contentError, setContentError] = useState('');
  useEffect(() => {
    let cancelled = false;
    loadLearningContent().then((data) => { if (!cancelled && data) setCatalog(data); })
      .catch((e) => { if (!cancelled) setContentError(e.message); });
    return () => { cancelled = true; };
  }, []);
  const subjects = catalog || SUBJECTS;

  const filtered = subjects.filter(
    (s) =>
      s.name.toLowerCase().includes(query.toLowerCase()) ||
      s.category.toLowerCase().includes(query.toLowerCase())
  );
  const active = subjects.find((s) => s.id === activeId) || subjects[0];
  if (!active) return <p className="surface-card p-5">No active subjects have been published yet.</p>;

  const handleToggleSubject = (id) => {
    if (id === 'english-language') return;
    if (selectedSubjects.includes(id)) {
      setSelectedSubjects(selectedSubjects.filter((s) => s !== id));
    } else if (selectedSubjects.length < 4) {
      setSelectedSubjects([...selectedSubjects, id]);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Subjects & Syllabus Centre</h1>
        <p className="mt-1 text-sm text-[#506058]">
          All 25 UTME subjects identified for 2027. Pick <strong>Use of English + 3 electives</strong> for your CBT profile.
        </p>
      </div>
      {contentError && <p role="alert" className="text-sm text-red-700">Live content could not be loaded. Showing starter content. {contentError}</p>}

      <div className="rounded-lg border border-[#F2D59B] bg-[#FEF6E7] px-4 py-3 text-xs text-[#7C4C06] flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" />
          Starter topic notes are original MEENPrep summaries. Always download official 2027 syllabus PDFs from IBASS.
        </span>
        <a href="https://ibass.jamb.gov.ng/e-syllabus" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-bold underline">
          Open IBASS PDFs <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Subject List */}
        <div className="surface-card p-4 lg:col-span-5">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#506058]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 25 UTME subjects..."
              className="w-full rounded-lg border border-[#D7DDD9] py-2 pl-9 pr-3 text-sm"
            />
          </div>
          <p className="mt-2.5 text-[11px] font-medium text-[#506058]">
            Selected ({selectedSubjects.length}/4): click checkbox to add/remove elective
          </p>
          <div className="mt-2 max-h-[520px] space-y-1 overflow-y-auto pr-1">
            {filtered.map((s) => {
              const isSelected = selectedSubjects.includes(s.id);
              const isActive = active.id === s.id;
              return (
                <div
                  key={s.id}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                    isActive ? 'border-[#0B5D3B] bg-[#ECF7F1]' : 'border-transparent hover:bg-[#F7F8F6]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    <span className="font-mono-num text-[11px] font-bold text-[#0B5D3B]">{s.code}</span>
                    <span className="font-medium text-[#111815]">{s.name}</span>
                    {s.syllabusRevised2027 && (
                      <span className="rounded bg-[#FEF6E7] px-1.5 py-0.5 text-[9px] font-semibold text-[#8F5A0A]">
                        2027 rev.*
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleSubject(s.id)}
                    disabled={s.isCompulsory || (!isSelected && selectedSubjects.length >= 4)}
                    className={`ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded border text-xs ${
                      isSelected
                        ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                        : 'border-[#CFD7D2] bg-white text-transparent hover:border-[#0B5D3B]'
                    } disabled:opacity-60`}
                    title={s.isCompulsory ? 'Compulsory subject' : isSelected ? 'Remove from my 4' : 'Add to my 4'}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active Subject Notes */}
        <div className="space-y-4 lg:col-span-7">
          <div className="surface-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="font-mono-num text-xs font-bold text-[#0B5D3B] uppercase">{active.code} · {active.category}</span>
                <h2 className="mt-1 font-display text-2xl font-extrabold text-[#111815]">{active.name}</h2>
                <p className="mt-1 text-sm text-[#506058]">{active.description}</p>
                <a href={OFFICIAL_SYLLABUS_REFERENCES[active.id] || 'https://ibass.jamb.gov.ng/e-syllabus'} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] underline">
                  Official syllabus reference <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <Link
                to={`/dashboard/practice?subject=${active.id}`}
                className="rounded-lg bg-[#0B5D3B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#094A2F]"
              >
                Practise Subject
              </Link>
            </div>

            {active.syllabusRevised2027 && (
              <p className="mt-3 rounded-lg bg-[#FEF6E7] px-3 py-2 text-xs text-[#8F5A0A]">
                * Secondary source reports IBASS revised the 2027 syllabus PDF for this subject (Dec 2026). Check IBASS directly for exact updates.
              </p>
            )}
          </div>

          {!active.topics || active.topics.length === 0 ? (
            <div className="surface-card p-8 text-center">
              <p className="font-display text-base font-bold text-[#111815]">Topic notes not yet authored for {active.name}</p>
              <p className="mt-1 text-sm text-[#506058]">
                Rather than inventing official syllabus objectives, download the official PDF from IBASS or add verified notes via the Admin Syllabus Manager.
              </p>
              <a
                href="https://ibass.jamb.gov.ng/e-syllabus"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-[#0B5D3B] px-4 py-2 text-xs font-semibold text-[#0B5D3B]"
              >
                Download Official Syllabus on IBASS <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          ) : (
            active.topics.map((topic) => {
              const saved = isBookmarked('topic', topic.id);
              return (
                <article key={topic.id} className="surface-card p-6">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <VerificationBadge status={topic.verificationStatus} />
                      <h3 className="mt-2 font-display text-lg font-bold text-[#111815]">{topic.title}</h3>
                      <p className="mt-1 text-sm text-[#506058]">{topic.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark({ type: 'topic', id: topic.id, title: `${active.name}: ${topic.title}` })}
                      className="rounded-lg border border-[#E2E7E3] p-2 text-[#506058] hover:text-[#0B5D3B]"
                      aria-label="Bookmark topic"
                    >
                      {saved ? <BookmarkCheck className="h-4 w-4 text-[#0B5D3B]" /> : <Bookmark className="h-4 w-4" />}
                    </button>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold tracking-wider text-[#0B5D3B] uppercase">Key Points</h4>
                      <ul className="mt-2 space-y-1.5 text-sm text-[#111815]">
                        {topic.keyPoints.map((kp) => (
                          <li key={kp} className="flex gap-2"><CircleDot className="mt-1 h-3.5 w-3.5 shrink-0 text-[#6655cb]" /><span>{kp}</span></li>
                        ))}
                      </ul>
                    </div>
                    {WORKED_EXAMPLES[topic.id] && <div className="rounded-lg border border-[#E2E7E3] p-3.5">
                      <h4 className="text-xs font-bold tracking-wider text-[#0B5D3B] uppercase">Worked example</h4>
                      <p className="mt-2 text-sm text-[#111815]">{WORKED_EXAMPLES[topic.id]}</p>
                    </div>}

                    {topic.formulas?.length > 0 && (
                      <div className="rounded-lg bg-[#F7F8F6] p-3.5 border border-[#E2E7E3]">
                        <h4 className="text-xs font-bold tracking-wider text-[#111815] uppercase">Formulas / Rules</h4>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {topic.formulas.map((f) => (
                            <code key={f} className="rounded bg-white px-2.5 py-1 font-mono-num text-xs font-semibold text-[#0B5D3B] border border-[#DCE3DE]">
                              {f}
                            </code>
                          ))}
                        </div>
                      </div>
                    )}

                    {topic.commonMistakes?.length > 0 && (
                      <div className="rounded-lg bg-[#FEF6E7]/70 p-3.5 border border-[#F2D59B]">
                        <h4 className="text-xs font-bold tracking-wider text-[#8F5A0A] uppercase">Common Exam Mistakes</h4>
                        <ul className="mt-1.5 space-y-1 text-xs text-[#7C4C06]">
                          {topic.commonMistakes.map((m) => <li key={m} className="flex gap-2"><TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />{m}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
