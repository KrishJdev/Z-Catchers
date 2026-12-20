import { DateTime } from 'luxon';
import { after } from 'next/server';
import { getMemberByIdSafe, isSupabaseConfigured, supabaseAdmin } from '@/lib/db';
import { sendPushNotification } from '@/lib/pushServer';
import { loadRosterSleepEvidence, resolveRosterSleep } from '@/lib/rosterSleep';
import { getPreviousScheduledBedtime } from '@/lib/sleepEngine';

export function scheduleStrikeCorrectionNotice(memberId: string, correctionId: string, cycleDate: string) {
  if (!isSupabaseConfigured || !process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || !process.env.VAPID_PRIVATE_KEY) return;
  try {
    after(async () => {
      try {
        await sendStrikeCorrectionNotice(memberId, correctionId, cycleDate);
      } catch {
        console.warn('[moderation] Could not deliver a strike correction notice.');
      }
    });
  } catch {
    console.warn('[moderation] Could not schedule a strike correction notice.');
  }
}

export async function sendStrikeCorrectionNotice(memberId: string, correctionId: string, cycleDate: string) {
  // Corrections can be retried with the same ID. Claim once even when alerts
  // are suppressed so a replay cannot deliver a late notification.
  const { error: claimError } = await supabaseAdmin.from('notification_logs').insert({
    member_id: memberId, notification_type: 'STAFF_STRIKE_CORRECTION:' + correctionId, local_date: cycleDate,
  });
  if (claimError?.code === '23505' || claimError?.code === '23503') return;
  if (claimError) throw claimError;

  const now = DateTime.utc();
  const [profile, evidenceByMember] = await Promise.all([
    getMemberByIdSafe(memberId, { requireFresh: true }),
    loadRosterSleepEvidence(now, memberId),
  ]);
  if (profile.error) throw profile.error;
  if (!profile.data?.is_active || !profile.data.discord_id) return;

  const evidence = evidenceByMember.get(memberId);
  const { member } = resolveRosterSleep(profile.data, now, evidence);
  const previous = getPreviousScheduledBedtime(member, now);
  const previousCycle = previous.cycleEveningDate;
  const recentSleep = member.last_wake_cycle_date === previousCycle ||
    evidence?.wakeDates.has(previousCycle) || evidence?.inBedAt.has(previousCycle) ||
    evidence?.checkins.has(previousCycle);
  if (member.is_in_bed || (recentSleep && now < previous.bedtimeDateTime.plus({ hours: 8 }))) return;

  const { data: subscriptions, error } = await supabaseAdmin.from('push_subscriptions')
    .select('id,endpoint,p256dh_key,auth_key,rotation_digest')
    .eq('member_id', memberId).eq('notify_personal', true);
  if (error) throw error;

  await Promise.all((subscriptions ?? []).map(device => sendPushNotification({
    id: device.id, endpoint: device.endpoint, rotationDigest: device.rotation_digest,
    keys: { p256dh: device.p256dh_key, auth: device.auth_key },
  }, {
    title: 'Z Catchers',
    body: 'Your strike history was updated. Sign in to review it.',
    url: '/',
    tag: 'strike-correction-' + correctionId,
  }, 300)));
}
