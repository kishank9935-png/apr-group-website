'use client';

import React, { useState } from 'react';
import { Star, CheckCircle2 } from 'lucide-react';

export default function SubmittedFeedbackForm({ propertyId }: { propertyId?: string }) {
  const [rating, setRating] = useState(5);
  const [listingExp, setListingExp] = useState('Smooth & Easy');
  const [adminExp, setAdminExp] = useState('Clear & Helpful');
  const [feedbackText, setFeedbackText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property_id: propertyId || null,
          rating,
          listing_experience: listingExp,
          admin_support_experience: adminExp,
          feedback_text: feedbackText,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit feedback.');
      } else {
        setSubmitted(true);
      }
    } catch {
      setError('Network error while saving feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="p-6 rounded-2xl bg-teal-50 border border-teal-200 text-center space-y-2">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="font-bold text-[#123B68]">Thank You for Your Feedback!</h3>
        <p className="text-xs text-slate-600">
          Your private feedback has been saved for the APR Property Bazaar Admin team.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
      <div>
        <h3 className="text-lg font-extrabold text-[#123B68]">Optional Website Feedback</h3>
        <p className="text-xs text-slate-500">
          Share your experience privately with our Admin team to help us improve Property Bazaar. (Optional — does not affect property approval.)
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#123B68] mb-1.5">Overall Experience Rating (1–5 Stars)</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setRating(n)}
              className="p-1.5 rounded-lg hover:bg-amber-50 transition"
              aria-label={`Rate ${n} stars`}
            >
              <Star className={`w-6 h-6 ${n <= rating ? 'fill-amber-400 text-amber-500' : 'text-slate-300'}`} />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[#123B68] mb-1">Listing Experience</label>
          <select
            value={listingExp}
            onChange={(e) => setListingExp(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="Smooth & Easy">Smooth &amp; Easy</option>
            <option value="Good">Good</option>
            <option value="Needs Improvement">Needs Improvement</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#123B68] mb-1">Admin / Guidance Clarity</label>
          <select
            value={adminExp}
            onChange={(e) => setAdminExp(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 text-sm bg-white"
          >
            <option value="Clear & Helpful">Clear &amp; Helpful</option>
            <option value="Satisfactory">Satisfactory</option>
            <option value="Could Be Better">Could Be Better</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#123B68] mb-1">Written Feedback</label>
        <textarea
          rows={3}
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          placeholder="Any suggestions or comments..."
          className="w-full p-3 rounded-lg border border-slate-300 text-sm"
        />
      </div>

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-2.5 rounded-xl bg-[#123B68] hover:bg-[#2785A8] text-white font-bold text-xs transition"
      >
        {submitting ? 'Sending Feedback...' : 'Submit Private Feedback'}
      </button>
    </form>
  );
}
