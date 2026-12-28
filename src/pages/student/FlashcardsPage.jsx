import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, Check, ChevronLeft, ChevronRight, FlipHorizontal, Plus, RotateCcw, Shuffle } from 'lucide-react';
import { SUBJECTS } from '../../data/subjects';
import { useApp } from '../../contexts/AppContext';
import { readCards, saveCards, scheduleCard } from '../../utils/flashcards';
import { loadFlashcardState, mergeFlashcardStates, saveFlashcardState } from '../../services/flashcardSync';

export default function FlashcardsPage() {
  const { user, selectedSubjects, isSupabaseConfigured } = useApp();
  const cloudUser = isSupabaseConfigured && user && !user.isDemo ? user.id : null;
  const [syncStatus, setSyncStatus] = useState('Local storage');
  const [retry, setRetry] = useState(0);
  const ready = useRef(false);
  const queue = useRef(Promise.resolve());
  const [saved, setSaved] = useState(() => readCards(user?.id));
  const [subject, setSubject] = useState(selectedSubjects[0] || SUBJECTS[0].id);
  const [filter, setFilter] = useState('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [order, setOrder] = useState(0);
  const [draft, setDraft] = useState(null);
  const cards = useMemo(() => {
    const generated = SUBJECTS.find((s) => s.id === subject)?.topics?.flatMap((t) =>
      (t.keyPoints || []).map((point, i) => ({ id: t.id + '-' + i, subject, front: 'Key point: ' + t.title + ' (' + (i + 1) + ')', back: point }))) || [];
    const all = [...generated, ...(saved.custom || []).filter((c) => c.subject === subject)];
    if (order) all.sort((a, b) => hash(a.id + order) - hash(b.id + order));
    return all.filter((c) => filter === 'saved' ? saved.bookmarks?.includes(c.id) : filter === 'due' ? (saved.reviews?.[c.id]?.dueAt || 0) <= Date.now() : true);
  }, [subject, saved, filter, order]);
  const card = cards[index % Math.max(cards.length, 1)];
  useEffect(() => {
    let cancelled = false;
    ready.current = false;
    if (!cloudUser) return;
    setSyncStatus('Connecting to cloud…');
    (async () => {
      try {
        const remote = await loadFlashcardState(cloudUser);
        if (cancelled) return;
        const local = readCards(cloudUser);
        const merged = mergeFlashcardStates(local, remote);
        setSaved(merged); saveCards(cloudUser, merged);
        if (merged !== remote && Object.keys(merged).length) {
          const snapshot = { ...merged, updatedAt: merged.updatedAt || Date.now() };
          await saveFlashcardState(cloudUser, snapshot);
          if (cancelled) return;
          setSaved(snapshot); saveCards(cloudUser, snapshot);
        }
        ready.current = true; setSyncStatus('Cloud synced');
      } catch (error) { if (!cancelled) setSyncStatus('Cloud sync unavailable: ' + error.message); }
    })();
    return () => { cancelled = true; ready.current = false; };
  }, [cloudUser, retry]);
  function persist(next) {
    const snapshot = { ...next, updatedAt: Math.max(Date.now(), (saved.updatedAt || 0) + 1) };
    setSaved(snapshot); saveCards(user?.id, snapshot);
    if (!cloudUser || !ready.current) return;
    setSyncStatus('Syncing…');
    queue.current = queue.current.catch(() => {}).then(() => saveFlashcardState(cloudUser, snapshot))
      .then(() => setSyncStatus('Cloud synced'))
      .catch((error) => { ready.current = false; setSyncStatus('Cloud sync unavailable: ' + error.message); });
  }
  function move(delta) { setIndex((index + delta + cards.length) % cards.length); setFlipped(false); }
  function review(rating) {
    if (!card) return;
    persist({ ...saved, reviews: { ...saved.reviews, [card.id]: scheduleCard(saved.reviews?.[card.id], rating) },
      history: [{ id: card.id, rating, at: Date.now() }, ...(saved.history || [])].slice(0, 500) });
    setIndex((i) => (i + 1) % cards.length); setFlipped(false);
  }
  function bookmark() {
    const list = saved.bookmarks || [];
    persist({ ...saved, bookmarks: list.includes(card.id) ? list.filter((id) => id !== card.id) : [...list, card.id] });
  }
  function add(e) {
    e.preventDefault();
    if (!draft.front.trim() || !draft.back.trim()) return;
    persist({ ...saved, custom: [...(saved.custom || []), { id: crypto.randomUUID(), subject, front: draft.front.trim(), back: draft.back.trim() }] });
    setDraft(null); setFilter('all'); setIndex(0);
  }
  return <div className="study-hub mx-auto max-w-3xl space-y-5">
    <header><p className="home-eyebrow">Revision tools</p><h1 className="mt-1 text-3xl font-extrabold">Flashcards</h1>
      <p className="home-muted mt-1 text-sm">Recall key points, mark your progress and revisit difficult cards.</p></header>
    <div className="flex flex-wrap gap-3">
      <select aria-label="Flashcard subject" value={subject} onChange={(e) => { setSubject(e.target.value); setIndex(0); setFlipped(false); }} className="home-panel rounded-xl px-3 py-2 text-sm">
        {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>
      <select aria-label="Card filter" value={filter} onChange={(e) => { setFilter(e.target.value); setIndex(0); setFlipped(false); }} className="home-panel rounded-xl px-3 py-2 text-sm">
        <option value="all">All cards</option><option value="due">Due for review</option><option value="saved">Bookmarks</option>
      </select>
      <button type="button" className="home-subtle-link" onClick={() => setDraft({ front: '', back: '' })}><Plus className="h-4 w-4" /> New card</button>
    </div>
    {draft && <form onSubmit={add} className="home-panel space-y-3 rounded-2xl p-4">
      <input required placeholder="Front of card" value={draft.front} onChange={(e) => setDraft({ ...draft, front: e.target.value })} className="w-full rounded-lg border p-2" />
      <textarea required placeholder="Answer or explanation" value={draft.back} onChange={(e) => setDraft({ ...draft, back: e.target.value })} className="w-full rounded-lg border p-2" />
      <button className="onboarding-next" type="submit">Save card</button>
      <button type="button" onClick={() => setDraft(null)} className="ml-3 text-sm">Cancel</button>
    </form>}
    {card ? <>
      <button type="button" onClick={() => setFlipped(!flipped)} aria-label="Flip flashcard" className={'flashcard home-panel w-full rounded-3xl p-7 ' + (flipped ? 'is-flipped' : '')}>
        <span className="flashcard-inner"><span className="flashcard-face"><span className="home-eyebrow">Prompt</span><strong>{card.front}</strong></span>
          <span className="flashcard-face flashcard-back"><span className="home-eyebrow">Answer</span><strong>{card.back}</strong></span></span>
        <span className="home-muted mt-4 flex items-center justify-center gap-2 text-xs"><FlipHorizontal className="h-4 w-4" /> Tap to flip</span>
      </button>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => move(-1)} aria-label="Previous card" className="home-subtle-link"><ChevronLeft className="h-4 w-4" /></button>
        <span className="home-muted text-sm">{index % cards.length + 1} / {cards.length}</span>
        <button type="button" onClick={() => move(1)} aria-label="Next card" className="home-subtle-link"><ChevronRight className="h-4 w-4" /></button>
        <button type="button" onClick={() => { setOrder(Date.now()); setIndex(0); setFlipped(false); }} className="home-subtle-link"><Shuffle className="h-4 w-4" /> Shuffle</button>
        <button type="button" onClick={bookmark} className="home-subtle-link"><Bookmark className={'h-4 w-4 ' + (saved.bookmarks?.includes(card.id) ? 'fill-current' : '')} /> Save</button>
      </div>
      {flipped && <div className="flex flex-wrap gap-3">
        <button type="button" className="home-subtle-link" onClick={() => review('again')}><RotateCcw className="h-4 w-4" /> Review soon</button>
        <button type="button" className="onboarding-next" onClick={() => review('known')}><Check className="h-4 w-4" /> Known</button>
      </div>}
    </> : <div className="home-panel rounded-2xl p-6">No cards match this filter. Choose another subject or filter.</div>}
    <div className="home-muted flex flex-wrap items-center gap-3 text-xs" role="status">
      <span>{saved.history?.length || 0} reviews · {cloudUser ? syncStatus : 'Local storage'}</span>
      {cloudUser && syncStatus.startsWith('Cloud sync unavailable') && <button onClick={() => setRetry((n) => n + 1)} className="underline">Retry sync</button>}
    </div>
  </div>;
}

function hash(s) { return [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7); }
