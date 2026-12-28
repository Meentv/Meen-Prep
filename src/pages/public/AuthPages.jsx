import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import AuthFrame from '../../components/ui/AuthFrame';
import { readStudyPreferences } from '../../utils/studyPreferences';

export function LoginPage() {
  const { signInStudent, isSupabaseConfigured } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await signInStudent({ email, password });
    setBusy(false);
    if (res.error) setError(res.error);
    else navigate(readStudyPreferences(res.user?.id) ? '/dashboard' : '/dashboard/setup');
  };

  return (
    <AuthFrame>
      <div className="surface-card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Welcome back</h1>
        <p className="mt-1 text-sm text-[#506058]">
          {isSupabaseConfigured ? 'Sign in with your Supabase student account.' : 'Demo Mode: enter any email to explore your student workspace.'}
        </p>
        {location.state?.confirmEmail && <p role="status" className="mt-3 rounded-lg bg-[#ECF7F1] p-3 text-sm text-[#0B5D3B]">Check your email to confirm your account, then sign in.</p>}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
              placeholder="student@example.com"
            />
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs font-semibold text-[#111815]">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#0B5D3B] hover:underline">Forgot password?</Link>
            </div>
            <input
              type="password"
              required={isSupabaseConfigured}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
              placeholder={isSupabaseConfigured ? '••••••••' : 'Optional in Demo Mode'}
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-lg bg-[#0B5D3B] py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F] disabled:opacity-60">
            {busy ? 'Signing in...' : 'Sign in to Student Portal'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-[#506058]">
          New to MEENPrep? <Link to="/register" className="font-semibold text-[#0B5D3B] hover:underline">Create free account</Link>
        </p>
      </div>
    </AuthFrame>
  );
}

export function RegisterPage() {
  const { registerStudent, isSupabaseConfigured } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const res = await registerStudent({ fullName, email, password });
    setBusy(false);
    if (res.error) setError(res.error);
    else if (isSupabaseConfigured && !res.hasSession) navigate('/login', { state: { confirmEmail: true } });
    else navigate('/dashboard/setup');
  };

  return (
    <AuthFrame>
      <div className="surface-card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Create your student account</h1>
        <p className="mt-1 text-sm text-[#506058]">
          {isSupabaseConfigured ? 'Backed securely by Supabase Auth.' : 'Creates a local Demo profile until Supabase is connected.'}
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
              placeholder="e.g. Amina Bello"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
              placeholder="student@example.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111815]">Password</label>
            <input
              type="password"
              required={isSupabaseConfigured}
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
              placeholder="At least 6 characters"
            />
          </div>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-lg bg-[#0B5D3B] py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F] disabled:opacity-60">
            {busy ? 'Creating account...' : 'Create free account'}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-[#506058]">
          Already registered? <Link to="/login" className="font-semibold text-[#0B5D3B] hover:underline">Log in</Link>
        </p>
      </div>
    </AuthFrame>
  );
}

export function ForgotPasswordPage() {
  const { resetPassword } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await resetPassword(email);
    setSent(true);
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14">
      <div className="surface-card p-6 sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-[#111815]">Reset password</h1>
        <p className="mt-1 text-sm text-[#506058]">Enter the email linked to your MEENPrep student account.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
            placeholder="you@example.com"
          />
          <button type="submit" className="w-full rounded-lg bg-[#0B5D3B] py-2.5 text-sm font-semibold text-white hover:bg-[#094A2F]">
            Send Reset Link
          </button>
          {sent && <p className="text-xs text-[#0B5D3B]">If configured, a reset email has been requested via Supabase Auth.</p>}
        </form>
        <p className="mt-4 text-center text-xs"><Link to="/login" className="text-[#0B5D3B] hover:underline">Back to login</Link></p>
      </div>
    </div>
  );
}
