import React from 'react';
import { BookOpen, Target, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export default function AuthFrame({ children }) {
  return <div className="auth-frame mx-auto grid max-w-5xl gap-4 px-4 py-8 sm:py-14 lg:grid-cols-2 lg:gap-7">
    <aside className="auth-intro rounded-3xl p-6 sm:p-9">
      <BrandLogo light />
      <div className="mt-8 lg:mt-16"><span className="hero-pill"><Sparkles className="h-3.5 w-3.5" /> Student learning workspace</span>
        <h2 className="mt-4 text-2xl font-extrabold sm:text-4xl">Your next step towards UTME success.</h2>
        <p className="mt-3 max-w-md text-sm text-white/85">Build a study plan, practise by subject and track your progress in one place.</p>
      </div>
      <div className="mt-6 flex flex-wrap gap-2"><span className="hero-pill"><BookOpen className="h-4 w-4" /> Revision notes</span><span className="hero-pill"><Target className="h-4 w-4" /> Score goals</span></div>
    </aside>
    <div className="auth-form-panel flex min-w-0 flex-col justify-center">{children}</div>
  </div>;
}
