import { updateMemberSafe, type Member } from '@/lib/db';
import { DISCORD_ID_PATTERN } from '@/lib/communityAdmission';

/**
 * Computes a user's Discord avatar URL with fallback to default Discord avatars.
 */
export function computeDiscordAvatarUrl(
  id: string,
  avatarHash: string | null,
  discriminator?: string
): string {
  if (avatarHash) {
    const isAnimated = avatarHash.startsWith('a_');
    const ext = isAnimated ? 'gif' : 'png';
    return `https://cdn.discordapp.com/avatars/${id}/${avatarHash}.${ext}?size=256`;
  }
  let index = 0;
  try {
    if (!discriminator || discriminator === '0') {
      index = Number((BigInt(id) >> BigInt(22)) % BigInt(6));
    } else {
      index = Number(discriminator) % 5;
    }
  } catch {
    index = 0;
  }
  return `https://cdn.discordapp.com/embed/avatars/${index}.png`;
}

// Best-effort per-instance throttle. Never store the token or Discord response here.
const nextCheck = new Map<string, number>();
let retryAfter = 0;

export async function syncDiscordAvatar(
  member: Pick<Member, 'id' | 'discord_id' | 'avatar_url'>,
  save = updateMemberSafe
): Promise<string | null> {
  const token = process.env.DISCORD_BOT_TOKEN?.trim();
  const id = member.discord_id;
  const previous = member.avatar_url;
  const now = Date.now();
  if (!token || !id || !DISCORD_ID_PATTERN.test(id) || now < retryAfter ||
      now < (nextCheck.get(id) ?? 0)) return previous;

  for (const [key, until] of nextCheck) {
    if (until <= now) nextCheck.delete(key);
  }
  nextCheck.set(id, now + 5 * 60_000);
  try {
    const response = await fetch('https://discord.com/api/v10/users/' + id, {
      headers: { Authorization: 'Bot ' + token },
      cache: 'no-store',
      signal: AbortSignal.timeout(1500),
    });
    if (response.status === 429) {
      const seconds = Number(response.headers.get('retry-after'));
      retryAfter = now + (Number.isFinite(seconds) && seconds > 0 ? seconds : 60) * 1000;
    }
    if (!response.ok) return previous;
    const user = await response.json();
    if (user.id !== id || (user.avatar !== null &&
        (typeof user.avatar !== 'string' || !/^(a_)?[a-f0-9]{32}$/i.test(user.avatar)))) return previous;
    if (user.avatar === null && !/^\d{1,4}$/.test(user.discriminator)) return previous;
    const url = computeDiscordAvatarUrl(id, user.avatar, user.discriminator);
    if (url === previous) return previous;

    // A concurrent sign-in or relink must win over this older lookup.
    const { data, error } = await save(member.id, { avatar_url: url }, {
      conditions: { discord_id: id, is_active: true, avatar_url: previous },
    });
    return error || !data ? previous : data.avatar_url;
  } catch {
    // Discord outages must never prevent a member from opening the app.
    return previous;
  }
}
