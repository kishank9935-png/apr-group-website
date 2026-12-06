'use client';

import React, { useState } from 'react';
import { X, PhoneCall, CheckCircle2, ShieldCheck } from 'lucide-react';
import { trackGaEvent } from '@/lib/analytics';

interface CallbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  property: {
    id: string;
    property_code: string;
    title: string;
    public_location_summary: string;
  } | null;
}

export default function CallbackModal({ isOpen, onClose, property }: CallbackModalProps) {
  const [buyerName, setBuyerName] = useState('');
  const [buyerMobile, setBuyerMobile] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [preferredTime, setPreferredTime] = useState('Morning (10 AM - 1 PM)');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen || !property) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!property) return;
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: property.id,
          buyer_name: buyerName,
          buyer_mobile: buyerMobile,
          buyer_email: buyerEmail,
          preferred_callback_time: preferredTime,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit enquiry.');
      } else {
        trackGaEvent('property_enquiry', { property_code: property.property_code });
        setSuccessMsg(
          data.message ||
            'Your enquiry has been submitted successfully. Our property team will contact you soon.'
        );
        setBuyerName('');
        setBuyerMobile('');
        setBuyerEmail('');
        setMessage('');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setSuccessMsg('');
    setError('');
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 bg-[#123B68] text-white">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-teal-300" />
            <div>
              <h3 className="font-bold text-base">Request a Callback</h3>
              <p className="text-xs text-slate-300">Property ID: {property.property_code}</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {successMsg ? (
            <div className="text-center py-6 space-y-4">
              <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
              <h4 className="text-lg font-extrabold text-[#123B68]">Callback Requested!</h4>
              <p className="text-sm text-slate-600 leading-relaxed">{successMsg}</p>
              <button
                onClick={handleClose}
                className="px-6 py-2.5 rounded-xl bg-[#123B68] text-white font-bold text-sm"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-100">
                <div className="text-xs font-bold text-[#2785A8]">{property.property_code}</div>
                <div className="text-sm font-bold text-[#123B68] line-clamp-1">{property.title}</div>
                <div className="text-xs text-slate-600">{property.public_location_summary}</div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Mobile Number *</label>
                  <input
                    type="tel"
                    required
                    pattern="[6-9][0-9]{9}"
                    value={buyerMobile}
                    onChange={(e) => setBuyerMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#123B68] mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Preferred Callback Time</label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm bg-white"
                >
                  <option value="Morning (10 AM - 1 PM)">Morning (10 AM - 1 PM)</option>
                  <option value="Afternoon (1 PM - 4 PM)">Afternoon (1 PM - 4 PM)</option>
                  <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                  <option value="Anytime">Anytime</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123B68] mb-1">Enquiry Message</label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your visit availability or questions about this property..."
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm focus:outline-none focus:border-[#2785A8]"
                />
              </div>

              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#168C91] shrink-0" />
                <span>Your contact details remain private and are used solely by our property team to coordinate your callback.</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#168C91] hover:bg-[#123B68] text-white font-bold text-sm transition disabled:opacity-60"
              >
                {loading ? 'Submitting Request...' : 'Submit Callback Request'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
