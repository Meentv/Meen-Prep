import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Clock, Flag, CheckCircle2, AlertTriangle, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { EXAM_CONFIGS } from '../../constants/appConfig';
import { QUESTIONS } from '../../data/questions';
import { SUBJECTS_MAP } from '../../data/subjects';
import { formatTimeRemaining, gradeCbtAttempt } from '../../utils/scoring';
import { useApp } from '../../contexts/AppContext';
import { QuestionOriginBadge } from '../../components/ui/Badges';

export default function CbtSimulatorPage() {
  const { selectedSubjects, recordCbtAttempt } = useApp();

  const [phase, setPhase] = useState('setup'); // setup | exam | result
  const [configKey, setConfigKey] = useState('quick');
  const [examQuestions, setExamQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [result, setResult] = useState(null);

  const activeConfig = EXAM_CONFIGS[configKey];

  const availablePool = useMemo(() => {
    const matching = QUESTIONS.filter((q) => selectedSubjects.includes(q.subjectId));
    return matching.length > 0 ? matching : QUESTIONS;
  }, [selectedSubjects]);

  const submitExam = useCallback(
    (reason = 'manual') => {
      const graded = gradeCbtAttempt(examQuestions, answers, SUBJECTS_MAP);
      const record = {
        id: `cbt-${Date.now()}`,
        date: new Date().toISOString(),
        configName: activeConfig.name,
        reason,
        ...graded,
      };
      setResult(record);
      recordCbtAttempt({
        id: record.id,
        date: record.date,
        configName: record.configName,
        totalQuestions: record.totalQuestions,
        estimatedScore400: record.estimatedScore400,
        percentage: record.percentage,
      });
      setConfirmOpen(false);
      setPhase('result');
    },
    [examQuestions, answers, activeConfig.name, recordCbtAttempt]
  );

  // Countdown timer with automatic submission on expiry
  useEffect(() => {
    if (phase !== 'exam') return;
    const timer = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timer);
          setTimeout(() => submitExam('expired'), 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, submitExam]);

  // Keyboard shortcuts during exam: A/B/C/D, P/N, F
  useEffect(() => {
    if (phase !== 'exam' || confirmOpen) return;
    const onKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const key = e.key.toUpperCase();
      const q = examQuestions[currentIdx];
      if (!q) return;
      if (['A', 'B', 'C', 'D'].includes(key)) {
        setAnswers((prev) => ({ ...prev, [q.id]: key }));
      } else if (key === 'N' || e.key === 'ArrowRight') {
        setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1));
      } else if (key === 'P' || e.key === 'ArrowLeft') {
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (key === 'F') {
        setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, confirmOpen, currentIdx, examQuestions]);

  const targetCap = configKey === 'quick' ? 16 : configKey === 'focused' ? 24 : availablePool.length;

  const startExam = () => {
    // Round-robin across selected subjects so all 4 chosen subjects appear in Quick/Focused drills
    const groups = selectedSubjects
      .map((sid) => availablePool.filter((q) => q.subjectId === sid))
      .filter((g) => g.length > 0);
    const activeGroups = groups.length > 0 ? groups : [availablePool];
    const picked = [];
    let round = 0;
    while (picked.length < Math.min(targetCap, availablePool.length)) {
      let addedAny = false;
      for (const g of activeGroups) {
        if (round < g.length && picked.length < targetCap) {
          picked.push(g[round]);
          addedAny = true;
        }
      }
      if (!addedAny) break;
      round += 1;
    }
    setExamQuestions(picked);
    setAnswers({});
    setFlagged({});
    setCurrentIdx(0);
    setSecondsLeft(activeConfig.durationMinutes * 60);
    setResult(null);
    setPhase('exam');
  };

  if (phase === 'setup') {
    const actualSessionCount = Math.min(targetCap, availablePool.length);
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111815]">CBT Examination Simulator</h1>
          <p className="mt-1 text-sm text-[#506058]">
            Distraction-free exam console supporting countdown timer, flagging, keyboard shortcuts (<code>A–D</code>, <code>N/P</code>, <code>F</code>), and auto-submit.
          </p>
        </div>

        <div className="surface-card p-6 space-y-5">
          <div>
            <h2 className="text-sm font-bold text-[#111815]">1. Choose Session Mode</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {Object.entries(EXAM_CONFIGS).map(([key, cfg]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setConfigKey(key)}
                  className={`rounded-lg border p-3.5 text-left transition ${
                    configKey === key ? 'border-[#0B5D3B] bg-[#ECF7F1]' : 'border-[#DCE3DE] hover:bg-[#F7F8F6]'
                  }`}
                >
                  <p className="text-xs font-bold text-[#111815]">{cfg.name.split(' (')[0]}</p>
                  <p className="mt-1 font-mono-num text-[11px] text-[#0B5D3B]">{cfg.durationMinutes} mins</p>
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#506058]">{activeConfig.note}</p>
          </div>

          <div className="rounded-lg bg-[#F7F8F6] p-4 text-xs text-[#506058] space-y-1.5 border border-[#E2E7E3]">
            <p className="font-semibold text-[#111815]">Instructions & Honest Scope Notice</p>
            <p>• This session serves <strong>{actualSessionCount}</strong> balanced questions (drawn from {availablePool.length} available Original MEENPrep questions across your selected subjects).</p>
            <p>• Submitting ends the exam immediately; the timer auto-submits at <code>00:00</code>.</p>
            <p>• The /400 score estimate uses equal subject weighting and is NOT JAMB’s proprietary psychometric scaling.</p>
          </div>

          <button
            type="button"
            onClick={startExam}
            className="w-full rounded-lg bg-[#0B5D3B] py-3 text-sm font-bold text-white hover:bg-[#094A2F]"
          >
            Start Timed CBT Examination
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'exam') {
    const q = examQuestions[currentIdx];
    const answeredCount = Object.keys(answers).length;
    const isLowTime = secondsLeft < 120;

    return (
      <div className="space-y-4">
        {/* Focus Header Bar */}
        <div className="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div>
            <p className="text-xs font-bold text-[#0B5D3B]">{SUBJECTS_MAP[q.subjectId]?.name}</p>
            <p className="text-xs text-[#506058]">
              Question {currentIdx + 1} of {examQuestions.length} · Answered {answeredCount}/{examQuestions.length}
            </p>
          </div>

          <div className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono-num text-sm font-bold ${
            isLowTime ? 'border-red-300 bg-red-50 text-red-800' : 'border-[#BFE3CF] bg-[#ECF7F1] text-[#0B5D3B]'
          }`}>
            <Clock className="h-4 w-4" />
            {formatTimeRemaining(secondsLeft)}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="rounded-lg bg-[#111815] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2a332f]"
          >
            Submit Exam
          </button>
        </div>

        <div className="grid gap-5 lg:grid-cols-12">
          {/* Active Question Panel */}
          <div className="surface-card p-6 lg:col-span-8">
            <div className="flex items-center justify-between gap-2">
              <QuestionOriginBadge origin={q.origin} />
              <button
                type="button"
                onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1 text-xs font-semibold ${
                  flagged[q.id]
                    ? 'border-amber-300 bg-amber-50 text-amber-800'
                    : 'border-[#E2E7E3] text-[#506058] hover:text-[#111815]'
                }`}
              >
                <Flag className="h-3.5 w-3.5" /> {flagged[q.id] ? 'Flagged' : 'Flag for review'}
              </button>
            </div>

            <h2 className="mt-5 font-display text-lg font-bold text-[#111815]">{q.questionText}</h2>

            <div className="mt-5 space-y-2.5">
              {q.options.map((opt) => {
                const active = answers[q.id] === opt.label;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.label }))}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition ${
                      active
                        ? 'border-[#0B5D3B] bg-[#ECF7F1] font-semibold text-[#0B5D3B]'
                        : 'border-[#DCE3DE] bg-white hover:bg-[#F7F8F6]'
                    }`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-current/25 font-mono-num text-xs font-bold">
                      {opt.label}
                    </span>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[#EEF2EF] pt-4">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => i - 1)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D7DDD9] px-3.5 py-2 text-xs font-semibold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Prev (P)
              </button>
              <button
                type="button"
                disabled={currentIdx >= examQuestions.length - 1}
                onClick={() => setCurrentIdx((i) => i + 1)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0B5D3B] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
              >
                Next (N) <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Question Navigator Grid */}
          <div className="surface-card p-5 lg:col-span-4">
            <h3 className="text-xs font-bold tracking-wider text-[#111815] uppercase">Question Palette</h3>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {examQuestions.map((item, i) => {
                const isCurr = i === currentIdx;
                const isAns = !!answers[item.id];
                const isFlag = !!flagged[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIdx(i)}
                    className={`relative h-9 rounded-md border font-mono-num text-xs font-bold transition ${
                      isCurr
                        ? 'border-[#111815] ring-2 ring-[#0B5D3B]/30'
                        : 'border-[#D7DDD9]'
                    } ${
                      isAns ? 'bg-[#0B5D3B] text-white border-[#0B5D3B]' : 'bg-white text-[#111815]'
                    }`}
                  >
                    {i + 1}
                    {isFlag && <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 border border-white" />}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-[11px] text-[#506058]">
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-[#0B5D3B]" /> Answered</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded border border-[#D7DDD9] bg-white" /> Unanswered</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded-full bg-amber-500" /> Flagged</span>
            </div>
          </div>
        </div>

        {/* Confirmation Modal */}
        {confirmOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
                <h3 className="font-display text-lg font-bold text-[#111815]">Submit Examination?</h3>
              </div>
              <p className="mt-2 text-sm text-[#506058]">
                You answered <strong>{answeredCount}</strong> of <strong>{examQuestions.length}</strong> questions. Unanswered items will be scored 0.
              </p>
              <div className="mt-5 flex gap-2 justify-end">
                <button type="button" onClick={() => setConfirmOpen(false)} className="rounded-lg border border-[#D7DDD9] px-4 py-2 text-xs font-semibold">
                  Continue Exam
                </button>
                <button type="button" onClick={() => submitExam('manual')} className="rounded-lg bg-[#0B5D3B] px-4 py-2 text-xs font-semibold text-white">
                  Confirm Submit
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // RESULTS PHASE
  return (
    <div className="space-y-6">
      <div className="surface-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B5D3B] uppercase">
              <CheckCircle2 className="h-4 w-4" />
              {result.reason === 'expired' ? 'Auto-Submitted (Time Expired)' : 'Exam Submitted'}
            </span>
            <h1 className="mt-2 font-display text-3xl font-extrabold text-[#111815]">
              Estimated Score: <span className="font-mono-num text-[#0B5D3B]">{result.estimatedScore400}</span> / 400
            </h1>
            <p className="mt-1 text-sm text-[#506058]">
              {result.totalCorrect} correct · {result.totalWrong} wrong · {result.totalUnanswered} unanswered ({result.percentage}%)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B5D3B] px-4 py-2.5 text-xs font-semibold text-white"
          >
            <RotateCcw className="h-4 w-4" /> New CBT Session
          </button>
        </div>

        {/* Subject Breakdown */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {result.subjectBreakdown.map((b) => (
            <div key={b.subjectId} className="rounded-lg border border-[#E2E7E3] bg-[#FBFDFB] p-4">
              <p className="text-xs font-bold text-[#506058]">{b.subjectName}</p>
              <p className="mt-1 font-mono-num text-2xl font-bold text-[#111815]">{b.scaledScore}</p>
              <p className="text-[11px] text-[#506058]">{b.correct}/{b.total} correct</p>
            </div>
          ))}
        </div>
      </div>

      {/* Full Answer Review */}
      <div className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#111815]">Question-by-Question Review</h2>
        {result.reviewItems.map((item, i) => (
          <div key={item.questionId} className="surface-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[#506058]">Q{i + 1} · {item.subjectName}</span>
              <span className={`font-bold ${item.isCorrect ? 'text-[#0B5D3B]' : 'text-red-700'}`}>
                {item.isCorrect ? 'Correct' : `Wrong (Selected: ${item.selectedLabel || 'None'} · Answer: ${item.correctLabel})`}
              </span>
            </div>
            <p className="mt-2 text-sm font-semibold text-[#111815]">{item.questionText}</p>
            <p className="mt-2 rounded-lg bg-[#F7F8F6] p-3 text-xs text-[#506058]">{item.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
