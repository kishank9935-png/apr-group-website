'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Lock, KeyRound } from 'lucide-react';
import HCaptchaWidget from '@/components/HCaptchaWidget';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginGate({ deniedReason }: { deniedReason?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  function switchMode(next: 'login' | 'forgot') {
    setMode(next);
    setError('');
    setNotice('');
    setCaptchaToken(null);
    setCaptchaReset((n) => n + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification first.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
          options: { captchaToken },
        });
        if (signInErr) {
          setError(signInErr.message);
          setLoading(false);
          return;
        }
        router.push('/admin/property-bazaar/');
        router.refresh();
      } else {
        const origin = window.location.origin;
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/auth/callback/?next=${encodeURIComponent('/property-bazaar/reset-password/')}`,
          captchaToken,
        });
        if (resetErr) {
          setError(resetErr.message);
        } else {
          setNotice('Password reset instructions sent if this admin email exists.');
        }
        setLoading(false);
      }
    } catch {
      setError('Request failed.');
      setLoading(false);
    } finally {
      setCaptchaToken(null);
      setCaptchaReset((n) => n + 1);
    }
  }

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-7 sm:p-8 space-y-5">
        <div className="text-center">
          <div className="w-12 h-12 rounded-xl bg-[#123B68] text-white flex items-center justify-center mx-auto mb-3">
            {deniedReason ? (
              <ShieldAlert className="w-6 h-6 text-red-400" />
            ) : mode === 'forgot' ? (
              <KeyRound className="w-6 h-6 text-teal-300" />
            ) : (
              <Lock className="w-6 h-6 text-teal-300" />
            )}
          </div>
          <h1 className="text-xl font-extrabold text-[#123B68]">
            APR Property Bazaar — Private Admin Panel
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Restricted access. Only explicitly authorized Admin accounts may sign in.
          </p>
        </div>

        {deniedReason ? (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 text-center">
              {deniedReason}
            </div>
            <button
              onClick={handleSignOut}
              className="w-full py-3 rounded-xl bg-slate-800 text-white font-bold text-sm"
            >
              Sign Out &amp; Switch to Admin Account
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}
            {notice && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                {notice}
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Admin Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                placeholder="admin@aprgroupbhadohi.com"
              />
            </div>
            {mode === 'login' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#123B68]">Password *</label>
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-[11px] font-semibold text-[#2785A8] hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                  placeholder="Enter admin password"
                />
              </div>
            )}

            <HCaptchaWidget
              resetSignal={captchaReset}
              onTokenChange={setCaptchaToken}
              onError={setError}
            />

            <button
              type="submit"
              disabled={loading || !captchaToken}
              className="w-full py-3 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading
                ? 'Please wait...'
                : mode === 'forgot'
                ? 'Send Password Reset Link'
                : 'Sign In to Admin Panel'}
            </button>

            {mode === 'forgot' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs font-bold text-[#2785A8] hover:underline"
                >
                  ← Back to Admin Login
                </button>
              </div>
            )}
          </form>
        )}

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link href="/property-bazaar/" className="text-xs font-semibold text-slate-500 hover:text-[#123B68]">
            ← Return to Property Bazaar
          </Link>
        </div>
      </div>
    </div>
  );
}
