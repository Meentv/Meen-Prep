import React, { useEffect, useRef, useState } from 'react';
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { Bookmark, ChevronLeft, ChevronRight, FileUp, Search, ZoomIn, ZoomOut } from 'lucide-react';

GlobalWorkerOptions.workerSrc = workerUrl;

export default function PdfReaderPage() {
  const [doc, setDoc] = useState(null);
  const [name, setName] = useState('');
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [marks, setMarks] = useState([]);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const canvas = useRef(null);
  const current = useRef(null);
  const searchId = useRef(0);
  const key = doc ? 'meenprep-pdf-' + doc.fingerprints[0] : '';

  useEffect(() => () => { current.current?.destroy(); }, []);
  useEffect(() => {
    if (!doc || !canvas.current) return;
    let cancelled = false;
    let task;
    (async () => {
      try {
        const pdfPage = await doc.getPage(page);
        if (cancelled) return;
        const element = canvas.current;
        const available = element.parentElement.clientWidth || 800;
        const base = pdfPage.getViewport({ scale: 1 });
        const scale = Math.min(1.5, available / base.width) * zoom;
        const viewport = pdfPage.getViewport({ scale });
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        element.width = Math.floor(viewport.width * ratio);
        element.height = Math.floor(viewport.height * ratio);
        element.style.width = viewport.width + 'px';
        element.style.height = viewport.height + 'px';
        task = pdfPage.render({ canvas: element, canvasContext: element.getContext('2d'), viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
        await task.promise;
      } catch (e) { if (!cancelled && e.name !== 'RenderingCancelledException') setError(e.message); }
    })();
    return () => { cancelled = true; task?.cancel(); };
  }, [doc, page, zoom]);
  async function openFile(file) {
    if (!file) return;
    setError(''); setLoading(true); setMatches([]); setQuery(''); searchId.current += 1;
    try {
      await current.current?.destroy();
      setDoc(null);
      const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
      current.current = task;
      const pdf = await task.promise;
      const stored = JSON.parse(localStorage.getItem('meenprep-pdf-' + pdf.fingerprints[0]) || '{}');
      setPage(Math.max(1, Math.min(pdf.numPages, stored.page || 1)));
      setMarks(stored.marks || []); setZoom(1); setName(file.name); setDoc(pdf);
    } catch (e) { setError('Could not open this PDF. ' + e.message); }
    finally { setLoading(false); }
  }
  function save(nextPage, nextMarks = marks) {
    if (key) localStorage.setItem(key, JSON.stringify({ page: nextPage, marks: nextMarks }));
    setPage(nextPage); setMarks(nextMarks);
  }
  async function search(e) {
    e.preventDefault();
    const term = query.trim().toLowerCase();
    const id = ++searchId.current;
    if (!doc || !term) { setMatches([]); return; }
    const found = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const text = await (await doc.getPage(n)).getTextContent();
      if (id !== searchId.current) return;
      if (text.items.map((item) => item.str || '').join(' ').toLowerCase().includes(term)) found.push(n);
    }
    setMatches(found);
  }
  return <div className="study-hub space-y-4">
    <header><p className="home-eyebrow">Learning resources</p><h1 className="text-3xl font-extrabold">PDF reader</h1>
      <p className="home-muted mt-1 text-sm">Open a PDF from your device. Reading progress stays on this device.</p></header>
    <label className="home-subtle-link cursor-pointer"><FileUp className="h-4 w-4" /> Open PDF
      <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => openFile(e.target.files?.[0])} /></label>
    {loading && <p role="status">Opening PDF…</p>}
    {error && <p role="alert" className="text-red-700">{error}</p>}
    {doc && <section className="home-panel space-y-3 rounded-2xl p-3">
      <p className="truncate font-semibold">{name}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button className="home-subtle-link" disabled={page <= 1} onClick={() => save(page - 1)} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
        <span className="text-sm">Page {page} of {doc.numPages}</span>
        <button className="home-subtle-link" disabled={page >= doc.numPages} onClick={() => save(page + 1)} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
        <button className="home-subtle-link" onClick={() => setZoom(Math.max(.5, zoom - .25))} aria-label="Zoom out"><ZoomOut className="h-4 w-4" /></button>
        <button className="home-subtle-link" onClick={() => setZoom(Math.min(3, zoom + .25))} aria-label="Zoom in"><ZoomIn className="h-4 w-4" /></button>
        <button className="home-subtle-link" onClick={() => save(page, marks.includes(page) ? marks.filter((n) => n !== page) : [...marks, page].sort((a,b) => a-b))}><Bookmark className={'h-4 w-4 ' + (marks.includes(page) ? 'fill-current' : '')} /> Bookmark</button>
      </div>
      <form onSubmit={(e) => search(e).catch((err) => setError(err.message))} className="flex gap-2">
        <input aria-label="Search PDF text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search text" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" />
        <button className="home-subtle-link"><Search className="h-4 w-4" /> Search</button>
      </form>
      {[...new Set([...marks, ...matches])].map((n) => <button key={n} className="home-subtle-link mr-2" onClick={() => save(n)}>{marks.includes(n) ? 'Saved' : 'Match'} · {n}</button>)}
      <div className="overflow-auto rounded-lg bg-[#dcd9e8]"><canvas ref={canvas} className="mx-auto block" aria-label={'PDF page ' + page} /></div>
    </section>}
  </div>;
}
