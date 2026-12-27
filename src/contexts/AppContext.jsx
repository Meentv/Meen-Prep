import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchUserBookmarks,
  createBookmark,
  deleteBookmark,
  fetchUserStudyTasks,
  createStudyTask,
  updateStudyTask,
  deleteStudyTaskDb,
  submitFeedbackServer,
} from '../services/meenprepService';

const STORAGE_KEY = 'meenprep_demo_state_v1';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const defaultState = {
  user: null, // { id, fullName, email, targetExamYear, preferredInstitution, preferredCourse, isDemo }
  selectedSubjects: ['english-language', 'mathematics', 'physics', 'chemistry'],
  bookmarks: [], // { type, id, title, savedAt }
  practiceHistory: [], // { id, questionId, subjectId, isCorrect, answeredAt }
  cbtAttempts: [], // { id, date, configName, totalQuestions, estimatedScore400, percentage, subjectBreakdown }
  studyTasks: [
    { id: 't-1', title: 'Review English Lexis & Emphatic Stress notes', subjectId: 'english-language', day: 'Mon', minutes: 45, done: false },
    { id: 't-2', title: 'Practice 10 Algebra & Calculus questions', subjectId: 'mathematics', day: 'Tue', minutes: 60, done: false },
    { id: 't-3', title: 'Check target university subject combination on IBASS', subjectId: 'physics', day: 'Wed', minutes: 30, done: false },
  ],
  feedbackItems: [],
  recentViews: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [toast, setToast] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  // Server mode: Supabase configured AND a real (non-demo) account is signed in.
  const serverMode = Boolean(isSupabaseConfigured && state.user && !state.user.isDemo);

  // Hydrate bookmarks & study tasks from Supabase for real accounts (DB is the source of truth).
  useEffect(() => {
    if (!serverMode) return;
    let cancelled = false;
    (async () => {
      const [bm, tasks] = await Promise.all([fetchUserBookmarks(), fetchUserStudyTasks()]);
      if (cancelled) return;
      setState((prev) => {
        const next = { ...prev };
        if (bm.source === 'supabase' && !bm.error) next.bookmarks = bm.data ?? [];
        if (tasks.source === 'supabase' && !tasks.error) next.studyTasks = tasks.data ?? [];
        return next;
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [serverMode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  // Listen to real Supabase Auth when `.env.local` is configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setState((prev) => ({
          ...prev,
          user: {
            id: session.user.id,
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            targetExamYear: 2027,
            isDemo: false,
          },
        }));
      }
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setState((prev) => ({
          ...prev,
          user: {
            id: session.user.id,
            email: session.user.email,
            fullName: session.user.user_metadata?.full_name || session.user.email?.split('@')[0],
            targetExamYear: 2027,
            isDemo: false,
          },
        }));
      } else {
        setState((prev) => ({ ...prev, user: null }));
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.message === message ? null : curr));
    }, 3200);
  }, []);

  const signInStudent = useCallback(async ({ email, password, fullName }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { error: error.message };
      notify('Signed in successfully via Supabase.');
      return { user: data.user };
    }
    const demoUser = {
      id: 'demo-student',
      email: email || 'student@meenprep.demo',
      fullName: fullName || (email ? email.split('@')[0] : 'Demo Student'),
      targetExamYear: 2027,
      preferredInstitution: 'University of Lagos',
      preferredCourse: 'Computer Science',
      isDemo: true,
    };
    setState((prev) => ({ ...prev, user: demoUser }));
    notify('Signed in to local Demo Mode (connect Supabase for cloud sync).');
    return { user: demoUser };
  }, [notify]);

  const registerStudent = useCallback(async ({ email, password, fullName }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return { error: error.message };
      notify('Account created! Check your email to confirm.');
      return { user: data.user, hasSession: Boolean(data.session) };
    }
    const demoUser = {
      id: 'demo-student',
      email,
      fullName,
      targetExamYear: 2027,
      preferredInstitution: '',
      preferredCourse: '',
      isDemo: true,
    };
    setState((prev) => ({ ...prev, user: demoUser }));
    notify('Demo profile created locally.');
    return { user: demoUser };
  }, [notify]);

  const resetPassword = useCallback(async (email) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) return { error: error.message };
      notify('Password reset link sent to your email.');
      return { ok: true };
    }
    notify('Demo Mode: password reset emails activate once Supabase Auth is connected.', 'info');
    return { ok: true };
  }, [notify]);

  const signOut = useCallback(async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setState((prev) => ({ ...prev, user: null }));
    notify('Signed out.');
  }, [notify]);

  const updateProfile = useCallback((patch) => {
    setState((prev) => ({
      ...prev,
      user: prev.user ? { ...prev.user, ...patch } : null,
    }));
    notify('Profile updated.');
  }, [notify]);

  const setSelectedSubjects = useCallback((subjects) => {
    const withEnglish = subjects.includes('english-language')
      ? subjects
      : ['english-language', ...subjects];
    setState((prev) => ({ ...prev, selectedSubjects: withEnglish.slice(0, 4) }));
    notify('UTME subject combination saved.');
  }, [notify]);

  const toggleBookmark = useCallback((item) => {
    const exists = state.bookmarks.some((b) => b.type === item.type && b.id === item.id);
    setState((prev) => {
      const already = prev.bookmarks.some((b) => b.type === item.type && b.id === item.id);
      const next = already
        ? prev.bookmarks.filter((b) => !(b.type === item.type && b.id === item.id))
        : [{ ...item, savedAt: new Date().toISOString() }, ...prev.bookmarks];
      notify(already ? 'Removed from bookmarks.' : 'Saved to bookmarks.');
      return { ...prev, bookmarks: next };
    });
    if (serverMode) {
      (async () => {
        try {
          if (exists) await deleteBookmark(item.type, String(item.id));
          else await createBookmark({ entityType: item.type, entityId: String(item.id), titleSnapshot: item.title || '' });
        } catch (err) {
          notify(`Bookmark sync failed: ${err.message}`, 'error');
        }
      })();
    }
  }, [serverMode, state.bookmarks, notify]);

  const isBookmarked = useCallback(
    (type, id) => state.bookmarks.some((b) => b.type === type && b.id === id),
    [state.bookmarks]
  );

  const recordPracticeAnswer = useCallback((record) => {
    setState((prev) => ({
      ...prev,
      practiceHistory: [
        { ...record, id: `pa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, answeredAt: new Date().toISOString() },
        ...prev.practiceHistory,
      ].slice(0, 200),
    }));
  }, []);

  const recordCbtAttempt = useCallback((attempt) => {
    setState((prev) => ({
      ...prev,
      cbtAttempts: [attempt, ...prev.cbtAttempts].slice(0, 30),
    }));
  }, []);

  const addStudyTask = useCallback(async (task) => {
    if (serverMode) {
      try {
        const created = await createStudyTask({
          title: task.title,
          dayOfWeek: task.day,
          subjectId: task.subjectId || null,
          durationMinutes: task.minutes,
        });
        setState((prev) => ({ ...prev, studyTasks: [created, ...prev.studyTasks] }));
        notify('Study task added.');
      } catch (err) {
        notify(`Could not add study task: ${err.message}`, 'error');
      }
      return;
    }
    setState((prev) => ({
      ...prev,
      studyTasks: [{ ...task, id: `t-${Date.now()}`, done: false }, ...prev.studyTasks],
    }));
    notify('Study task added.');
  }, [serverMode, notify]);

  const toggleStudyTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      studyTasks: prev.studyTasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
    }));
    if (serverMode && UUID_RE.test(String(taskId))) {
      const task = state.studyTasks.find((t) => t.id === taskId);
      const nextDone = !task?.done;
      updateStudyTask(taskId, { isCompleted: nextDone }).catch((err) => {
        notify(`Could not update task: ${err.message}`, 'error');
        setState((prev) => ({
          ...prev,
          studyTasks: prev.studyTasks.map((t) => (t.id === taskId ? { ...t, done: !nextDone } : t)),
        }));
      });
    }
  }, [serverMode, state.studyTasks, notify]);

  const deleteStudyTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      studyTasks: prev.studyTasks.filter((t) => t.id !== taskId),
    }));
    if (serverMode && UUID_RE.test(String(taskId))) {
      deleteStudyTaskDb(taskId).catch((err) => notify(`Could not delete task: ${err.message}`, 'error'));
    }
  }, [serverMode, notify]);

  const submitFeedback = useCallback((item) => {
    setState((prev) => ({
      ...prev,
      feedbackItems: [
        { ...item, id: `fb-${Date.now()}`, createdAt: new Date().toISOString() },
        ...prev.feedbackItems,
      ],
    }));
    if (serverMode) {
      submitFeedbackServer({ category: item.category, message: item.message })
        .then(() => notify('Thank you — report submitted to the MEENPrep moderation queue.'))
        .catch((err) => notify(`Report saved locally only: ${err.message}`, 'error'));
    } else {
      notify('Thank you — report logged locally for review.');
    }
  }, [serverMode, notify]);

  const trackView = useCallback((item) => {
    setState((prev) => {
      const filtered = prev.recentViews.filter((v) => v.id !== item.id);
      return { ...prev, recentViews: [{ ...item, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 6) };
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...state,
        isSupabaseConfigured,
        authLoading,
        toast,
        notify,
        signInStudent,
        registerStudent,
        resetPassword,
        signOut,
        updateProfile,
        setSelectedSubjects,
        toggleBookmark,
        isBookmarked,
        recordPracticeAnswer,
        recordCbtAttempt,
        addStudyTask,
        toggleStudyTask,
        deleteStudyTask,
        submitFeedback,
        trackView,
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-3 text-sm font-medium shadow-lg animate-fade-in ${
            toast.tone === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : toast.tone === 'info'
              ? 'border-[#F2D59B] bg-[#FEF6E7] text-[#8F5A0A]'
              : 'border-[#BFE3CF] bg-[#ECF7F1] text-[#0B5D3B]'
          }`}
        >
          {toast.message}
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
