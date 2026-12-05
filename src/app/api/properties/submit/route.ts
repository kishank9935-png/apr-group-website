import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import {
  normalizePhone,
  sanitizeText,
  validatePropertySubmission,
} from '@/lib/validators';

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: userData, error: userErr } = await supabase.auth.getUser();

    if (userErr || !userData?.user) {
      return NextResponse.json(
        { error: 'Please sign in as a registered seller before submitting a property.' },
        { status: 401 }
      );
    }

    const user = userData.user;

    const { data: profile } = await supabase
      .from('profiles')
      .select('is_blocked')
      .eq('id', user.id)
      .maybeSingle();

    if (profile?.is_blocked) {
      return NextResponse.json(
        { error: 'Your seller account is currently suspended. Please contact APR Group support.' },
        { status: 403 }
      );
    }

    const body = await req.json();

    const input = {
      seller_full_name: sanitizeText(body.seller_full_name, 120),
      seller_mobile: normalizePhone(String(body.seller_mobile || '')),
      seller_email: sanitizeText(body.seller_email || user.email || '', 160),
      title: sanitizeText(body.title, 180),
      category_id: sanitizeText(body.category_id, 60),
      listing_type: sanitizeText(body.listing_type, 20),
      description: sanitizeText(body.description, 4000),
      area_value: Number(body.area_value),
      area_unit: sanitizeText(body.area_unit, 30),
      original_asking_price: Number(body.original_asking_price),
      state: 'Uttar Pradesh',
      district: 'Bhadohi',
      location_id: body.location_id ? String(body.location_id) : null,
      locality: sanitizeText(body.locality, 140),
      pin_code: sanitizeText(body.pin_code, 6),
      public_location_summary: sanitizeText(
        body.public_location_summary || `${body.locality}, Bhadohi, Uttar Pradesh - ${body.pin_code}`,
        220
      ),
      features: typeof body.features === 'object' && body.features !== null ? body.features : {},
      ownership_declaration_accepted: Boolean(body.ownership_declaration_accepted),
      agreement_id: sanitizeText(body.agreement_id, 60),
      agreement_version: sanitizeText(body.agreement_version || 'v1.0', 20),
      consent_accepted: Boolean(body.consent_accepted),
    };

    // Enforce Bhadohi-only regardless of client tampering
    if (body.state && body.state !== 'Uttar Pradesh') {
      return NextResponse.json(
        { error: 'Only Uttar Pradesh (Bhadohi district) properties are accepted.' },
        { status: 400 }
      );
    }
    if (body.district && body.district !== 'Bhadohi') {
      return NextResponse.json(
        { error: 'Property Bazaar currently operates exclusively in Bhadohi district.' },
        { status: 400 }
      );
    }

    const validationError = validatePropertySubmission(input);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const images: Array<{ storage_path: string; public_url: string; is_primary?: boolean }> =
      Array.isArray(body.images) ? body.images : [];
    const documents: Array<{ document_type: string; file_name: string; storage_path: string }> =
      Array.isArray(body.documents) ? body.documents : [];

    if (images.length === 0) {
      return NextResponse.json(
        { error: 'Please upload at least one property image before submitting.' },
        { status: 400 }
      );
    }

    // Fetch active seller agreement to snapshot terms
    const { data: agreement, error: agrErr } = await supabase
      .from('seller_agreements')
      .select('id, version, full_terms')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (agrErr || !agreement) {
      return NextResponse.json(
        { error: 'Unable to load active seller agreement.' },
        { status: 500 }
      );
    }

    // Update profile contact info if needed
    await supabase
      .from('profiles')
      .update({
        full_name: input.seller_full_name,
        phone: input.seller_mobile,
        email: input.seller_email || user.email || null,
      })
      .eq('id', user.id);

    // Generate clean unique slug
    const baseSlug = input.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    const uniqueSuffix = Math.random().toString(36).slice(2, 8);
    const slug = `${baseSlug || 'bhadohi-property'}-${uniqueSuffix}`;

    // 1. Insert property (trigger generates property_code and enforces status='pending')
    const { data: createdProp, error: propErr } = await supabase
      .from('properties')
      .insert({
        slug,
        seller_id: user.id,
        title: input.title,
        category_id: input.category_id,
        listing_type: input.listing_type,
        description: input.description,
        area_value: input.area_value,
        area_unit: input.area_unit,
        state: 'Uttar Pradesh',
        district: 'Bhadohi',
        location_id: input.location_id || null,
        locality: input.locality,
        pin_code: input.pin_code,
        public_location_summary: input.public_location_summary,
        features: input.features,
        status: 'pending',
        availability: 'available',
        is_featured: false,
        is_apr_verified: false,
        ownership_type: 'third_party',
      })
      .select('id, property_code, slug')
      .single();

    if (propErr || !createdProp) {
      console.error('Property insert failed:', propErr);
      return NextResponse.json(
        { error: propErr?.message || 'Failed to save property listing.' },
        { status: 400 }
      );
    }

    // 2. Insert private seller & original asking price details
    const { error: privErr } = await supabase.from('property_private_details').insert({
      property_id: createdProp.id,
      seller_id: user.id,
      seller_full_name: input.seller_full_name,
      seller_mobile: input.seller_mobile,
      seller_email: input.seller_email || null,
      original_asking_price: input.original_asking_price,
      ownership_declaration_accepted: input.ownership_declaration_accepted,
    });

    if (privErr) {
      console.error('Private details insert failed:', privErr);
      return NextResponse.json(
        { error: 'Property created partially but private details failed: ' + privErr.message },
        { status: 500 }
      );
    }

    // 3. Insert images
    const imageRows = images.map((img, idx) => ({
      property_id: createdProp.id,
      seller_id: user.id,
      storage_path: img.storage_path,
      public_url: img.public_url,
      is_primary: idx === 0 || Boolean(img.is_primary),
      sort_order: idx,
    }));
    const { error: imgErr } = await supabase.from('property_images').insert(imageRows);
    if (imgErr) {
      console.error('Images insert failed:', imgErr);
      return NextResponse.json(
        { error: 'Failed to attach uploaded images: ' + imgErr.message },
        { status: 500 }
      );
    }

    // 4. Insert optional private verification documents
    if (documents.length > 0) {
      const docRows = documents.map((doc) => ({
        property_id: createdProp.id,
        seller_id: user.id,
        document_type: sanitizeText(doc.document_type || 'ownership_proof', 50),
        file_name: sanitizeText(doc.file_name, 180),
        storage_path: doc.storage_path,
      }));
      const { error: docErr } = await supabase.from('property_documents').insert(docRows);
      if (docErr) {
        console.error('Document insert failed:', docErr);
      }
    }

    // 5. Record seller consent to terms & commission agreement
    const { error: consentErr } = await supabase.from('seller_consents').insert({
      seller_id: user.id,
      property_id: createdProp.id,
      agreement_id: agreement.id,
      agreement_version: agreement.version,
      accepted: true,
      accepted_terms_snapshot: agreement.full_terms,
      ip_address: req.headers.get('x-forwarded-for') || null,
      user_agent: req.headers.get('user-agent') || null,
    });

    if (consentErr) {
      console.error('Consent record warning:', consentErr);
    }

    return NextResponse.json({
      success: true,
      propertyId: createdProp.id,
      propertyCode: createdProp.property_code,
      slug: createdProp.slug,
    });
  } catch (err) {
    console.error('POST /api/properties/submit error:', err);
    return NextResponse.json(
      { error: 'An unexpected error occurred while submitting your property.' },
      { status: 500 }
    );
  }
}
