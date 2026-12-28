import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, LogIn, Loader2, ArrowLeft } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { fetchCurrentUserRoles, isAdminRole } from '../../services/meenprepService';
import { BrandLogo } from '../../components/ui/BrandLogo';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { notify } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    setBusy(true);
    setError(null);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (authError) {
        setError(authError.message);
        return;
      }
      const { roles, error: roleError } = await fetchCurrentUserRoles();
      if (roleError) {
        setError(`Could not verify admin role: ${roleError} — check that the schema is applied.`);
        await supabase.auth.signOut();
        return;
      }
      if (!roles.some(isAdminRole)) {
        setError('This account has no active admin role. Access is restricted to owner-granted administrators (user_roles).');
        await supabase.auth.signOut();
        return;
      }
      notify('Admin session verified.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F5] px-4 py-12">
      <Link to="/" className="mb-8">
        <BrandLogo />
      </Link>

      <div className="w-full max-w-md surface-card p-7">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5 text-amber-700" />
          <h1 className="font-display text-xl font-extrabold text-[#111815]">Admin Sign In</h1>
        </div>
        <p className="mt-2 text-xs text-[#506058]">
          Option A: Supabase Auth + protected <code>user_roles</code> + mandatory TOTP MFA (enforced in Supabase Auth settings).
          Role grants are made in the SQL Editor only — there is no self-service admin signup.
        </p>

        {!isSupabaseConfigured && (
          <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
            <p className="font-bold">Supabase is not configured in this build.</p>
            <p className="mt-1">
              The admin console is running in <strong>Demo Preview</strong> with labelled mock data. Set up{' '}
              <code>.env.local</code> and execute the schema to activate the real authentication gate.
            </p>
            <Link to="/admin" className="mt-2 inline-block font-bold underline hover:text-amber-800">
              Continue to Demo Preview →
            </Link>
          </div>
        )}

        {isSupabaseConfigured && (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111815]">Admin Email</label>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
                placeholder="owner@meenprep.ng"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111815]">Password</label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#D7DDD9] px-3 py-2.5 text-sm"
                placeholder="••••••••••••"
              />
            </div>
            {error && <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#111815] py-2.5 text-sm font-bold text-white hover:bg-[#2a332f] disabled:opacity-40"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
              {busy ? 'Verifying role…' : 'Sign In & Verify Admin Role'}
            </button>
          </form>
        )}

        <Link to="/" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#506058] hover:text-[#111815]">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to public site
        </Link>
      </div>

      <p className="mt-6 max-w-md text-center text-[11px] text-[#9AA59F]">
        Suspicious or repeated failed attempts are recorded in <code>audit_logs</code> once the schema is live.
      </p>
    </div>
  );
}
