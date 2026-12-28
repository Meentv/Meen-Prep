import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Check, GraduationCap, Target, Timer } from 'lucide-react';
import { COURSE_COMBINATIONS } from '../../data/institutions';
import { useApp } from '../../contexts/AppContext';
import { onboardingKey, readStudyPreferences } from '../../utils/studyPreferences';

const steps = [
  { title: 'Your course', icon: GraduationCap },
  { title: 'Study style', icon: BookOpen },
  { title: 'Your target', icon: Target },
];

export default function StudentOnboarding() {
  const { user, updateProfile } = useApp();
  const [saved] = useState(() => readStudyPreferences(user?.id));
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [course, setCourse] = useState(saved?.course || user?.preferredCourse || '');
  const [style, setStyle] = useState(saved?.style || '');
  const [minutes, setMinutes] = useState(saved?.minutes || 45);
  const [score, setScore] = useState(saved?.score || 250);
  const [confidence, setConfidence] = useState(saved?.confidence || '');
  const finish = (skip = false) => {
    const preferences = skip ? { skipped: true } : { course, style, minutes, score, confidence };
    if (user?.id) localStorage.setItem(onboardingKey(user.id), JSON.stringify(preferences));
    if (!skip && course && user) updateProfile({ preferredCourse: course });
    navigate('/dashboard');
  };
  return <div className="onboarding-shell mx-auto max-w-2xl space-y-5">
    <div className="flex items-center justify-between gap-3"><span className="onboarding-eyebrow">Personalise your workspace</span><button type="button" onClick={() => finish(true)} className="text-sm font-semibold underline">Skip setup</button></div>
    <div className="onboarding-panel rounded-3xl border p-5 sm:p-9">
      <div className="mb-7 flex gap-2" aria-label={`Step ${step + 1} of 3`}>
        {steps.map(({ title, icon: Icon }, i) => <div key={title} className="flex flex-1 flex-col gap-2">
          <div className={`h-1.5 rounded-full ${i <= step ? 'bg-[#6655cb]' : 'bg-[#dcd9ed]'}`} />
          <span className="flex items-center gap-1.5 text-xs font-semibold"><Icon className="h-4 w-4" />{title}</span>
        </div>)}
      </div>
      <div key={step} className="animate-fade-in space-y-4">
        <p className="onboarding-eyebrow">Step {step + 1} of 3</p>
        {step === 0 && <><h1 className="text-2xl font-extrabold sm:text-3xl">What would you like to study?</h1>
          <p className="text-sm opacity-80">Choose a course to personalise your admission resources. You can decide later.</p>
          <select aria-label="Preferred course" value={course} onChange={(e) => setCourse(e.target.value)} className="w-full rounded-xl border p-3">
            <option value="">Undecided for now</option>{COURSE_COMBINATIONS.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select></>}
        {step === 1 && <><h1 className="text-2xl font-extrabold sm:text-3xl">How do you like to revise?</h1>
          <p className="text-sm opacity-80">Pick a study preference and a daily time goal.</p>
          <div className="grid gap-2 sm:grid-cols-2">{['Reading notes', 'Practice questions', 'Timed mock tests', 'A mix of everything'].map((s) => <button type="button" key={s} aria-pressed={style === s} onClick={() => setStyle(s)} className={`onboarding-choice ${style === s ? 'chosen' : ''}`}>{s}{style === s && <Check className="h-4 w-4" />}</button>)}</div>
          <label className="flex items-center gap-2 text-sm font-semibold"><Timer className="h-4 w-4" /> Daily goal
            <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="rounded-lg border px-3 py-2">{[15, 30, 45, 60, 90, 120].map((n) => <option key={n} value={n}>{n} min</option>)}</select>
          </label></>}
        {step === 2 && <><h1 className="text-2xl font-extrabold sm:text-3xl">What score are you aiming for?</h1>
          <p className="text-sm opacity-80">Set your UTME target and how confident you feel today.</p>
          <label className="block text-sm font-semibold">Target score · {score} / 400
            <input type="range" min="100" max="400" step="5" value={score} onChange={(e) => setScore(Number(e.target.value))} className="mt-3 block w-full accent-[#6655cb]" />
          </label>
          <div className="grid gap-2 sm:grid-cols-3">{['Just starting', 'Building confidence', 'Very confident'].map((c) => <button type="button" key={c} aria-pressed={confidence === c} onClick={() => setConfidence(c)} className={`onboarding-choice ${confidence === c ? 'chosen' : ''}`}>{c}</button>)}</div></>}
      </div>
      <div className="mt-8 flex items-center justify-between gap-3">
        <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 text-sm font-semibold disabled:invisible"><ArrowLeft className="h-4 w-4" /> Back</button>
        <button type="button" onClick={() => step < 2 ? setStep(step + 1) : finish()} className="onboarding-next">{step === 2 ? 'Open dashboard' : 'Continue'} <ArrowRight className="h-4 w-4" /></button>
      </div>
    </div>
  </div>;
}
