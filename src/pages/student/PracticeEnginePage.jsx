import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, RotateCcw, Flag, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { QUESTIONS } from '../../data/questions';
import { SUBJECTS_MAP } from '../../data/subjects';
import { QuestionOriginBadge } from '../../components/ui/Badges';
import { useApp } from '../../contexts/AppContext';
import {
  fetchPublishedQuestions,
  fetchSubjects,
  createPracticeAttempt,
  submitPracticeAnswerServer,
  completePracticeAttempt,
} from '../../services/meenprepService';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Demo subject slugs (e.g. ?subject=physics) never map to DB uuids — treat them as 'all' in server mode.
const isDbSubjectId = (value) => value !== 'all' && UUID_RE.test(value);

export default function PracticeEnginePage() {
  const [params] = useSearchParams();
  const initialSubject = params.get('subject') || 'all';
  const { recordPracticeAnswer, toggleBookmark, isBookmarked, submitFeedback, notify, user, isSupabaseConfigured } = useApp();

  // Server mode: Supabase configured AND a real (non-demo) account is signed in.
  // Demo Mode keeps the original local question bank with embedded keys.
  const serverMode = Boolean(isSupabaseConfigured && user && !user.isDemo);

  const [subjectFilter, setSubjectFilter] = useState(initialSubject);
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [reveal, setReveal] = useState(null); // { isCorrect, correctLabel, explanation }
  const [checking, setChecking] = useState(false);

  const [serverSubjects, setServerSubjects] = useState([]);
  const [serverQuestions, setServerQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [serverLoading, setServerLoading] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [review, setReview] = useState(null); // complete_practice_attempt result

  useEffect(() => {
    if (!serverMode) return;
    let cancelled = false;
    setServerLoading(true);
    setServerError(null);
    setReview(null);
    (async () => {
      try {
        const subjectId = isDbSubjectId(subjectFilter) ? subjectFilter : null;
        const [subjectsRes, questionsRes] = await Promise.all([
          fetchSubjects(),
          fetchPublishedQuestions(subjectId),
        ]);
        if (cancelled) return;
        const questions = questionsRes.data ?? [];
        if (questions.length === 0) {
          setServerSubjects(subjectsRes.data ?? []);
          setServerQuestions([]);
          setAttemptId(null);
          return;
        }
        const id = await createPracticeAttempt({
          subjectId,
          questionIds: questions.map((q) => q.id),
        });
        if (cancelled) return;
        setServerSubjects(subjectsRes.data ?? []);
        setServerQuestions(questions);
        setAttemptId(id);
      } catch (err) {
        if (!cancelled) setServerError(err.message || String(err));
      } finally {
        if (!cancelled) setServerLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [serverMode, subjectFilter]);

  const baseQuestions = serverMode ? serverQuestions : QUESTIONS;

  const availableSubjects = useMemo(() => {
    if (serverMode) return serverSubjects.map((s) => ({ id: s.id, name: s.name }));
    return Array.from(new Set(QUESTIONS.map((q) => q.subjectId))).map((sid) => ({
      id: sid,
      name: SUBJECTS_MAP[sid]?.name || sid,
    }));
  }, [serverMode, serverSubjects]);

  const filtered = useMemo(() => {
    return baseQuestions.filter((q) => {
      if (!serverMode && subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [baseQuestions, serverMode, subjectFilter, difficultyFilter]);

  const current = filtered[idx] || filtered[0];

  const handleCheck = async () => {
    if (!selected || !current) return;
    if (!serverMode) {
      setReveal({
        isCorrect: selected === current.correctAnswer,
        correctLabel: current.correctAnswer,
        explanation: current.explanation || '',
      });
      recordPracticeAnswer({
        questionId: current.id,
        subjectId: current.subjectId,
        isCorrect: selected === current.correctAnswer,
      });
      return;
    }
    setChecking(true);
    try {
      const res = await submitPracticeAnswerServer(attemptId, current.id, selected);
      setReveal({
        isCorrect: res.is_correct,
        correctLabel: res.correct_label,
        explanation: res.explanation || '',
      });
      if (res.is_correct !== null) {
        recordPracticeAnswer({
          questionId: current.id,
          subjectId: current.subjectId,
          isCorrect: res.is_correct,
        });
      }
    } catch (err) {
      notify(err.message || 'Server grading failed — answer not recorded.', 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleFinish = async () => {
    if (!attemptId) return;
    setChecking(true);
    try {
      const res = await completePracticeAttempt(attemptId);
      setReview(res);
      notify(`Set finished — ${res.correct_count} of ${res.total_questions} correct.`);
    } catch (err) {
      notify(err.message || 'Could not finish the set.', 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleMove = (nextIdx) => {
    setIdx(nextIdx);
    setSelected(null);
    setReveal(null);
  };

  const handleResetFilters = (sub, diff) => {
    setSubjectFilter(sub);
    setDifficultyFilter(diff);
    setIdx(0);
    setSelected(null);
    setReveal(null);
  };

  const hasCorrectLabel = reveal?.correctLabel != null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Question Practice Engine</h1>
        <p className="mt-1 text-sm text-[#506058]">
          {serverMode
            ? 'Serving published questions from the MEENPrep question bank. Answer keys stay locked server-side until you finish the set.'
            : `Starter bank contains ${QUESTIONS.length} original MEENPrep practice questions. In production Supabase mode, answer keys stay locked server-side until submission.`}
        </p>
      </div>

      {/* Filters */}
      <div className="surface-card flex flex-wrap items-center gap-3 p-4">
        <select
          value={serverMode && !isDbSubjectId(subjectFilter) ? 'all' : subjectFilter}
          onChange={(e) => handleResetFilters(e.target.value, difficultyFilter)}
          className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
          aria-label="Filter by subject"
        >
          <option value="all">All Subjects ({baseQuestions.length})</option>
          {availableSubjects.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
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

      {serverMode && serverLoading && (
        <div className="surface-card flex items-center justify-center gap-2 p-10 text-sm text-[#506058]">
          <Loader2 className="h-4 w-4 animate-spin" /> Loading published questions…
        </div>
      )}

      {serverMode && serverError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          <p className="font-bold">Could not start server-tracked practice.</p>
          <p className="mt-1">{serverError} — check that the schema is applied and you are signed in.</p>
        </div>
      )}

      {serverMode && !serverLoading && !serverError && serverQuestions.length === 0 && (
        <div className="surface-card p-10 text-center text-sm text-[#506058]">
          No published questions yet in the database for this subject.
        </div>
      )}

      {!current && !serverLoading ? (
        <div className="surface-card p-10 text-center text-sm text-[#506058]">
          No questions match these filters.
        </div>
      ) : current ? (
        <div className="surface-card p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#F1F4F2] px-2.5 py-0.5 text-xs font-semibold text-[#111815]">
                {serverMode
                  ? (serverSubjects.find((s) => s.id === current.subjectId)?.name || 'Subject')
                  : SUBJECTS_MAP[current.subjectId]?.name}
              </span>
              {current.topicTitle && <span className="text-xs text-[#506058]">{current.topicTitle}</span>}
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

          {current.passageText && (
            <p className="mt-4 rounded-lg bg-[#F7F8F6] p-4 text-sm text-[#111815]">{current.passageText}</p>
          )}

          <h2 className="mt-5 font-display text-lg font-bold leading-snug text-[#111815]">
            {current.questionText}
          </h2>

          <div className="mt-6 space-y-2.5">
            {current.options.map((opt) => {
              const isPicked = selected === opt.label;
              const isRight = hasCorrectLabel && opt.label === reveal.correctLabel;
              const isWrongPick = hasCorrectLabel && isPicked && opt.label !== reveal.correctLabel;
              return (
                <button
                  key={opt.label}
                  type="button"
                  disabled={!!reveal || checking}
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

          {reveal && (
            <div className={`mt-6 rounded-lg border p-4 text-sm ${
              reveal.isCorrect === false
                ? 'border-red-200 bg-red-50 text-red-900'
                : reveal.isCorrect === true
                ? 'border-[#BFE3CF] bg-[#ECF7F1] text-[#0B5D3B]'
                : 'border-[#F2D59B] bg-[#FEF6E7] text-[#7C4C06]'
            }`}>
              {hasCorrectLabel ? (
                <>
                  <p className="font-bold">
                    {reveal.isCorrect ? 'Correct!' : `Incorrect — the right option is ${reveal.correctLabel}.`}
                  </p>
                  {reveal.explanation && <p className="mt-1.5 text-[#111815]">{reveal.explanation}</p>}
                </>
              ) : reveal.isCorrect !== null ? (
                <>
                  <p className="font-bold">{reveal.isCorrect ? 'Correct!' : 'Incorrect.'}</p>
                  {reveal.explanation && <p className="mt-1.5 text-[#111815]">{reveal.explanation}</p>}
                  <p className="mt-1.5 text-xs">Full review (with the correct options) unlocks when you finish this set.</p>
                </>
              ) : (
                <p className="font-bold">
                  Answer recorded. Instant feedback appears the first time you answer each question — finish the set to review everything.
                </p>
              )}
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
              {reveal ? (
                <button
                  type="button"
                  onClick={() => { setSelected(null); setReveal(null); }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#D7DDD9] px-4 py-2 text-xs font-semibold text-[#111815]"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Retry
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!selected || checking}
                  onClick={handleCheck}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0B5D3B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#094A2F] disabled:opacity-40"
                >
                  {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Check Answer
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

          {serverMode && attemptId && !review && (
            <div className="mt-5 border-t border-[#EEF2EF] pt-4 text-right">
              <button
                type="button"
                onClick={handleFinish}
                disabled={checking}
                className="inline-flex items-center gap-2 rounded-lg border border-[#0B5D3B] px-4 py-2 text-xs font-semibold text-[#0B5D3B] hover:bg-[#ECF7F1] disabled:opacity-40"
              >
                {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Finish Set & Review
              </button>
            </div>
          )}
        </div>
      ) : null}

      {review && (
        <div className="surface-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-[#111815]">Set Review</h2>
            <span className="rounded-lg bg-[#ECF7F1] px-3 py-1 font-mono-num text-sm font-bold text-[#0B5D3B]">
              {review.correct_count}/{review.total_questions} · {review.score_percent}%
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {(review.review ?? []).map((item) => {
              const q = serverQuestions.find((sq) => sq.id === item.question_id);
              return (
                <div key={item.question_id} className="rounded-lg border border-[#E2E7E3] p-3.5">
                  <p className="text-sm font-semibold text-[#111815]">{q?.questionText || 'Question'}</p>
                  <p className="mt-1 text-xs text-[#506058]">
                    Your answer: <strong>{item.selected_label || '—'}</strong> · Correct: <strong>{item.correct_label}</strong>{' '}
                    <span className={'inline-flex items-center gap-1 ' + (item.is_correct ? 'text-[#0B5D3B] font-bold' : 'text-red-700 font-bold')}>
                      {item.is_correct ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />} {item.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </p>
                  {item.explanation && <p className="mt-1.5 text-xs text-[#506058]">{item.explanation}</p>}
                </div>
              );
            })}
            {(review.review ?? []).length === 0 && (
              <p className="text-sm text-[#506058]">No answered questions to review.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
