export const DISCORD_JOURNAL_REGEX = /^https:\/\/(?:ptb\.|canary\.)?discord\.com\/channels\/(\d+)\/(\d+)(?:\/(\d+))?$/;

export function getDiscordJournalUrl(value: string | null | undefined): string | undefined {
  const url = value?.trim();
  return url && DISCORD_JOURNAL_REGEX.test(url) ? url : undefined;
}
