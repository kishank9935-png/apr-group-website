import { NextResponse } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/server';

const VALID_OTP_TYPES: ReadonlySet<EmailOtpType> = new Set([
  'signup',
  'invite',
  'magiclink',
  'recovery',
  'email_change',
  'email',
]);

function safeRelativePath(target: string | null): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) {
    return '/property-bazaar/dashboard/';
  }
  return target;
}

/**
 * Handles Supabase Auth email confirmation and password recovery redirects
 * for both PKCE (`?code=`) and token-hash (`?token_hash=&type=`) flows.
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const tokenHash = requestUrl.searchParams.get('token_hash');
  const typeParam = requestUrl.searchParams.get('type') as EmailOtpType | null;
  const nextPath = safeRelativePath(requestUrl.searchParams.get('next'));

  const supabase = await createClient();

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
    }
  } else if (tokenHash && typeParam && VALID_OTP_TYPES.has(typeParam)) {
    const { error } = await supabase.auth.verifyOtp({
      type: typeParam,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
    }
  }

  const errorRedirect = new URL('/property-bazaar/login/', requestUrl.origin);
  errorRedirect.searchParams.set('error', 'verification_link_invalid');
  return NextResponse.redirect(errorRedirect);
}
