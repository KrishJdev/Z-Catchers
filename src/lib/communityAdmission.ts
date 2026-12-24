import { supabaseAdmin } from '@/lib/db';

export const DISCORD_ID_PATTERN = /^[0-9]{1,20}$/;
export const COMMUNITY_ADMISSION_ACTIONS = ['approve', 'revoke', 'block', 'lift'] as const;
export type CommunityAdmissionAction = typeof COMMUNITY_ADMISSION_ACTIONS[number];

export function getCommunityGuildId(): string | null {
  const id = process.env.DISCORD_COMMUNITY_GUILD_ID?.trim();
  return id && DISCORD_ID_PATTERN.test(id) ? id : null;
}

export async function getCommunityAdmission(discordId: string) {
  const { data, error } = await supabaseAdmin.rpc('get_community_admission', { p_discord_id: discordId });
  if (error || !data || typeof data.blocked !== 'boolean' || typeof data.approved !== 'boolean' ||
      typeof data.existing !== 'boolean') {
    throw new Error('Community admission is temporarily unavailable. Try signing in again shortly.');
  }
  return data as { blocked: boolean; approved: boolean; existing: boolean };
}

export async function verifyCommunityGuild(accessToken: string, discordId: string): Promise<string | null> {
  const guildId = getCommunityGuildId();
  if (!guildId) {
    throw new Error('Community Discord verification is unavailable. Contact the Owner.');
  }
  const response = await fetch(`https://discord.com/api/v10/users/@me/guilds/${guildId}/member`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  }).catch(() => null);
  if (response?.status === 404) {
    const error = await response.json().catch(() => null);
    if (error?.code === 10007) return null; // Unknown Member
  }
  const membership = response?.ok ? await response.json().catch(() => null) : null;
  if (membership?.user?.id !== discordId) {
    throw new Error('Could not verify your community Discord membership. Try signing in again shortly.');
  }
  return membership.pending ? null : guildId;
}
