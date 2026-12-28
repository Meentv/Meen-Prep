import React from 'react';
import { VERIFICATION_META } from '../../constants/appConfig';
import { ORIGIN_LABELS } from '../../data/questions';
import { ShieldAlert, Database } from 'lucide-react';

export function VerificationBadge({ status }) {
  const meta = VERIFICATION_META[status] || VERIFICATION_META.unverified;
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.className}`}>
      {meta.label}
    </span>
  );
}

export function QuestionOriginBadge({ origin }) {
  const meta = ORIGIN_LABELS[origin] || ORIGIN_LABELS.demo_unverified;
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meta.className}`}>
      {meta.label}
    </span>
  );
}

export function ModeBanner({ isSupabaseConfigured }) {
  if (isSupabaseConfigured) return null;
  return (
    <div className="border-b border-[#F2D59B] bg-[#FEF6E7] px-4 py-1.5 text-xs text-[#7C4C06]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Database className="h-3.5 w-3.5 shrink-0" />
          Demo Mode active — data saves in your browser until you approve <code>supabase/schema.sql</code> and add keys to <code>.env.local</code>.
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0" />
          No live student data or real JAMB credentials used
        </span>
      </div>
    </div>
  );
}
