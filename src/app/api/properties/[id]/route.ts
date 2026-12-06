import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  isBhadohiLocationText,
  isValidBhadohiPin,
  sanitizeText,
} from '@/lib/validators';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const supabase = await createClient();
    const { data: userData, error: userErr } = await supabase.auth.getUser();

    if (userErr || !userData?.user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { data: existing, error: findErr } = await supabase
      .from('properties')
      .select('id, seller_id, status, title, category_id, listing_type, area_value, area_unit, locality, pin_code, description')
      .eq('id', id)
      .eq('seller_id', userData.user.id)
      .maybeSingle();

    if (findErr || !existing) {
      return NextResponse.json({ error: 'Property not found or access denied.' }, { status: 404 });
    }

    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if (body.title !== undefined) updates.title = sanitizeText(body.title, 180);
    if (body.category_id !== undefined) updates.category_id = sanitizeText(body.category_id, 60);
    if (body.listing_type !== undefined) updates.listing_type = sanitizeText(body.listing_type, 20);
    if (body.description !== undefined) updates.description = sanitizeText(body.description, 4000);
    if (body.area_value !== undefined) updates.area_value = Number(body.area_value);
    if (body.area_unit !== undefined) updates.area_unit = sanitizeText(body.area_unit, 30);
    if (body.locality !== undefined) {
      const loc = sanitizeText(body.locality, 140);
      if (!isBhadohiLocationText(loc)) {
        return NextResponse.json({ error: 'Locality must be inside Bhadohi district.' }, { status: 400 });
      }
      updates.locality = loc;
    }
    if (body.pin_code !== undefined) {
      const pin = sanitizeText(body.pin_code, 6);
      if (!isValidBhadohiPin(pin)) {
        return NextResponse.json({ error: 'Invalid Bhadohi PIN code.' }, { status: 400 });
      }
      updates.pin_code = pin;
    }
    if (body.public_location_summary !== undefined) {
      updates.public_location_summary = sanitizeText(body.public_location_summary, 220);
    }
    if (body.features !== undefined && typeof body.features === 'object') {
      updates.features = body.features;
    }

    // If asking price changed on an approved property, also force re-approval
    let askingPriceChanged = false;
    if (body.original_asking_price !== undefined && Number(body.original_asking_price) > 0) {
      const { data: priv } = await supabase
        .from('property_private_details')
        .select('original_asking_price')
        .eq('property_id', id)
        .single();

      if (priv && Number(priv.original_asking_price) !== Number(body.original_asking_price)) {
        askingPriceChanged = true;
        await supabase
          .from('property_private_details')
          .update({
            original_asking_price: Number(body.original_asking_price),
            updated_at: new Date().toISOString(),
          })
          .eq('property_id', id)
          .eq('seller_id', userData.user.id);
      }
    }

    if (askingPriceChanged && existing.status === 'approved') {
      updates.status = 'pending';
    }

    const { data: updated, error: updErr } = await supabase
      .from('properties')
      .update(updates)
      .eq('id', id)
      .eq('seller_id', userData.user.id)
      .select('id, property_code, status, updated_at')
      .single();

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      property: updated,
      reapprovalTriggered: updated.status === 'pending' && existing.status === 'approved',
    });
  } catch (err) {
    console.error('PATCH /api/properties/[id] error:', err);
    return NextResponse.json({ error: 'Unable to update property.' }, { status: 500 });
  }
}
