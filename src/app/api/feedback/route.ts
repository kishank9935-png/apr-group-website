import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rating = Number(body.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Please select a rating from 1 to 5 stars.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase.from('website_feedback').insert({
      user_id: userData?.user?.id || null,
      property_id: body.property_id ? sanitizeText(body.property_id, 60) : null,
      rating,
      listing_experience: sanitizeText(body.listing_experience || '', 120) || null,
      admin_support_experience: sanitizeText(body.admin_support_experience || '', 120) || null,
      feedback_text: sanitizeText(body.feedback_text || '', 2000) || null,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Thank you for your feedback!' });
  } catch (err) {
    console.error('POST /api/feedback error:', err);
    return NextResponse.json({ error: 'Unable to save feedback.' }, { status: 500 });
  }
}
