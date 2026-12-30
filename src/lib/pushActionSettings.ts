import { isRevision } from '@/lib/appearance';
import { isSupabaseConfigured, supabaseAdmin } from '@/lib/db';

export type PushFlags = { personal: boolean; community: boolean };

export function ownerSettings(value: unknown) {
  const row = value as Partial<PushFlags & { revision: number }> | null;
  if (typeof row?.personal !== 'boolean' || typeof row.community !== 'boolean' ||
      !isRevision(row.revision)) return null;
  return {
    personal: row.personal, community: row.community, revision: row.revision,
    deployment: {
      personal: process.env.PERSONAL_PUSH_ACTIONS === 'true',
      community: process.env.COMMUNITY_PUSH_ACTIONS === 'true',
    },
  };
}

export async function readPushSettings() {
  if (!isSupabaseConfigured) return null;
  try {
    const { data, error } = await supabaseAdmin.from('push_action_settings')
      .select('personal,community,revision').single();
    return error ? null : ownerSettings(data);
  } catch {
    return null;
  }
}

export async function effectivePushFlags(): Promise<PushFlags> {
  const saved = await readPushSettings();
  return {
    personal: !!saved?.personal && saved.deployment.personal,
    community: !!saved?.community && saved.deployment.community,
  };
}
