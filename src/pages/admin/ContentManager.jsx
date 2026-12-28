import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

const configs = {
  subjects: { fields: ['code', 'name', 'slug', 'category', 'description', 'syllabus_url', 'is_active'], defaults: { category: 'core', is_active: true } },
  topics: { fields: ['subject_id', 'title', 'slug', 'summary', 'learning_objectives', 'sort_order', 'status'], defaults: { status: 'draft', sort_order: 0 } },
  topic_notes: { fields: ['topic_id', 'title', 'body_markdown', 'key_points', 'formulas', 'common_mistakes', 'status'], defaults: { status: 'draft' } },
  learning_resources: { fields: ['title', 'description', 'subject_id', 'topic_id', 'resource_type', 'external_url', 'storage_path', 'source_name', 'licence_status', 'status'], defaults: { status: 'draft', resource_type: 'note' } },
  institutions: { fields: ['name', 'short_name', 'slug', 'institution_type', 'state', 'city', 'official_website', 'admission_portal', 'summary', 'is_published'], defaults: { institution_type: 'federal_university', is_published: false } },
  courses: { fields: ['name', 'slug', 'faculty_group', 'description', 'default_utme_subjects'], defaults: {} },
};
const arrays = ['learning_objectives', 'key_points', 'formulas', 'common_mistakes', 'default_utme_subjects'];
const required = { subjects: ['code', 'name', 'slug', 'category'], topics: ['subject_id', 'title', 'slug'], topic_notes: ['topic_id', 'title', 'body_markdown'], learning_resources: ['title', 'resource_type'], institutions: ['name', 'slug', 'institution_type', 'state'], courses: ['name', 'slug', 'faculty_group'] };
const choices = {
  status: ['draft', 'under_review', 'published', 'archived'],
  category: ['core', 'science', 'arts', 'commercial', 'language', 'vocational'],
  resource_type: ['note', 'key_point_sheet', 'formula_sheet', 'revision_summary', 'pdf', 'video_link'],
  institution_type: ['federal_university', 'state_university', 'private_university', 'federal_polytechnic', 'state_polytechnic', 'private_polytechnic', 'college_of_education', 'iei'],
};

export default function ContentManager({ initial = 'subjects' }) {
  const [table, setTable] = useState(initial);
  const [rows, setRows] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    if (!supabase) return;
    let cancelled = false;
    Promise.all([
      supabase.from(table).select('*').order('created_at', { ascending: false }),
      supabase.from('subjects').select('id,name').order('name'),
      supabase.from('topics').select('id,title,subject_id').order('title'),
    ]).then(([result, s, t]) => {
      if (cancelled) return;
      if (result.error || s.error || t.error) setMessage((result.error || s.error || t.error).message);
      else { setRows(result.data || []); setSubjects(s.data || []); setTopics(t.data || []); }
    }).catch((e) => { if (!cancelled) setMessage(e.message); });
    return () => { cancelled = true; };
  }, [table, revision]);
  function changeTable(next) { setTable(next); setRows([]); setForm(null); setQuery(''); setMessage(''); }
  async function save(e) {
    e.preventDefault();
    if (!supabase || !form) return;
    setBusy(true); setMessage('');
    const payload = {};
    for (const field of configs[table].fields) {
      const value = form[field];
      if (arrays.includes(field)) payload[field] = Array.isArray(value) ? value : (value || '').split('\n').map((s) => s.trim()).filter(Boolean);
      else if (field === 'sort_order') payload[field] = Number(value || 0);
      else if (field.endsWith('_id')) payload[field] = value || null;
      else if (value !== undefined) payload[field] = value;
    }
    try {
      const result = form.id ? await supabase.from(table).update(payload).eq('id', form.id) : await supabase.from(table).insert(payload);
      if (result.error) { setMessage(result.error.message); return; }
      setForm(null); setMessage('Content saved.'); setRevision((n) => n + 1);
    } catch (error) {
      setMessage(error.message || 'Content could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  function input(field) {
    const value = form[field];
    const update = (v) => setForm((prev) => ({ ...prev, [field]: v }));
    if (field === 'is_active' || field === 'is_published') return <input type="checkbox" checked={!!value} onChange={(e) => update(e.target.checked)} />;
    const options = field === 'subject_id' ? subjects.map((s) => [s.id, s.name]) : field === 'topic_id'
      ? topics.filter((t) => !form.subject_id || t.subject_id === form.subject_id).map((t) => [t.id, t.title])
      : choices[field]?.map((v) => [v, v]);
    const cls = 'mt-1 block w-full rounded-lg border p-2 text-sm';
    if (options) return <select required={required[table].includes(field)} value={value || ''} onChange={(e) => {
      update(e.target.value);
      if (field === 'subject_id') setForm((p) => ({ ...p, topic_id: '' }));
    }} className={cls}><option value="">Select</option>{options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>;
    if (arrays.includes(field) || ['body_markdown', 'summary', 'description'].includes(field)) return <textarea required={required[table].includes(field)} value={Array.isArray(value) ? value.join('\n') : value || ''} onChange={(e) => update(e.target.value)} className={cls} rows={4} />;
    return <input required={required[table].includes(field)} type={field === 'sort_order' ? 'number' : 'text'} value={value ?? ''} onChange={(e) => update(e.target.value)} className={cls} />;
  }
  return <div className="space-y-4">
    <h1 className="text-2xl font-extrabold">Content management</h1>
    <div className="flex flex-wrap gap-2">{Object.keys(configs).map((name) => <button key={name} onClick={() => changeTable(name)} className={name === table ? 'onboarding-next' : 'home-subtle-link'}>{name.replaceAll('_', ' ')}</button>)}</div>
    {!supabase && <p>Connect Supabase to manage content.</p>}
    {message && <p role="status" className="surface-card p-3 text-sm">{message}</p>}
    {supabase && <div className="flex flex-wrap gap-3"><input placeholder="Search loaded content" value={query} onChange={(e) => setQuery(e.target.value)} className="rounded-lg border p-2 text-sm" />
      <button className="onboarding-next" onClick={() => setForm({ ...configs[table].defaults })}>New item</button></div>}
    {form && <form onSubmit={save} className="surface-card space-y-3 p-5">
      <h2 className="font-bold">{form.id ? 'Edit' : 'Create'} {table.replaceAll('_', ' ')}</h2>
      {configs[table].fields.map((field) => <label key={field} className="block text-sm font-semibold">{field.replaceAll('_', ' ')}{arrays.includes(field) ? ' (one per line)' : ''}{input(field)}</label>)}
      <div className="flex gap-3"><button disabled={busy} className="onboarding-next">Save</button><button type="button" onClick={() => setForm(null)}>Cancel</button></div>
    </form>}
    <div className="space-y-2">{rows.filter((r) => String(r.title || r.name || '').toLowerCase().includes(query.toLowerCase())).map((r) => <div key={r.id} className="surface-card flex items-center justify-between gap-3 p-4">
      <div><strong>{r.title || r.name}</strong><p className="text-xs">{r.status || r.code}</p></div>
      <button className="home-subtle-link" onClick={() => setForm(r)}>Edit</button>
    </div>)}</div>
  </div>;
}
