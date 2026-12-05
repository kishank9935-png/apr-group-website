'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Lock } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminLoginGate({ deniedReason }: { deniedReason?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleAdminLogin(e: React.FormEvent) {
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
      router.refresh();
    } catch {
      setError('Login failed.');
      setLoading(false);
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
            {deniedReason ? <ShieldAlert className="w-6 h-6 text-red-400" /> : <Lock className="w-6 h-6 text-teal-300" />}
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
          <form onSubmit={handleAdminLogin} className="space-y-4">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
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
            <div>
              <label className="block text-xs font-bold text-[#123B68] mb-1">Password *</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm"
                placeholder="Enter admin password"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-sm transition"
            >
              {loading ? 'Verifying Credentials...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
