import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/db';
import {
  verifyClaimToken,
  isSameOriginMutation,
  SessionUnavailableError,
  startDiscordSession,
  sanitizeMember,
} from '@/lib/auth';
import { isValidTimezone, DAY_KEYS, type WeeklySchedule } from '@/lib/timezone';
import { DateTime } from 'luxon';
import { DISCORD_ID_PATTERN, getCommunityAdmission, getCommunityGuildId } from '@/lib/communityAdmission';
import { punishmentResponse } from '@/lib/punishments';

const DISCORD_JOURNAL_REGEX = /^https:\/\/(ptb\.|canary\.)?discord\.com\/channels\/\d+\/\d+(\/\d+)?$/;
const TIME_FORMAT_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

function hasGuildProof(verifiedGuildId: string | null | undefined): boolean {
  return Boolean(verifiedGuildId && verifiedGuildId === getCommunityGuildId());
}

function readClaim(request: Request) {
  const cookieMatch = (request.headers.get('cookie') || '').match(/(?:^|;\s*)zcatchers_claim_token=([^;]+)/);
  return verifyClaimToken(cookieMatch?.[1]);
}

/**
 * GET: Retrieve the verified Discord identity for onboarding.
 *
 * @param request - Incoming HTTP request with the HttpOnly claim cookie
 * @returns JSON response with verified Discord user details
 */
