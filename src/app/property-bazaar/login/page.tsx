'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn, ShieldCheck, ArrowRight, KeyRound, Mail } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HCaptchaWidget from '@/components/HCaptchaWidget';
import { createClient } from '@/lib/supabase/client';

type AuthMode = 'login' | 'forgot' | 'resend';

function SellerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/property-bazaar/dashboard/';
  const initialMode: AuthMode =
    searchParams.get('mode') === 'forgot'
      ? 'forgot'
      : searchParams.get('mode') === 'resend'
      ? 'resend'
      : 'login';
  const callbackError = searchParams.get('error');

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    callbackError === 'verification_link_invalid'
      ? 'Your verification or recovery link has expired or is invalid. Request a new email below.'
      : ''
  );
  const [successNotice, setSuccessNotice] = useState('');
  const [showResendHint, setShowResendHint] = useState(false);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError('');
    setSuccessNotice('');
    setShowResendHint(false);
    setCaptchaToken(null);
    setCaptchaReset((n) => n + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSuccessNotice('');
    setShowResendHint(false);

    if (!captchaToken) {
      setError('Please complete the CAPTCHA verification before continuing.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const cleanEmail = email.trim();

      if (mode === 'login') {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
          options: { captchaToken },
        });
        if (signInErr) {
          setError(signInErr.message);
          if (/email not confirmed/i.test(signInErr.message)) {
            setShowResendHint(true);
          }
          setLoading(false);
          return;
        }
        router.push(nextUrl);
        router.refresh();
      } else if (mode === 'forgot') {
        const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${origin}/auth/callback/?next=${encodeURIComponent('/property-bazaar/reset-password/')}`,
          captchaToken,
        });
        if (resetErr) {
          setError(resetErr.message);
        } else {
          setSuccessNotice(`Password reset instructions have been sent to ${cleanEmail} if an account exists.`);
        }
        setLoading(false);
      } else {
        const { error: resendErr } = await supabase.auth.resend({
          type: 'signup',
          email: cleanEmail,
          options: {
            emailRedirectTo: `${origin}/auth/callback/?next=${encodeURIComponent(nextUrl)}`,
            captchaToken,
          },
        });
        if (resendErr) {
          setError(resendErr.message);
        } else {
          setSuccessNotice(`Confirmation email resent to ${cleanEmail}. Check your inbox and spam folder.`);
        }
        setLoading(false);
      }
    } catch {
      setError('Request failed. Please try again.');
      setLoading(false);
    } finally {
      setCaptchaToken(null);
      setCaptchaReset((n) => n + 1);
    }
  }

  return (
    <div className="max-w-md w-full mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-8">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#123B68] flex items-center justify-center mx-auto mb-3">
          {mode === 'forgot' ? (
            <KeyRound className="w-6 h-6" />
          ) : mode === 'resend' ? (
            <Mail className="w-6 h-6" />
          ) : (
            <LogIn className="w-6 h-6" />
          )}
        </div>
        <h1 className="text-2xl font-extrabold text-[#123B68]">
          {mode === 'forgot'
            ? 'Reset Password'
            : mode === 'resend'
            ? 'Resend Confirmation'
            : 'Seller Login'}
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          {mode === 'forgot'
            ? 'Enter your registered email to receive a password reset link.'
            : mode === 'resend'
            ? 'Enter your signup email to receive a fresh verification link.'
            : 'Sign in to submit Bhadohi properties or manage your listings on Property Bazaar.'}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 space-y-2">
          <p>{error}</p>
          {showResendHint && (
            <button
              type="button"
              onClick={() => switchMode('resend')}
              className="underline font-bold text-[#123B68] hover:text-[#2785A8]"
            >
              Resend Confirmation Email →
            </button>
          )}
        </div>
      )}

      {successNotice && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
          {successNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-[#123B68] mb-1">Email Address *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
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
              placeholder="Your password"
              className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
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
            : mode === 'resend'
            ? 'Resend Confirmation Email'
            : 'Sign In to Seller Account'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2.5 text-xs">
        {mode !== 'login' ? (
          <button
            type="button"
            onClick={() => switchMode('login')}
            className="font-bold text-[#2785A8] hover:underline"
          >
            ← Back to Seller Login
          </button>
        ) : (
          <>
            <p className="text-slate-600">
              Need verification email?{' '}
              <button
                type="button"
                onClick={() => switchMode('resend')}
                className="font-bold text-[#2785A8] hover:underline"
              >
                Resend Confirmation Link
              </button>
            </p>
            <p className="text-slate-600">
              New to APR Property Bazaar?{' '}
              <Link href={`/property-bazaar/signup/?next=${encodeURIComponent(nextUrl)}`} className="font-bold text-[#168C91] hover:underline">
                Register as a Seller (Free) <ArrowRight className="w-3 h-3 inline" />
              </Link>
            </p>
          </>
        )}
        <div className="flex items-center justify-center gap-1.5 text-slate-400">
          <ShieldCheck className="w-4 h-4 text-[#168C91]" />
          <span>Zero listing fee · Commission only on deal closure</span>
        </div>
      </div>
    </div>
  );
}

export default function SellerLoginPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />
      <main className="flex-1 py-12 px-4 flex items-center justify-center">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading login...</div>}>
          <SellerLoginForm />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
