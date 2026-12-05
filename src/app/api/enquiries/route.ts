import { NextRequest, NextResponse } from 'next/server';
import { createPublicClient } from '@/lib/supabase/server';
import { isValidIndianMobile, normalizePhone, sanitizeText } from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const propertyId = sanitizeText(body.property_id, 60);
    const buyerName = sanitizeText(body.buyer_name, 120);
    const buyerMobile = normalizePhone(String(body.buyer_mobile || ''));
    const buyerEmail = sanitizeText(body.buyer_email || '', 160);
    const preferredCallbackTime = sanitizeText(body.preferred_callback_time || '', 80);
    const message = sanitizeText(body.message || '', 1000);

    if (!propertyId) {
      return NextResponse.json({ error: 'Property reference is required.' }, { status: 400 });
    }
    if (!buyerName || buyerName.length < 2) {
      return NextResponse.json({ error: 'Please enter your full name.' }, { status: 400 });
    }
    if (!isValidIndianMobile(buyerMobile)) {
      return NextResponse.json({ error: 'Please enter a valid 10-digit mobile number.' }, { status: 400 });
    }

    const supabase = createPublicClient();

    // Verify property is approved, available, and in Bhadohi
    const { data: prop, error: propErr } = await supabase
      .from('properties')
      .select('id, property_code')
      .eq('id', propertyId)
      .eq('status', 'approved')
      .eq('availability', 'available')
      .eq('district', 'Bhadohi')
      .maybeSingle();

    if (propErr || !prop) {
      return NextResponse.json(
        { error: 'This property is not currently available for enquiries.' },
        { status: 404 }
      );
    }

    // Insert without .select() because anon cannot read private buyer enquiries
    const { error: insErr } = await supabase.from('buyer_enquiries').insert({
      property_id: prop.id,
      property_code: prop.property_code,
      buyer_name: buyerName,
      buyer_mobile: buyerMobile,
      buyer_email: buyerEmail || null,
      preferred_callback_time: preferredCallbackTime || null,
      message: message || null,
      status: 'new',
    });

    if (insErr) {
      console.error('buyer_enquiries insert error:', insErr);
      return NextResponse.json({ error: 'Failed to submit callback request.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Your enquiry has been submitted successfully. Our property team will contact you soon.',
    });
  } catch (err) {
    console.error('POST /api/enquiries error:', err);
    return NextResponse.json({ error: 'Unable to submit enquiry right now.' }, { status: 500 });
  }
}
