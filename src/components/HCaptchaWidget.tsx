'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';

interface HCaptchaApi {
  render: (
    container: HTMLElement,
    params: {
      sitekey: string;
      theme?: 'light' | 'dark';
      size?: 'normal' | 'compact' | 'invisible';
      callback?: (token: string) => void;
      'expired-callback'?: () => void;
      'chalexpired-callback'?: () => void;
      'error-callback'?: (err: string) => void;
    }
  ) => string | number;
  reset: (widgetId?: string | number) => void;
  remove: (widgetId?: string | number) => void;
}

declare global {
  interface Window {
    hcaptcha?: HCaptchaApi;
    __aprHCaptchaLoader?: Promise<void>;
  }
}

function loadHCaptchaScript(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (window.hcaptcha) return Promise.resolve();
  if (window.__aprHCaptchaLoader) return window.__aprHCaptchaLoader;

  window.__aprHCaptchaLoader = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-apr-hcaptcha="true"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load hCaptcha script.')),
        { once: true }
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.dataset.aprHcaptcha = 'true';
    script.onload = () => resolve();
    script.onerror = () => {
      window.__aprHCaptchaLoader = undefined;
      reject(new Error('Unable to load security verification widget. Please check your connection and try again.'));
    };
    document.head.appendChild(script);
  });

  return window.__aprHCaptchaLoader;
}

interface HCaptchaWidgetProps {
  /** Incremented by the parent form after every submission attempt or mode switch to force a fresh token. */
  resetSignal: number;
  /** Called with a non-empty token on pass, or null when expired, reset, or errored. */
  onTokenChange: (token: string | null) => void;
  /** Optional error callback when hCaptcha fails to load or verify. */
  onError?: (message: string) => void;
}

/**
 * Renders the hCaptcha widget matching Supabase Bot and Abuse Protection
 * and enforces a fresh verification token before auth requests execute.
 */
export default function HCaptchaWidget({
  resetSignal,
  onTokenChange,
  onError,
}: HCaptchaWidgetProps) {
  const siteKey = (process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY || '').trim();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | number | null>(null);
  const onTokenRef = useRef(onTokenChange);
  const onErrorRef = useRef(onError);
  const [loadError, setLoadError] = useState('');
  const [verified, setVerified] = useState(false);

  onTokenRef.current = onTokenChange;
  onErrorRef.current = onError;

  useEffect(() => {
    if (!siteKey) {
      onTokenRef.current(null);
      return;
    }

    let cancelled = false;
    setLoadError('');

    loadHCaptchaScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.hcaptcha) return;
        if (widgetIdRef.current !== null) return;

        widgetIdRef.current = window.hcaptcha.render(containerRef.current, {
          sitekey: siteKey,
          theme: 'light',
          callback: (token: string) => {
            if (cancelled) return;
            setLoadError('');
            setVerified(true);
            onTokenRef.current(token);
          },
          'expired-callback': () => {
            if (cancelled) return;
            setVerified(false);
            onTokenRef.current(null);
          },
          'chalexpired-callback': () => {
            if (cancelled) return;
            setVerified(false);
            onTokenRef.current(null);
          },
          'error-callback': (errCode: string) => {
            if (cancelled) return;
            const msg = `CAPTCHA verification error (${errCode || 'unknown'}). Please try again.`;
            setVerified(false);
            setLoadError(msg);
            onTokenRef.current(null);
            onErrorRef.current?.(msg);
          },
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to load CAPTCHA widget.';
        setVerified(false);
        setLoadError(msg);
        onTokenRef.current(null);
        onErrorRef.current?.(msg);
      });

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.hcaptcha) {
        try {
          window.hcaptcha.remove(widgetIdRef.current);
        } catch {
          // Ignore unmount cleanup errors if script unloaded
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey]);

  useEffect(() => {
    if (resetSignal === 0) return;
    setVerified(false);
    onTokenRef.current(null);
    if (widgetIdRef.current !== null && window.hcaptcha) {
      try {
        window.hcaptcha.reset(widgetIdRef.current);
      } catch {
        // Ignore reset failure if widget was already unmounted
      }
    }
  }, [resetSignal]);

  if (!siteKey) {
    return (
      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
        <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
        <span>
          <strong>Security Check Unavailable:</strong> hCaptcha protection is active on authentication, and{' '}
          <code className="font-mono">NEXT_PUBLIC_HCAPTCHA_SITE_KEY</code> is not configured yet.
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex justify-center overflow-x-auto py-1">
        <div ref={containerRef} />
      </div>
      {verified && (
        <p className="text-[11px] font-semibold text-emerald-700 flex items-center justify-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Human verification complete</span>
        </p>
      )}
      {loadError && (
        <p className="text-[11px] font-semibold text-red-600 text-center">{loadError}</p>
      )}
    </div>
  );
}
