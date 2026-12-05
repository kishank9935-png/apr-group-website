import { NextRequest, NextResponse } from 'next/server';
import { isAdminSession } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const adminCheck = await isAdminSession();
    if (!adminCheck.ok || !adminCheck.accessToken) {
      return NextResponse.json(
        { error: 'Forbidden: Authorized Admin login required.' },
        { status: adminCheck.ctx ? 403 : 401 }
      );
    }

    const payload = await req.json();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const publishableOrAnonKey =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

    const edgeRes = await fetch(`${supabaseUrl}/functions/v1/marketplace-admin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: publishableOrAnonKey,
        Authorization: `Bearer ${adminCheck.accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await edgeRes.json();
    return NextResponse.json(data, { status: edgeRes.status });
  } catch (err) {
    console.error('POST /api/admin/action error:', err);
    return NextResponse.json({ error: 'Admin action failed.' }, { status: 500 });
  }
}
