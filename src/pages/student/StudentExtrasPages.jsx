import React, { useEffect, useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Bookmark } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { SUBJECTS_MAP } from '../../data/subjects';
import { INSTITUTIONS, COURSE_COMBINATIONS } from '../../data/institutions';
import { fetchSubjects } from '../../services/meenprepService';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function StudyPlannerPage() {
  const { studyTasks, selectedSubjects, addStudyTask, toggleStudyTask, deleteStudyTask, user, isSupabaseConfigured } = useApp();
  const serverMode = Boolean(isSupabaseConfigured && user && !user.isDemo);

  const [serverSubjects, setServerSubjects] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('Mon');
  const [subjectId, setSubjectId] = useState(selectedSubjects[0] || 'english-language');
  const minutes = 45;

  useEffect(() => {
    if (!serverMode) return;
    let cancelled = false;
    setSubjectsLoading(true);
    fetchSubjects().then(({ data }) => {
      if (cancelled) return;
      const subjects = data ?? [];
      setServerSubjects(subjects);
      setSubjectId((curr) => subjects.some((s) => s.id === curr) ? curr : subjects[0]?.id || '');
      setSubjectsLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [serverMode]);

  const subjectName = (id) =>
    serverMode
      ? serverSubjects.find((s) => s.id === id)?.name || 'General'
      : SUBJECTS_MAP[id]?.name || id;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addStudyTask({
      title: title.trim(),
      day,
      subjectId: serverMode ? (subjectId || null) : subjectId,
      minutes: Number(minutes) || 30,
    });
    setTitle('');
  };

  const completed = studyTasks.filter((t) => t.done).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#111815]">Weekly Study Planner</h1>
          <p className="mt-1 text-sm text-[#506058]">Plan daily UTME revision sessions and track completion.</p>
        </div>
        <span className="rounded-lg bg-[#ECF7F1] px-3 py-1.5 font-mono-num text-xs font-bold text-[#0B5D3B]">
          {completed}/{studyTasks.length} completed
        </span>
      </div>

      <form onSubmit={handleAdd} className="surface-card grid gap-3 p-4 sm:grid-cols-12">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add study goal (e.g. Revise Ohm’s Law circuits)..."
          className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm sm:col-span-5"
        />
        <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm sm:col-span-3">
          {subjectsLoading && serverMode ? (
            <option>Loading subjects…</option>
          ) : (
            (serverMode ? serverSubjects : selectedSubjects).map((s) => (
              <option key={serverMode ? s.id : s} value={serverMode ? s.id : s}>
                {serverMode ? s.name : SUBJECTS_MAP[s]?.name || s}
              </option>
            ))
          )}
        </select>
        <select value={day} onChange={(e) => setDay(e.target.value)} className="rounded-lg border border-[#D7DDD9] px-2 py-2 text-sm sm:col-span-2">
          {DAYS.map((d) => <option key={d}>{d}</option>)}
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#0B5D3B] px-3 py-2 text-sm font-semibold text-white sm:col-span-2">
          <Plus className="h-4 w-4" /> Add
        </button>
      </form>

      <div className="space-y-2">
        {studyTasks.map((t) => (
          <div key={t.id} className="surface-card flex items-center justify-between gap-3 px-4 py-3">
            <button type="button" onClick={() => toggleStudyTask(t.id)} className="flex flex-1 items-center gap-3 text-left">
              {t.done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0B5D3B]" /> : <Circle className="h-5 w-5 shrink-0 text-[#9AA59F]" />}
              <div>
                <p className={`text-sm font-medium ${t.done ? 'line-through text-[#506058]' : 'text-[#111815]'}`}>{t.title}</p>
                <p className="text-[11px] text-[#506058]">{t.day} · {subjectName(t.subjectId)} · {t.minutes} mins</p>
              </div>
            </button>
            <button type="button" onClick={() => deleteStudyTask(t.id)} className="rounded p-1.5 text-[#506058] hover:bg-red-50 hover:text-red-700" aria-label="Delete task">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BookmarksPage() {
  const { bookmarks, toggleBookmark } = useApp();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Saved Bookmarks</h1>
        <p className="mt-1 text-sm text-[#506058]">Questions, topics, and institutions you saved for quick revision.</p>
      </div>
      {bookmarks.length === 0 ? (
        <div className="surface-card p-10 text-center">
          <Bookmark className="mx-auto h-8 w-8 text-[#9AA59F]" />
          <p className="mt-3 text-sm font-semibold text-[#111815]">No bookmarks yet</p>
          <p className="mt-1 text-xs text-[#506058]">Click the bookmark icon on any topic note, practice question, or institution.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {bookmarks.map((b) => (
            <div key={`${b.type}-${b.id}`} className="surface-card flex items-center justify-between gap-3 px-4 py-3">
              <div>
                <span className="rounded bg-[#ECF7F1] px-2 py-0.5 text-[10px] font-bold text-[#0B5D3B] uppercase">{b.type}</span>
                <p className="mt-1 text-sm font-medium text-[#111815]">{b.title}</p>
              </div>
              <button type="button" onClick={() => toggleBookmark(b)} className="text-xs font-semibold text-red-700 hover:underline">
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProfilePage() {
  const { user, updateProfile, signInStudent } = useApp();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    targetExamYear: user?.targetExamYear || 2027,
    preferredInstitution: user?.preferredInstitution || INSTITUTIONS[0].name,
    preferredCourse: user?.preferredCourse || COURSE_COMBINATIONS[1].name,
  });

  const handleSave = (e) => {
    e.preventDefault();
    if (!user) {
      signInStudent({ email: 'student@meenprep.demo', fullName: form.fullName || 'Demo Student' });
    } else {
      updateProfile(form);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Profile & Settings</h1>
        <p className="mt-1 text-sm text-[#506058]">Personalise your target exam year, preferred institution, and course.</p>
      </div>
      <form onSubmit={handleSave} className="surface-card space-y-4 p-6">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111815]">Full Name</label>
          <input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm" placeholder="Your name" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Target UTME Year</label>
            <select value={form.targetExamYear} onChange={(e) => setForm({ ...form, targetExamYear: Number(e.target.value) })} className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
              <option value={2027}>2027</option>
              <option value={2028}>2028</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Preferred Institution</label>
            <select value={form.preferredInstitution} onChange={(e) => setForm({ ...form, preferredInstitution: e.target.value })} className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
              {INSTITUTIONS.map((i) => <option key={i.id} value={i.name}>{i.name}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111815]">Preferred Course</label>
          <select value={form.preferredCourse} onChange={(e) => setForm({ ...form, preferredCourse: e.target.value })} className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm">
            {COURSE_COMBINATIONS.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <button type="submit" className="rounded-lg bg-[#0B5D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F]">
          Save Preferences
        </button>
      </form>
    </div>
  );
}
