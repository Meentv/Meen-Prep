import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, RotateCcw, Flag } from 'lucide-react';
import { QUESTIONS } from '../../data/questions';
import { SUBJECTS_MAP } from '../../data/subjects';
import { QuestionOriginBadge } from '../../components/ui/Badges';
import { useApp } from '../../contexts/AppContext';

export default function PracticeEnginePage() {
  const [params] = useSearchParams();
  const initialSubject = params.get('subject') || 'all';
  const { recordPracticeAnswer, toggleBookmark, isBookmarked, submitFeedback } = useApp();

  const [subjectFilter, setSubjectFilter] = useState(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);

  const availableSubjects = useMemo(
    () => Array.from(new Set(QUESTIONS.map((q) => q.subjectId))),
    []
  );

  const filtered = useMemo(() => {
    return QUESTIONS.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [subjectFilter, difficultyFilter]);

  const current = filtered[idx] || filtered[0];

  const handleCheck = () => {
    if (!selected || !current) return;
    setRevealed(true);
    recordPracticeAnswer({
      questionId: current.id,
      subjectId: current.subjectId,
      isCorrect: selected === current.correctAnswer,
    });
  };

  const handleMove = (nextIdx) => {
    setIdx(nextIdx);
    setSelected(null);
    setRevealed(false);
  };

  const handleResetFilters = (sub, diff) => {
    setSubjectFilter(sub);
    setDifficultyFilter(diff);
    setIdx(0);
    setSelected(null);
    setRevealed(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Question Practice Engine</h1>
        <p className="mt-1 text-sm text-[#506058]">
          Starter bank contains {QUESTIONS.length} original MEENPrep practice questions. In production Supabase mode, answer keys stay locked server-side until submission.
        </p>
      </div>

      {/* Filters */}
      <div className="surface-card flex flex-wrap items-center gap-3 p-4">
        <select
          value={subjectFilter}
          onChange={(e) => handleResetFilters(e.target.value, difficultyFilter)}
          className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
          aria-label="Filter by subject"
        >
          <option value="all">All Subjects ({QUESTIONS.length})</option>
          {availableSubjects.map((sid) => (
            <option key={sid} value={sid}>{SUBJECTS_MAP[sid]?.name || sid}</option>
          ))}
        </select>

        <select
          value={difficultyFilter}
          onChange={(e) => handleResetFilters(subjectFilter, e.target.value)}
          className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
          aria-label="Filter by difficulty"
        >
          <option value="all">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <span className="ml-auto font-mono-num text-xs font-semibold text-[#506058]">
          {filtered.length > 0 ? `Question ${idx + 1} of ${filtered.length}` : '0 matching'}
        </span>
      </div>

      {!current ? (
        <div className="surface-card p-10 text-center text-sm text-[#506058]">
          No questions match these filters.
        </div>
      ) : (
        <div className="surface-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#F1F4F2] px-2.5 py-0.5 text-xs font-semibold text-[#111815]">
                {SUBJECTS_MAP[current.subjectId]?.name}
              </span>
              <span className="text-xs text-[#506058]">{current.topicTitle}</span>
              <span className="rounded border border-[#E2E7E3] px-2 py-0.5 text-[11px] font-medium capitalize text-[#506058]">
                {current.difficulty}
              </span>
              <QuestionOriginBadge origin={current.origin} />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => toggleBookmark({ type: 'question', id: current.id, title: current.questionText.slice(0, 75) })}
                className="rounded-lg border border-[#E2E7E3] p-2 text-[#506058] hover:text-[#0B5D3B]"
                aria-label="Bookmark question"
              >
                {isBookmarked('question', current.id) ? <BookmarkCheck className="h-4 w-4 text-[#0B5D3B]" /> : <Bookmark className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => submitFeedback({ category: 'Incorrect Question Report', message: `Reported question ${current.id}` })}
                className="rounded-lg border border-[#E2E7E3] p-2 text-[#506058] hover:text-amber-700"
                title="Report an issue with this question"
              >
                <Flag className="h-4 w-4" />
              </button>
            </div>
          </div>

          <h2 className="mt-5 font-display text-lg font-bold leading-snug text-[#111815]">
            {current.questionText}
          </h2>

          <div className="mt-6 space-y-2.5">
            {current.options.map((opt) => {
              const isPicked = selected === opt.label;
              const isRight = revealed && opt.label === current.correctAnswer;
              const isWrongPick = revealed && isPicked && opt.label !== current.correctAnswer;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={revealed}
                  onClick={() => setSelected(opt.label)}
                  className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                    isRight
                      ? 'border-[#0B5D3B] bg-[#ECF7F1] text-[#0B5D3B] font-semibold'
                      : isWrongPick
                      ? 'border-red-400 bg-red-50 text-red-900'
                      : isPicked
                      ? 'border-[#0B5D3B] bg-[#ECF7F1]/50 text-[#111815] font-medium'
                      : 'border-[#DCE3DE] bg-white hover:bg-[#F7F8F6]'
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-current/25 font-mono-num text-xs font-bold">
                    {opt.label}
                  </span>
                  <span>{opt.text}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div className={`mt-6 rounded-lg border p-4 text-sm ${
              selected === current.correctAnswer
                ? 'border-[#BFE3CF] bg-[#ECF7F1] text-[#0B5D3B]'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}>
              <p className="font-bold">
                {selected === current.correctAnswer
                  ? 'Correct!'
                  : `Incorrect — the right option is ${current.correctAnswer}.`}
              </p>
              <p className="mt-1.5 text-[#111815]">{current.explanation}</p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EEF2EF] pt-5">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => handleMove(idx - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D7DDD9] px-3.5 py-2 text-xs font-semibold text-[#111815] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            <div className="flex gap-2">
              {revealed ? (
                <button
                  type="button"
                  onClick={() => { setSelected(null); setRevealed(false); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D7DDD9] px-4 py-2 text-xs font-semibold text-[#111815]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Retry
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!selected}
                  onClick={handleCheck}
                  className="rounded-lg bg-[#0B5D3B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#094A2F] disabled:opacity-40"
                >
                  Check Answer
                </button>
              )}
            </div>

            <button
              type="button"
              disabled={idx >= filtered.length - 1}
              onClick={() => handleMove(idx + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#D7DDD9] px-3.5 py-2 text-xs font-semibold text-[#111815] disabled:opacity-40"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
