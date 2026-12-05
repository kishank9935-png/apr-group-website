import { createClient } from '@/lib/supabase/server';

export type AppRole = 'seller' | 'admin' | 'super_admin';

export interface AuthContext {
  user: {
    id: string;
    email?: string;
  };
  role: AppRole;
  isBlocked: boolean;
  fullName: string;
  phone: string;
}

export async function getAuthContext(): Promise<AuthContext | null> {
  const supabase = await createClient();
  const { data: userData, error: userErr } = await supabase.auth.getUser();

  if (userErr || !userData?.user) {
    return null;
  }

  const user = userData.user;

  const [{ data: roleRow }, { data: profileRow }] = await Promise.all([
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .maybeSingle(),
    supabase
      .from('profiles')
      .select('full_name, phone, is_blocked')
      .eq('id', user.id)
      .maybeSingle(),
  ]);

  const role = (roleRow?.role as AppRole) || 'seller';

  return {
    user: {
      id: user.id,
      email: user.email,
    },
    role,
    isBlocked: Boolean(profileRow?.is_blocked),
    fullName: profileRow?.full_name || '',
    phone: profileRow?.phone || '',
  };
}

export async function isAdminSession(): Promise<{
  ok: boolean;
  ctx: AuthContext | null;
  accessToken: string | null;
}> {
  const supabase = await createClient();
  const ctx = await getAuthContext();
  if (!ctx || !['admin', 'super_admin'].includes(ctx.role) || ctx.isBlocked) {
    return { ok: false, ctx, accessToken: null };
  }
  const { data: sessionData } = await supabase.auth.getSession();
  return {
    ok: true,
    ctx,
    accessToken: sessionData?.session?.access_token ?? null,
  };
}
