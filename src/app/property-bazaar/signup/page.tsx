'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserPlus, CheckCircle2, ShieldCheck, Mail } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import HCaptchaWidget from '@/components/HCaptchaWidget';
import { createClient } from '@/lib/supabase/client';
import { isValidIndianMobile, normalizePhone } from '@/lib/validators';

function SellerSignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/property-bazaar/sell/';

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [verifyNotice, setVerifyNotice] = useState(false);

  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaReset, setCaptchaReset] = useState(0);

  const [resendLoading, setResendLoading] = useState(false);
  const [resendToken, setResendToken] = useState<string | null>(null);
  const [resendReset, setResendReset] = useState(0);
  const [resendMessage, setResendMessage] = useState('');
  const [resendError, setResendError] = useState('');

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const cleanPhone = normalizePhone(phone);
    if (!isValidIndianMobile(cleanPhone)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!captchaToken) {
      setError('Please complete the CAPTCHA security check before submitting.');
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { data, error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback/?next=${encodeURIComponent(nextUrl)}`,
          captchaToken,
          data: {
            full_name: fullName.trim(),
            phone: cleanPhone,
          },
        },
      });

      if (signUpErr) {
        setError(signUpErr.message);
        setLoading(false);
        return;
      }

      if (data.session) {
        router.push(nextUrl);
        router.refresh();
      } else {
        setVerifyNotice(true);
        setLoading(false);
      }
    } catch {
      setError('Registration failed. Please try again.');
      setLoading(false);
    } finally {
      setCaptchaToken(null);
      setCaptchaReset((n) => n + 1);
    }
  }

  async function handleResendConfirmation(e: React.FormEvent) {
    e.preventDefault();
    setResendError('');
    setResendMessage('');

    if (!resendToken) {
      setResendError('Please complete the CAPTCHA verification to resend the confirmation email.');
      return;
    }

    setResendLoading(true);
    try {
      const supabase = createClient();
      const origin = window.location.origin;
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: {
          emailRedirectTo: `${origin}/auth/callback/?next=${encodeURIComponent(nextUrl)}`,
          captchaToken: resendToken,
        },
      });
      if (resendErr) {
        setResendError(resendErr.message);
      } else {
        setResendMessage(`A fresh confirmation link has been sent to ${email.trim()}.`);
      }
    } catch {
      setResendError('Unable to resend confirmation email right now.');
    } finally {
      setResendLoading(false);
      setResendToken(null);
      setResendReset((n) => n + 1);
    }
  }

  return (
    <div className="max-w-md w-full mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-8">
      {verifyNotice ? (
        <div className="text-center space-y-4 py-2">
          <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
          <h1 className="text-xl font-extrabold text-[#123B68]">Verify Your Email</h1>
          <p className="text-sm text-slate-600">
            Your seller account has been created! Please check your email inbox (<strong>{email}</strong>) and click the confirmation link, then sign in.
          </p>

          <form onSubmit={handleResendConfirmation} className="pt-3 border-t border-slate-100 space-y-3 text-left">
            <p className="text-xs font-semibold text-slate-600 text-center">
              Didn&apos;t receive the verification email? Complete CAPTCHA to resend:
            </p>
            {resendError && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {resendError}
              </div>
            )}
            {resendMessage && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
                {resendMessage}
              </div>
            )}
            <HCaptchaWidget
              resetSignal={resendReset}
              onTokenChange={setResendToken}
              onError={setResendError}
            />
            <button
              type="submit"
              disabled={resendLoading || !resendToken}
              className="w-full py-2.5 rounded-xl border border-[#2785A8] text-[#123B68] hover:bg-sky-50 font-bold text-xs transition disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{resendLoading ? 'Resending...' : 'Resend Confirmation Email'}</span>
            </button>
          </form>

          <Link
            href={`/property-bazaar/login/?next=${encodeURIComponent(nextUrl)}`}
            className="inline-block px-6 py-3 rounded-xl bg-[#123B68] text-white font-bold text-sm"
          >
            Go to Seller Login
          </Link>
        </div>
      ) : (
        <>
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-teal-50 text-[#168C91] flex items-center justify-center mx-auto mb-3">
              <UserPlus className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#123B68]">Seller Registration</h1>
            <p className="text-xs text-slate-500 mt-1">
              Free seller account for listing properties in Bhadohi on Property Bazaar.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rajesh Kumar"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Mobile Number *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit Indian mobile number"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Confirm Password *</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <HCaptchaWidget
              resetSignal={captchaReset}
              onTokenChange={setCaptchaToken}
              onError={setError}
            />

            <div className="p-3 rounded-xl bg-teal-50 border border-teal-100 text-[11px] text-teal-900 flex gap-2">
              <ShieldCheck className="w-4 h-4 text-[#168C91] shrink-0 mt-0.5" />
              <span>
                <strong>100% Free Registration:</strong> Zero registration fee and zero listing fee. Commission applies only when a deal closes.
              </span>
            </div>

            <button
              type="submit"
              disabled={loading || !captchaToken}
              className="w-full py-3 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white font-bold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Seller Account...' : 'Create Free Seller Account'}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-600">
            Already registered?{' '}
            <Link href={`/property-bazaar/login/?next=${encodeURIComponent(nextUrl)}`} className="font-bold text-[#2785A8] hover:underline">
              Sign In Here
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

export default function SellerSignupPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <SiteHeader showBazaarSubnav />
      <main className="flex-1 py-12 px-4 flex items-center justify-center">
        <Suspense fallback={<div className="text-sm text-slate-500">Loading registration...</div>}>
          <SellerSignupForm />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
