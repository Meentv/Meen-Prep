import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, FileQuestion, FileText, Flame, Gauge, GraduationCap, Library, Layers3, Play, SlidersHorizontal, Target, Timer } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { SUBJECTS_MAP } from '../../data/subjects';
import { readStudyPreferences } from '../../utils/studyPreferences';

function recentActivity(history, attempts) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - 6 + i);
    return { key: date.toLocaleDateString('en-CA'), label: date.toLocaleDateString('en', { weekday: 'short' }), count: 0 };
  });
  for (const item of [...history.map((h) => h.answeredAt), ...attempts.map((a) => a.date)]) {
    if (!item) continue;
    const date = new Date(item);
    if (Number.isNaN(date.getTime())) continue;
    const day = days.find((d) => d.key === date.toLocaleDateString('en-CA'));
    if (day) day.count += 1;
  }
  return days;
}

export default function StudentDashboard() {
  const { user, selectedSubjects, practiceHistory, cbtAttempts, studyTasks } = useApp();
  const [selected, setSelected] = useState(selectedSubjects[0] || 'english-language');
  const preferences = readStudyPreferences(user?.id);
  const subject = SUBJECTS_MAP[selected];
  const done = studyTasks.filter((task) => task.done).length;
  const nextTask = studyTasks.find((task) => !task.done);
  const accuracy = practiceHistory.length ? Math.round(100 * practiceHistory.filter((item) => item.isCorrect).length / practiceHistory.length) : null;
  const days = recentActivity(practiceHistory, cbtAttempts);
  const max = Math.max(1, ...days.map((d) => d.count));
  const activeDays = days.filter((d) => d.count > 0).length;
  return <div className="student-home study-hub space-y-6">
    <header className="hub-heading flex flex-wrap items-end justify-between gap-3">
      <div><p className="home-eyebrow">Your learning space</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">{user?.fullName ? 'Welcome back, ' + user.fullName.split(' ')[0] : 'Your learning space'}</h1>
        <p className="home-muted mt-1 text-sm">Pick up your revision and keep your goals in view.</p></div>
      <Link to="/dashboard/setup" className="home-subtle-link"><SlidersHorizontal className="h-4 w-4" /> Preferences</Link>
    </header>
    <div className="hub-grid">
      <section className="study-hero hub-feature relative overflow-hidden rounded-3xl">
        <div className="relative z-10 p-5 sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="hero-pill"><BookOpen className="h-3.5 w-3.5" /> Study workspace</span>
            <span className="hub-emblem" aria-hidden="true"><span><GraduationCap className="h-7 w-7" /></span></span>
          </div>
          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">Choose a subject to study</h2>
          <p className="mt-1 text-sm text-white/85">Open notes or practise questions from your UTME subjects.</p>
          <div className="mt-5 flex flex-wrap gap-2" aria-label="Choose subject">
            {selectedSubjects.map((id) => <button type="button" key={id} aria-pressed={selected === id} onClick={() => setSelected(id)} className={'hub-chip ' + (selected === id ? 'active' : '')}>{SUBJECTS_MAP[id]?.name || id}</button>)}
          </div>
          <div key={selected} className="hub-subject-detail animate-fade-in mt-5 rounded-2xl p-4">
            <p className="text-xs font-semibold text-white/75">Selected subject</p>
            <p className="mt-1 text-lg font-bold">{subject?.name || 'English Language'}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Link to={'/dashboard/practice?subject=' + selected} className="hero-primary"><Play className="h-4 w-4" /> Practise</Link>
              <Link to="/dashboard/subjects" className="hero-secondary">Browse notes <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>
      <section className="home-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Learning activity</h2><span className="home-icon"><Flame className="h-5 w-5" /></span></div>
        <p className="home-muted mt-1 text-xs">Last 7 days · {activeDays} active {activeDays === 1 ? 'day' : 'days'}</p>
        <div className="activity-bars mt-5" aria-label="Daily recorded practice answers and CBT sessions">
          {days.map((day) => <div key={day.key} className="activity-column" title={day.label + ': ' + day.count + ' activities'}>
            <span className="activity-count">{day.count || ''}</span><div className="activity-track"><div className={day.count ? 'activity-fill' : 'activity-empty'} style={{ height: (day.count ? Math.max(12, 100 * day.count / max) : 4) + '%' }} /></div><span>{day.label}</span>
          </div>)}
        </div>
        <div className="hub-metrics mt-5 grid grid-cols-2 gap-3">
          <div><span className="home-muted flex items-center gap-1 text-xs"><Gauge className="h-4 w-4" /> Accuracy</span><strong className="mt-1 block text-xl">{accuracy === null ? '—' : accuracy + '%'}</strong></div>
          <div><span className="home-muted flex items-center gap-1 text-xs"><Timer className="h-4 w-4" /> CBT sessions</span><strong className="mt-1 block text-xl">{cbtAttempts.length}</strong></div>
        </div>
      </section>
      <section className="home-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold">Study plan</h2><Link className="home-text-link" to="/dashboard/planner">Planner <ArrowRight className="h-4 w-4" /></Link></div>
        <div className="mt-4 flex items-start gap-3"><span className="home-icon"><CalendarDays className="h-5 w-5" /></span><div><p className="home-muted text-xs">Next pending task</p><p className="mt-1 text-sm font-semibold">{nextTask?.title || 'No pending tasks'}</p><p className="home-muted mt-1 text-xs">{nextTask ? nextTask.day + ' · ' + nextTask.minutes + ' min' : 'Add a task in your planner.'}</p></div></div>
        <p className="home-muted mt-4 flex items-center gap-2 text-xs"><CheckCircle2 className="h-4 w-4" /> {done} of {studyTasks.length} tasks completed</p>
      </section>
      <section className="home-panel rounded-3xl p-5 sm:p-6">
        <h2 className="text-lg font-bold">Quick access</h2>
        <div className="mt-3 space-y-1">
          {[[ '/dashboard/cbt', FileQuestion, 'Timed CBT simulator'], ['/dashboard/flashcards', Layers3, 'Flashcards'], ['/dashboard/reader', FileText, 'PDF reader'], ['/dashboard/past-questions', Library, 'Past-question resources'], ['/dashboard/checker', GraduationCap, 'Admission checker']].map(([to, Icon, label]) =>
            <Link key={to} to={to} className="hub-quick-link"><Icon className="h-4 w-4" /><span className="flex-1">{label}</span><ArrowRight className="h-4 w-4" /></Link>)}
        </div>
      </section>
    </div>
    {preferences?.score && <p className="home-muted flex items-center gap-2 text-xs"><Target className="h-4 w-4" /> Target {preferences.score}/400 · {preferences.minutes} min daily goal{preferences.course ? ' · ' + preferences.course : ''}</p>}
  </div>;
}
