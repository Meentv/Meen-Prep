import React, { useState } from 'react';
import { ExternalLink, FileText, Search, BookOpen } from 'lucide-react';
import { EXTERNAL_PRACTICE_RESOURCES } from '../../data/externalPracticeResources';

export default function PastQuestionsPage() {
  const [query, setQuery] = useState('');
  const resources = EXTERNAL_PRACTICE_RESOURCES.filter((r) => r.subject.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="study-hub space-y-6">
    <header>
      <p className="home-eyebrow">Resource library</p>
      <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">Past-question resources</h1>
      <p className="home-muted mt-2 text-sm">Browse the subject resources from MySchoolGist. PDFs open on the publisher’s website.</p>
      <a href="https://myschoolgist.com/nigeria/free-jamb-past-questions-available/" target="_blank" rel="noreferrer" className="home-text-link mt-2">Publisher’s resource index <ExternalLink className="h-3.5 w-3.5" /></a>
    </header>
    <label className="home-panel flex items-center gap-3 rounded-2xl px-4 py-3">
      <Search className="home-muted h-5 w-5 shrink-0" />
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search subjects" aria-label="Search subjects" className="min-w-0 flex-1 bg-transparent text-sm outline-none" />
    </label>
    {resources.length === 0 && <p role="status" className="home-muted text-sm">No subjects match your search.</p>}
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {resources.map((resource) => <article key={resource.subject} className="home-panel resource-tile rounded-2xl p-5">
        <span className="home-icon"><BookOpen className="h-5 w-5" /></span>
        <h2 className="mt-3 font-bold">{resource.subject}</h2>
        <p className="home-muted mt-1 text-xs">External study material · MySchoolGist</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a href={resource.pdf} target="_blank" rel="noreferrer" className="home-text-link"><FileText className="h-4 w-4" /> PDF <ExternalLink className="h-3 w-3" /></a>
          {resource.answersPdf && <a href={resource.answersPdf} target="_blank" rel="noreferrer" className="home-text-link">Answers <ExternalLink className="h-3 w-3" /></a>}
          <a href={resource.url} target="_blank" rel="noreferrer" className="home-text-link">Source</a>
        </div>
      </article>)}
    </div>
  </div>;
}
