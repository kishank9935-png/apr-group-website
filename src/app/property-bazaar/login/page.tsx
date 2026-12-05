'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { LogIn, ShieldCheck, ArrowRight } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import { createClient } from '@/lib/supabase/client';

function SellerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/property-bazaar/dashboard/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInErr) {
        setError(signInErr.message);
        setLoading(false);
        return;
      }
      router.push(nextUrl);
      router.refresh();
    } catch {
      setError('Unable to sign in right now.');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md w-full mx-auto bg-white rounded-2xl border border-slate-200 shadow-lg p-7 sm:p-8">
      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#123B68] flex items-center justify-center mx-auto mb-3">
          <LogIn className="w-6 h-6" />
        </div>
        <h1 className="text-2xl font-extrabold text-[#123B68]">Seller Login</h1>
        <p className="text-xs text-slate-500 mt-1">
          Sign in to submit Bhadohi properties or manage your listings on Property Bazaar.
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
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
        <div>
          <label className="block text-xs font-bold text-[#123B68] mb-1">Password *</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition disabled:opacity-60"
        >
          {loading ? 'Signing In...' : 'Sign In to Seller Account'}
        </button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2 text-xs">
        <p className="text-slate-600">
          New to APR Property Bazaar?{' '}
          <Link href={`/property-bazaar/signup/?next=${encodeURIComponent(nextUrl)}`} className="font-bold text-[#168C91] hover:underline">
            Register as a Seller (Free) <ArrowRight className="w-3 h-3 inline" />
          </Link>
        </p>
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
