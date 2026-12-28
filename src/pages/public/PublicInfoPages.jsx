import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ChevronDown, Send, ShieldCheck, ArrowRight, CircleDot } from 'lucide-react';
import { OFFICIAL_PORTALS, NUC_TOTALS } from '../../constants/appConfig';
import { VERIFIED_NEWS, FAQS, JAMB_GUIDES, LEARNING_RESOURCES } from '../../data/newsAndGuides';
import { fetchPublishedNews } from '../../services/meenprepService';
import { VerificationBadge } from '../../components/ui/Badges';
import { useApp } from '../../contexts/AppContext';
import { EXTERNAL_PRACTICE_RESOURCES } from '../../data/externalPracticeResources';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <p className="text-xs font-bold tracking-wider text-[#0B5D3B] uppercase">About MEEN Technologies</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-[#111815]">Built to make UTME preparation & admissions honest.</h1>
      <p className="mt-4 text-base text-[#506058]">
        MEENPrep is an independent Nigerian education technology platform developed under MEEN Technologies. Our mission is to remove confusion, misinformation, and guesswork from the JAMB UTME and tertiary admission journey.
      </p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="surface-card p-5">
          <h2 className="font-display text-base font-bold text-[#111815]">Our Research Standard</h2>
          <p className="mt-2 text-sm text-[#506058]">
            We verify claims against JAMB, NUC ({NUC_TOTALS.total} universities), NBTE, NCCE, FME, and official institution portals. Unverified or conflicting facts are labelled explicitly rather than hidden.
          </p>
        </div>
        <div className="surface-card p-5">
          <h2 className="font-display text-base font-bold text-[#111815]">Copyright & Candidate Safety</h2>
          <p className="mt-2 text-sm text-[#506058]">
            We never pirate copyrighted 2020–2026 past-question booklets and never ask for students’ JAMB passwords, NIN, or Profile Codes.
          </p>
        </div>
      </div>
    </div>
  );
}

export function FeaturesPage() {
  const items = [
    ['CBT Exam Simulator', 'Timed practice with question palette, flagging, keyboard navigation, auto-submit, and subject breakdown.'],
    ['25 UTME Subjects & Notes', 'Organised key points, formulas, and common examination mistakes across starter core subjects.'],
    ['Admission Requirements Checker', 'Check your UTME combination, O’Level credits, and sittings against transparent starter records.'],
    ['Institution Directory & Compare', 'Compare verified official university & polytechnic portals side-by-side.'],
    ['CAPS & Anti-Fraud Library', 'Learn how real admissions work and how to spot fraudulent agents or fake websites.'],
    ['Study Planner & Bookmarks', 'Weekly timetable, task checklist, and saved topics/questions synced to your session.'],
  ];
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">MEENPrep Features</h1>
      <p className="mt-2 text-sm text-[#506058]">Built for Nigerian secondary-school students, optimised for smartphones and low bandwidth.</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(([title, desc]) => (
          <div key={title} className="surface-card p-5">
            <h2 className="font-display text-base font-bold text-[#111815]">{title}</h2>
            <p className="mt-2 text-sm text-[#506058]">{desc}</p>
          </div>
        ))}
      </div>
      <div className="mt-8">
        <Link to="/dashboard" className="rounded-lg bg-[#0B5D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F]">
          Launch Student Portal
        </Link>
      </div>
    </div>
  );
}

