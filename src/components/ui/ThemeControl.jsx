import React, { useEffect, useState } from 'react';
import { Monitor, Moon, Sun } from 'lucide-react';

const key = 'meenprep-theme';
export function initializeTheme() {
  const preference = localStorage.getItem(key) || 'system';
  const dark = preference === 'dark' || (preference === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

export default function ThemeControl() {
  const [preference, setPreference] = useState(() => localStorage.getItem(key) || 'system');
  useEffect(() => {
    initializeTheme();
    const media = matchMedia('(prefers-color-scheme: dark)');
    media.addEventListener('change', initializeTheme);
    return () => media.removeEventListener('change', initializeTheme);
  }, [preference]);
  const Icon = preference === 'dark' ? Moon : preference === 'light' ? Sun : Monitor;
  return <label className="theme-control inline-flex items-center gap-1 rounded-lg border border-[#D7DDD9] px-2 py-1.5 text-xs text-[#506058]">
    <Icon className="h-4 w-4" aria-hidden="true" />
    <select aria-label="Color theme" value={preference} onChange={(e) => {
      localStorage.setItem(key, e.target.value);
      setPreference(e.target.value);
    }} className="bg-transparent outline-none">
      <option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option>
    </select>
  </label>;
}
