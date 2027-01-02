import { NextResponse } from 'next/server';
import { modIssue } from './modFeedback';
import { errorFeedback } from './errorMessages';
import { canModerateTarget, getRequestSession, isSameOriginMutation, ownsDiscordProfile, verifyModeratorSession, type StaffActor } from '@/lib/auth';
import { removeInMemorySleepLog, supabaseAdmin, type Member } from '@/lib/db';

function staffFailure(status: number) {
  const issue = modIssue(status);
  return NextResponse.json({ ...issue, success: false, error: errorFeedback(issue).message },
    { status, headers: { 'Cache-Control': 'private, no-store' } });
}

export function staffIdentity(actor: StaffActor) {
  return { p_actor_id: actor.id, p_actor_discord_id: actor.discordId };
}

export function staffWriteError(error: { code?: string; message?: string } | null) {
  if (error?.code && /^PT(400|401|403|404|409|428)$/.test(error.code)) {
    return staffFailure(Number(error.code.slice(2)));
  }
  console.error('[moderation] Staff write failed:', error?.code);
  return staffFailure(503);
}

export async function authorizeProfileAction(request: Request, target: Member, explicitStaffAction = false) {
  if (!isSameOriginMutation(request)) {
    return staffFailure(403);
  }
  if (!explicitStaffAction && ownsDiscordProfile(await getRequestSession(request), target)) return null;

  const auth = await verifyModeratorSession(request);
  if (!auth.authorized) {
    return staffFailure(auth.status);
  }
  if (!target.is_active ||
      !canModerateTarget(auth.actor, target, { allowOwnerSelf: explicitStaffAction })) {
    return staffFailure(403);
  }
  return auth.actor;
}

export function staffCorrectionReason(value: unknown) {
  const reason = typeof value === 'string' ? value.trim() : '';
  return reason && Array.from(reason).length <= 500
    ? reason
    : staffFailure(400);
}

export function checkStaffSleepVersion(member: Member, reviewedVersion: unknown): Response | null {
  if (typeof reviewedVersion !== 'string' || reviewedVersion !== member.updated_at) {
    return staffFailure(409);
  }
  return null;
}

export async function cancelOwnSleepCheckIn(member: Member, cycleDate: string, clearPending: boolean) {
  const { data, error } = await supabaseAdmin.rpc('cancel_own_sleep_check_in', {
    p_member_id: member.id,
    p_discord_id: member.discord_id,
    p_cycle: cycleDate,
    p_clear_pending: clearPending,
    p_expected_updated_at: member.updated_at,
  });
  if (error || !data) {
    if (error?.code === 'PT403' || error?.code === 'PT409') {
      return staffFailure(Number(error.code.slice(2)));
    }
    console.error('[sleep] Check-in cancellation failed:', error?.code);
    return staffFailure(500);
  }
  removeInMemorySleepLog(member.id, cycleDate);
  return { ...data, is_in_bed: false, in_bed_at: null, is_woke_up: false } as Member;
}