export function HowItWorksPage() {
  const steps = [
    ['1. Pick your 4 UTME subjects', 'Use of English is compulsory; choose 3 course-relevant electives.'],
    ['2. Verify requirements early', 'Use the Admission Checker and official IBASS portal before buying your e-PIN.'],
    ['3. Study notes & practise questions', 'Review concise key points, formulas, and explanations labelled honestly as Original MEENPrep.'],
    ['4. Rehearse with the CBT Simulator', 'Practise pacing, flagging, and reviewing wrong answers before exam day.'],
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">How MEENPrep Works</h1>
      <div className="mt-8 space-y-4">
        {steps.map(([title, desc]) => (
          <div key={title} className="surface-card p-5">
            <h2 className="font-display text-base font-bold text-[#0B5D3B]">{title}</h2>
            <p className="mt-1 text-sm text-[#506058]">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PublicNewsPage() {
  // Demo Mode shows the curated starter feed; once Supabase is configured the page
  // switches to published rows from news_articles (honest empty state if none seeded).
  const [news, setNews] = useState(VERIFIED_NEWS);
  const [dataSource, setDataSource] = useState('demo');

  useEffect(() => {
    let cancelled = false;
    fetchPublishedNews().then(({ data, source }) => {
      if (cancelled) return;
      if (source === 'supabase') {
        setNews(data ?? []);
        setDataSource('supabase');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">Verified JAMB & Admission News</h1>
      <p className="mt-2 text-sm text-[#506058]">
        {dataSource === 'supabase'
          ? 'Published from the MEENPrep news desk with source organisations and check dates.'
          : 'Manually curated with source organisations and check dates. No fabricated headlines.'}
      </p>
      <div className="mt-8 space-y-4">
        {news.length === 0 && dataSource === 'supabase' && (
          <div className="surface-card p-8 text-center">
            <p className="font-display text-base font-bold text-[#111815]">No published articles yet</p>
            <p className="mt-1 text-sm text-[#506058]">
              The news desk is empty. Articles are published through the Admin News manager after editorial review.
            </p>
          </div>
        )}
        {news.map((n) => (
          <article key={n.id} className="surface-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#506058] uppercase">{n.category} · {n.admissionYear}</span>
              <VerificationBadge status={n.verificationStatus} />
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#111815]">{n.title}</h2>
            <p className="mt-2 text-sm text-[#506058]">{n.summary}</p>
            <p className="mt-2 text-sm text-[#111815]">{n.body}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#506058]">
              <span>Published: {n.publishedDate}</span>
              <span>Last verified: {n.lastVerified}</span>
              <a href={n.officialUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#0B5D3B] hover:underline">
                {n.sourceOrg} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PublicGuidesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">JAMB Prep & Official Admission Guides</h1>
      <p className="mt-2 text-sm text-[#506058]">Practical guidance anchored in official Nigerian education portals.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {JAMB_GUIDES.map((g) => (
          <div key={g.id} className="surface-card p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0B5D3B] uppercase">{g.tag}</span>
              <VerificationBadge status={g.status} />
            </div>
            <h2 className="mt-2 font-display text-lg font-bold text-[#111815]">{g.title}</h2>
            <p className="mt-1.5 text-sm text-[#506058]">{g.summary}</p>
            <ul className="mt-4 space-y-1.5 text-sm text-[#111815]">
                    {g.points.map((pt) => <li key={pt} className="flex gap-2"><CircleDot className="mt-1 h-3.5 w-3.5 shrink-0 text-[#6655cb]" /><span>{pt}</span></li>)}
            </ul>
            <a href={g.sourceUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] hover:underline">
              Verify on official portal <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </div>
      <div className="mt-10 surface-card p-6">
        <h2 className="font-display text-lg font-bold text-[#111815]">Official Portal Directory</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {OFFICIAL_PORTALS.map((p) => (
            <a key={p.id} href={p.url} target="_blank" rel="noreferrer" className="rounded-lg border border-[#E2E7E3] p-3.5 transition hover:border-[#0B5D3B]/40">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#111815]">{p.label}</span>
                <ExternalLink className="h-3.5 w-3.5 text-[#0B5D3B]" />
              </div>
              <p className="mt-1 text-xs text-[#506058]">{p.description}</p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PublicResourcesPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">Learning Resource Library</h1>
      <p className="mt-2 text-sm text-[#506058]">Original MEENPrep revision sheets and verified external official syllabus links.</p>
      <section className="mt-8">
        <h2 className="font-display text-xl font-bold text-[#111815]">External past-question resources</h2>
        <p className="mt-1 text-sm text-[#506058]">Links to MySchoolGist materials. PDFs open on the publisher’s website. Availability and usage rights are managed by the publisher.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {EXTERNAL_PRACTICE_RESOURCES.map((resource) => <div key={resource.subject} className="surface-card p-3">
            <h3 className="text-sm font-bold">{resource.subject}</h3>
            <div className="mt-2 flex gap-3 text-xs font-semibold text-[#0B5D3B]">
              <a href={resource.url} target="_blank" rel="noreferrer" className="underline">Resource page</a>
              <a href={resource.pdf} target="_blank" rel="noreferrer" className="underline">PDF <ExternalLink className="inline h-3 w-3" /></a>
              {resource.answersPdf && <a href={resource.answersPdf} target="_blank" rel="noreferrer" className="underline">Answers</a>}
            </div>
          </div>)}
        </div>
      </section>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {LEARNING_RESOURCES.map((r) => (
          <div key={r.id} className="surface-card p-5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[#0B5D3B]">{r.type}</span>
              <span className="text-[#506058]">{r.origin}</span>
            </div>
            <h2 className="mt-2 font-display text-base font-bold text-[#111815]">{r.title}</h2>
            <p className="mt-1 text-sm text-[#506058]">{r.description}</p>
            <div className="mt-4">
              {r.externalUrl ? (
                <a href={r.externalUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5D3B] hover:underline">
                  Open official link <ExternalLink className="h-3 w-3" />
                </a>
              ) : (
                <Link to="/dashboard/subjects" className="text-xs font-semibold text-[#0B5D3B] hover:underline">
                  Open inside Student Portal <ArrowRight className="inline h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function FaqsPage() {
  const [openIdx, setOpenIdx] = useState(0);
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">Frequently Asked Questions</h1>
      <div className="mt-8 space-y-3">
        {FAQS.map((item, idx) => (
          <div key={item.q} className="surface-card overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? -1 : idx)}
              className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-semibold text-[#111815]"
            >
              <span>{item.q}</span>
              <ChevronDown className={`h-4 w-4 shrink-0 text-[#506058] transition ${openIdx === idx ? 'rotate-180' : ''}`} />
            </button>
            {openIdx === idx && (
              <div className="border-t border-[#EEF2EF] px-5 py-4 text-sm text-[#506058]">{item.a}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const { submitFeedback } = useApp();
  const [form, setForm] = useState({ name: '', email: '', category: 'Content Accuracy Report', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    submitFeedback(form);
    setSent(true);
    setForm({ name: '', email: '', category: 'Content Accuracy Report', message: '' });
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold text-[#111815]">Contact & Report Corrections</h1>
      <p className="mt-2 text-sm text-[#506058]">
        Spotted a broken link, outdated admission info, or an error in a practice question? Report it below.
      </p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-[#BFE3CF] bg-[#ECF7F1] p-3 text-xs text-[#0B5D3B]">
        <ShieldCheck className="h-4 w-4 shrink-0" /> Never include your JAMB password, NIN, or phone OTP in support messages.
      </div>

      <form onSubmit={handleSubmit} className="mt-6 surface-card space-y-4 p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Your Name</label>
            <input
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111815]">Category</label>
          <select
            className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option>Content Accuracy Report</option>
            <option>Incorrect Question Report</option>
            <option>Admission Info Correction</option>
            <option>Broken Link</option>
            <option>General Feedback</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111815]">Message</label>
          <textarea
            rows={4}
            required
            className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2 text-sm"
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Describe what we should check or improve..."
          />
        </div>
        <button type="submit" className="inline-flex items-center gap-2 rounded-lg bg-[#0B5D3B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F]">
          <Send className="h-4 w-4" /> Send Report
        </button>
        {sent && <p className="text-xs font-medium text-[#0B5D3B]">Saved in Demo Mode feedback queue (also viewable in Admin → Feedback & Reports).</p>}
      </form>
    </div>
  );
}
