import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';
import { sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const propertyId = sanitizeText(body.property_id, 60);
    const reason = sanitizeText(body.reason, 200);

    if (!propertyId || !reason) {
      return NextResponse.json({ error: 'Property and report reason are required.' }, { status: 400 });
    }

    const supabase = createPublicClient();
    const { error } = await supabase.from('property_reports').insert({
      property_id: propertyId,
      reporter_name: sanitizeText(body.reporter_name || '', 120) || null,
      reporter_contact: sanitizeText(body.reporter_contact || '', 120) || null,
      reason,
      details: sanitizeText(body.details || '', 1000) || null,
      status: 'open',
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: 'Report submitted for Admin review.' });
  } catch (err) {
    console.error('POST /api/reports error:', err);
    return NextResponse.json({ error: 'Unable to submit report.' }, { status: 500 });
  }
}
