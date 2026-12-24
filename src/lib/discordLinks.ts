import { DISCORD_JOURNAL_REGEX } from '@/lib/discordJournal';

export interface ParsedJournalLink {
  guildId: string;
  channelId: string;
  messageId: string | null;
  canonical: string;
  appUrl: string;
}

// Current Discord client scheme; discord://discord.com/channels/... is the legacy form if this ever breaks.
export function toDiscordAppUrl(guildId: string, channelId: string, messageId?: string | null): string {
  const base = `discord://-/channels/${guildId}/${channelId}`;
  return messageId ? `${base}/${messageId}` : base;
}

export function parseJournalUrl(raw: string | null | undefined): ParsedJournalLink | null {
  const canonical = raw?.trim();
  if (!canonical) return null;
  const match = DISCORD_JOURNAL_REGEX.exec(canonical);
  if (!match) return null;
  const [, guildId, channelId, messageId = null] = match;
  return {
    guildId,
    channelId,
    messageId,
    canonical,
    appUrl: toDiscordAppUrl(guildId, channelId, messageId),
  };
}
