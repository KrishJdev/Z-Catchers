import { NextResponse } from 'next/server';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/db';
import { parseAppearance } from '@/lib/appearance';

export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'no-store' };

export async function GET() {
  try {
    if (isSupabaseConfigured) {
      const { data, error } = await supabaseAdmin.from('site_appearance').select('winter_enabled,revision').single();
      const appearance = !error && parseAppearance(data);
      if (appearance) return NextResponse.json(appearance, { headers });
    }
  } catch {
    // A failed read is distinct from a confirmed switch back to Warm Dark.
  }
  return NextResponse.json({ error: 'Appearance is temporarily unavailable.' }, { status: 503, headers });
}
