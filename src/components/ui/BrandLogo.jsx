import React from 'react';

export function BrandLogo({ compact = false, light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg font-display text-base font-extrabold tracking-tight ${
          light ? 'bg-white text-[#0B5D3B]' : 'bg-[#0B5D3B] text-white'
        }`}
        aria-hidden="true"
      >
        M
      </span>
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