export async function GET(request: Request) {
  try {
    const payload = readClaim(request);
    if (!payload) {
      return NextResponse.json(
        { valid: false, error: 'Invalid or expired claim session. Please log in with Discord again.' },
        { status: 401 }
      );
    }

    const admission = await getCommunityAdmission(payload.discordId);
    if (admission.blocked || (!admission.approved && !hasGuildProof(payload.verifiedGuildId))) {
      return punishmentResponse({ valid: false, error: 'Your Discord account is not eligible for enrollment.' }, 403);
    }
    return punishmentResponse({
      valid: true,
      discordUser: {
        id: payload.discordId,
        username: payload.discordUsername,
        handle: payload.discordHandle || `@${payload.discordUsername.toLowerCase().replace(/\s+/g, '')}`,
        avatarUrl: payload.avatarUrl,
        isModerator: false,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/**
 * POST: Finalize first-time Discord onboarding.
 * Creates a Discord-linked member with an initial bedtime, timezone, and journal URL.
 *
 * @param request - Incoming HTTP request with the claim cookie and schedule parameters
 * @returns JSON response with revocable session cookie and sanitized member profile
 */
export async function POST(request: Request) {
  try {
    if (!isSameOriginMutation(request)) {
      return NextResponse.json({ error: 'Use a same-origin request.' }, { status: 403 });
    }
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid onboarding request.' }, { status: 400 });
    }
    const {
      option,
      expected_discord_id,
      discord_username,
      discord_handle,
      journal_url,
      bedtime_local,
      wake_time_local = '07:00',
      timezone,
      weekend_bedtime_local,
      weekend_wake_time_local,
      weekly_schedule,
    } = body;

    if (option !== undefined && option !== 'new') {
      return NextResponse.json({ error: 'This endpoint only supports new Discord profiles.' }, { status: 400 });
    }

    const stringFields = ['discord_username', 'discord_handle', 'journal_url', 'bedtime_local',
      'wake_time_local', 'timezone', 'weekend_bedtime_local', 'weekend_wake_time_local'];
    if (stringFields.some(field => body[field] != null && typeof body[field] !== 'string')) {
      return NextResponse.json({ error: 'Onboarding text fields must be strings.' }, { status: 400 });
    }

    // Verify the signed onboarding token
    const payload = readClaim(request);
    if (!payload) {
      return NextResponse.json(
        {
          error:
            'Invalid or expired Discord claim session. Please start the login process again from the Fox Den.',
        },
        { status: 401 }
      );
    }

    if (typeof expected_discord_id !== 'string' || !DISCORD_ID_PATTERN.test(expected_discord_id)) {
      return punishmentResponse({ error: 'Review the Discord account before creating a profile.' }, 400);
    }
    if (expected_discord_id !== payload.discordId) {
      return punishmentResponse({
        code: 'CLAIM_IDENTITY_CHANGED',
        error: 'The Discord account changed. Review the current account before continuing.',
      }, 409);
    }

    // Check if this Discord account already has a profile.
    const { data: existingLinked, error: lookupError } = await supabaseAdmin
      .from('members')
      .select('*')
      .eq('discord_id', payload.discordId)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json({ error: 'Could not look up the Discord profile. Please try again.' }, { status: 503 });
    }
    if (existingLinked && !existingLinked.is_active) {
      return NextResponse.json({ error: 'Your Discord profile is inactive. Contact a moderator.' }, { status: 403 });
    }

    if (existingLinked) {
      return NextResponse.json({ error: 'Your account is already linked. Sign in with Discord to continue.' }, { status: 409 });
    }

    const cleanUsername = (discord_username || payload.discordUsername || '').trim();
    if (!cleanUsername || cleanUsername.length < 2) {
      return NextResponse.json(
        { error: 'Please enter a valid display name (at least 2 characters).' },
        { status: 400 }
      );
    }

    const cleanJournal = (journal_url || '').trim();
    if (!cleanJournal || !DISCORD_JOURNAL_REGEX.test(cleanJournal)) {
      return NextResponse.json(
        {
          error:
            'Invalid Discord Journal Thread URL. Format must match: https://discord.com/channels/{guild}/{thread}',
        },
        { status: 400 }
      );
    }

    const cleanTz = (timezone || '').trim();
    if (!cleanTz || !isValidTimezone(cleanTz)) {
      return NextResponse.json(
        {
          error: `Invalid timezone identifier "${cleanTz}". Please select a valid IANA timezone (e.g. "America/New_York", "Asia/Kolkata").`,
        },
        { status: 400 }
      );
    }

    const cleanBedtime = (bedtime_local || '').trim();
    if (!cleanBedtime || !TIME_FORMAT_REGEX.test(cleanBedtime)) {
      return NextResponse.json(
        { error: 'Bedtime must be in 24-hour "HH:mm" format (e.g. "23:00").' },
        { status: 400 }
      );
    }

    const cleanWakeTime = (wake_time_local || '07:00').trim();
    if (!TIME_FORMAT_REGEX.test(cleanWakeTime)) {
      return NextResponse.json(
        { error: 'Wake time must be in 24-hour "HH:mm" format (e.g. "07:00").' },
        { status: 400 }
      );
    }

    let targetWeeklySchedule: WeeklySchedule;
    if (weekly_schedule !== undefined && weekly_schedule !== null) {
      if (typeof weekly_schedule !== 'object' || Array.isArray(weekly_schedule)) {
        return NextResponse.json(
          { error: 'weekly_schedule must be a valid 7-day schedule object.' },
          { status: 400 }
        );
      }
      for (const day of DAY_KEYS) {
        const ds = weekly_schedule[day];
        if (!ds || typeof ds !== 'object' || typeof ds.bedtime !== 'string' || typeof ds.wake_time !== 'string' || !TIME_FORMAT_REGEX.test(ds.bedtime.trim()) || !TIME_FORMAT_REGEX.test(ds.wake_time.trim())) {
          return NextResponse.json(
            { error: 'Invalid weekly_schedule format. Each day (mon through sun) must specify valid 24h HH:mm bedtime and wake_time.' },
            { status: 400 }
          );
        }
      }
      targetWeeklySchedule = {
        mon: { bedtime: weekly_schedule.mon.bedtime.trim(), wake_time: weekly_schedule.mon.wake_time.trim() },
        tue: { bedtime: weekly_schedule.tue.bedtime.trim(), wake_time: weekly_schedule.tue.wake_time.trim() },
        wed: { bedtime: weekly_schedule.wed.bedtime.trim(), wake_time: weekly_schedule.wed.wake_time.trim() },
        thu: { bedtime: weekly_schedule.thu.bedtime.trim(), wake_time: weekly_schedule.thu.wake_time.trim() },
        fri: { bedtime: weekly_schedule.fri.bedtime.trim(), wake_time: weekly_schedule.fri.wake_time.trim() },
        sat: { bedtime: weekly_schedule.sat.bedtime.trim(), wake_time: weekly_schedule.sat.wake_time.trim() },
        sun: { bedtime: weekly_schedule.sun.bedtime.trim(), wake_time: weekly_schedule.sun.wake_time.trim() },
      };
    } else {
      targetWeeklySchedule = {
        mon: { bedtime: cleanBedtime, wake_time: cleanWakeTime },
        tue: { bedtime: cleanBedtime, wake_time: cleanWakeTime },
        wed: { bedtime: cleanBedtime, wake_time: cleanWakeTime },
        thu: { bedtime: cleanBedtime, wake_time: cleanWakeTime },
        fri: {
          bedtime: weekend_bedtime_local?.trim() && TIME_FORMAT_REGEX.test(weekend_bedtime_local.trim()) ? weekend_bedtime_local.trim() : cleanBedtime,
          wake_time: weekend_wake_time_local?.trim() && TIME_FORMAT_REGEX.test(weekend_wake_time_local.trim()) ? weekend_wake_time_local.trim() : cleanWakeTime,
        },
        sat: {
          bedtime: weekend_bedtime_local?.trim() && TIME_FORMAT_REGEX.test(weekend_bedtime_local.trim()) ? weekend_bedtime_local.trim() : cleanBedtime,
          wake_time: weekend_wake_time_local?.trim() && TIME_FORMAT_REGEX.test(weekend_wake_time_local.trim()) ? weekend_wake_time_local.trim() : cleanWakeTime,
        },
        sun: { bedtime: cleanBedtime, wake_time: cleanWakeTime },
      };
    }

    const matchingDay = DAY_KEYS.find(day => targetWeeklySchedule[day].bedtime === targetWeeklySchedule[day].wake_time);
    if (matchingDay) {
      return NextResponse.json(
        { error: `Invalid schedule for "${matchingDay}": Bedtime and wake time cannot be identical.` },
        { status: 400 }
      );
    }

    const insertPayload: Record<string, unknown> = {
      discord_username: cleanUsername,
      discord_handle: discord_handle?.trim() || null,
      verified_discord_handle: payload.discordHandle ?? null,
      avatar_url: payload.avatarUrl,
      journal_url: cleanJournal,
      bedtime_local: targetWeeklySchedule.mon.bedtime,
      wake_time_local: targetWeeklySchedule.mon.wake_time,
      timezone: cleanTz,
      weekly_schedule: targetWeeklySchedule,
      strike_cycle_month: DateTime.utc().toFormat('yyyy-MM'),
    };

    if (targetWeeklySchedule.sat.bedtime) {
      insertPayload.weekend_bedtime_local = targetWeeklySchedule.sat.bedtime;
    }
    if (targetWeeklySchedule.sat.wake_time) {
      insertPayload.weekend_wake_time_local = targetWeeklySchedule.sat.wake_time;
    }

    const guildVerified = hasGuildProof(payload.verifiedGuildId);
    const { data: createdMember, error: insertErr } = await supabaseAdmin.rpc('create_admitted_profile', {
      p_discord_id: payload.discordId, p_guild_verified: guildVerified, p_profile: insertPayload,
    });
    if (insertErr?.code === 'PT403') {
      return punishmentResponse({ error: insertErr.message }, 403);
    }
    if (insertErr?.code === '23505') {
      return NextResponse.json({ error: 'Your profile was already created. Sign in with Discord to continue.' }, { status: 409 });
    }
    if (insertErr || createdMember?.discord_id !== payload.discordId) {
      return NextResponse.json(
        { error: 'Failed to create the Discord profile. Please try again.' },
        { status: 500 }
      );
    }

    const response = NextResponse.json(
      {
        success: true,
        member: sanitizeMember(createdMember),
        message: `Welcome to Z Catchers, ${createdMember.discord_username}! Your Discord account is linked.`,
      },
      { status: 201 }
    );

    await startDiscordSession(response, createdMember, guildVerified);
    response.cookies.set({ name: 'zcatchers_claim_token', value: '', maxAge: 0, path: '/' });
    return response;
  } catch (err: unknown) {
    if (err instanceof SessionUnavailableError) {
      return NextResponse.json({ error: 'Your profile was created. Sign in with Discord to continue.' }, { status: 503 });
    }
    const message = err instanceof Error ? err.message : 'Unknown server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
