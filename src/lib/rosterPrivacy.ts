import type { ActiveNightlyStrikeLog, Member } from '@/lib/db';

export function rosterStrikeLog(log?: ActiveNightlyStrikeLog | null) {
  if (log == null) return log;
  const { reason: _reason, ...publicLog } = log;
  return publicLog;
}

export function withoutMetastrikeReasons(member: Member & { metastrike_reason?: unknown }): Member {
  const { metastrike_reason: _legacyReason, ...rest } = member;
  return {
    ...rest,
    ...(rest.tonight_strike_log !== undefined && { tonight_strike_log: rosterStrikeLog(rest.tonight_strike_log) }),
    ...(rest.convertible_strike_log !== undefined && { convertible_strike_log: rosterStrikeLog(rest.convertible_strike_log) }),
  };
}

/** Active schedule and current community status used by roster cards. */
export function sharedRosterMember(member: Member): Member {
  return {
    id: member.id,
    discord_username: member.discord_username,
    discord_handle: member.discord_handle,
    avatar_url: member.avatar_url,
    journal_url: member.journal_url,
    role: member.role,
    is_active: member.is_active,
    bedtime_local: member.bedtime_local,
    wake_time_local: member.wake_time_local,
    timezone: member.timezone,
    weekly_schedule: member.weekly_schedule,
    weekend_bedtime_local: member.weekend_bedtime_local,
    weekend_wake_time_local: member.weekend_wake_time_local,
    is_in_bed: member.is_in_bed,
    is_woke_up: member.is_woke_up,
    last_wake_cycle_date: member.is_woke_up ? member.last_wake_cycle_date : undefined,
  };
}

/** Own profile and the schedule and sleep controls available in the staff roster. */
export function privateMemberFields(member: Member): Member {
  return {
    ...sharedRosterMember(member),
    discord_id: member.discord_id,
    verified_discord_handle: member.verified_discord_handle,
    pending_bedtime_local: member.pending_bedtime_local,
    pending_wake_time_local: member.pending_wake_time_local,
    pending_timezone: member.pending_timezone,
    pending_effective_at: member.pending_effective_at,
    pending_weekly_schedule: member.pending_weekly_schedule,
    pending_weekend_bedtime_local: member.pending_weekend_bedtime_local,
    pending_weekend_wake_time_local: member.pending_weekend_wake_time_local,
    onboarding_completed: member.onboarding_completed,
    created_at: member.created_at,
    updated_at: member.updated_at,
    in_bed_at: member.in_bed_at,
    last_notified_stage: member.last_notified_stage,
    last_notified_cycle_date: member.last_notified_cycle_date,
    last_woke_up_at: member.last_woke_up_at,
    last_wake_cycle_date: member.last_wake_cycle_date,
    strikes_used: member.strikes_used,
    strikes_count: member.strikes_count,
    metastrikes_used: member.metastrikes_used,
    metastrikes_count: member.metastrikes_count,
    strike_cycle_month: member.strike_cycle_month,
  };
}
