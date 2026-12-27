import React from 'react';

export function BrandLogo({ compact = false, light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <img src="/meenprep-mark.svg" alt="" className="h-9 w-9 shrink-0" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-lg font-extrabold tracking-tight ${light ? 'text-white' : 'text-[#111815]'}`}>
            MEEN<span className={light ? 'text-[#A8DFC1]' : 'text-[#0B5D3B]'}>Prep</span>
          </span>
          <span className={`mt-0.5 text-[10px] font-medium tracking-wide uppercase ${light ? 'text-white/75' : 'text-[#506058]'}`}>
            by MEEN Technologies
          </span>
        </span>
      )}
    </span>
  );
}
