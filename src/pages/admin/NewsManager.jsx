import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../contexts/AppContext';

const blank = { title: '', slug: '', category: 'JAMB News', summary: '', body_markdown: '', source_organisation: '', official_url: '', status: 'draft' };

export default function NewsManager() {
  const { isSupabaseConfigured } = useApp();
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function load() {
    if (!supabase) return;
    const { data, error } = await supabase.from('news_articles').select('*').order('created_at', { ascending: false });
    if (error) setMessage(error.message);
    else setRows(data || []);
  }
  useEffect(() => { load(); }, []);
  async function save(e) {
    e.preventDefault();
    if (!supabase || !form) return;
    setBusy(true); setMessage('');
    const { id, title, slug, category, summary, body_markdown, source_organisation, official_url, status } = form;
    const payload = { title, slug, category, summary, body_markdown, source_organisation, official_url: official_url || null, status,
      published_date: status === 'published' ? (form.published_date || new Date().toISOString().slice(0, 10)) : null };
    try {
      const result = id ? await supabase.from('news_articles').update(payload).eq('id', id) : await supabase.from('news_articles').insert(payload);
      if (result.error) { setMessage(result.error.message); return; }
      setForm(null); setMessage('Article saved.'); await load();
    } catch (error) {
      setMessage(error.message || 'Article could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">News & announcements</h1>
      {isSupabaseConfigured && <button className="onboarding-next" onClick={() => setForm({ ...blank })}>New article</button>}</div>
    {!isSupabaseConfigured && <p>Connect Supabase to manage articles.</p>}
    {message && <p role="status" className="surface-card p-3 text-sm">{message}</p>}
    {form && <form onSubmit={save} className="surface-card space-y-3 p-5">
      {['title','slug','category','summary','body_markdown','source_organisation','official_url'].map((field) => <label key={field} className="block text-sm font-semibold">
        {field.replaceAll('_', ' ')}
        {field === 'body_markdown' || field === 'summary' ? <textarea required value={form[field] || ''} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="mt-1 block w-full rounded-lg border p-2" />
          : <input required={field !== 'official_url'} type={field === 'official_url' ? 'url' : 'text'} pattern={field === 'slug' ? '[a-z0-9-]+' : undefined} value={form[field] || ''} onChange={(e) => setForm({ ...form, [field]: e.target.value })} className="mt-1 block w-full rounded-lg border p-2" />}
      </label>)}
      <label className="block text-sm font-semibold">Status
        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="mt-1 block rounded-lg border p-2">
          {['draft','published','archived'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <div className="flex gap-3"><button disabled={busy} className="onboarding-next">{busy ? 'Saving…' : 'Save article'}</button><button type="button" onClick={() => setForm(null)}>Cancel</button></div>
    </form>}
    <div className="space-y-2">{rows.map((row) => <div key={row.id} className="surface-card flex items-center justify-between gap-3 p-4">
      <div><strong>{row.title}</strong><p className="text-xs">{row.status} · {row.category}</p></div>
      <button className="home-subtle-link" onClick={() => setForm(row)}>Edit</button>
    </div>)}</div>
  </div>;
}
