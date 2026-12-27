import webpush from 'web-push';
import { DateTime } from 'luxon';
import { sleepRoutes, snoozeEnabled, WAKE_UP, type PushAction } from '@/lib/pushActions';
import { supabaseAdmin } from '@/lib/db';

export function pushTtlBefore(deadline: DateTime, now: DateTime, maxSeconds: number): number {
  if (!deadline.isValid || !now.isValid) return 0;
  return Math.max(0, Math.min(maxSeconds, Math.floor(deadline.diff(now, 'seconds').seconds)));
}

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '';
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY || '';
const vapidSubject = process.env.VAPID_SUBJECT || 'mailto:admin@example.com';

if (vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
}

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  badge?: string;
  tag?: string;
  actions?: PushAction[];
  // Internal only. Strip before serializing even if issuance fails.
  peer?: { recipient: string; target: string; cycle: string; bedtime: DateTime };
  personal?: {
    memberId: string;
    version?: string;
    cycle: string;
    action: keyof typeof sleepRoutes;
    start?: string | null;
    snooze?: { subscription: string; bedtime: DateTime; deadline: DateTime };
  };
}

export interface PushSubscriptionKeys {
  p256dh: string;
  auth: string;
}

export interface PushSubscriptionData {
  id?: string;
  rotationDigest?: string | null;
  endpoint: string;
  keys: PushSubscriptionKeys;
}

async function reminderRef(recipient: string, target: string, cycle: string, bedtime: DateTime, deadline: DateTime, subscription?: string) {
  try {
    const { data, error } = await supabaseAdmin.from('reminder_actions').insert({
      member_id: recipient, target_id: target, cycle_date: cycle,
      bedtime: bedtime.toISO(), expires_at: deadline.toISO(), subscription_id: subscription,
    }).select('id').single();
    if (!error && data?.id) return 'v1.' + data.id;
  } catch {
    // Keep the journal shortcut available during a database outage.
  }
}

async function wirePayload({ personal, peer, ...payload }: PushPayload) {
  if (peer) {
    const actions = payload.actions?.filter(item => item.action === 'open_journal') ?? [];
    if (process.env.COMMUNITY_PUSH_ACTIONS === 'true' && peer.recipient !== peer.target) {
      const { recipient, target, cycle, bedtime } = peer;
      const reminder = await reminderRef(recipient, target, cycle, bedtime, bedtime.plus({ minutes: 30 }));
      if (reminder) return { ...payload, reminder, actions: [...actions, { action: 'nagged', title: 'Nagged!' }] };
    }
    return { ...payload, actions };
  }
  if (!personal) return payload;
  const { memberId, version, cycle, action, start } = personal;
  const journal = payload.actions?.filter(item => item.action === 'open_journal') ?? [];
  if (process.env.PERSONAL_PUSH_ACTIONS === 'true' && version &&
      (action === 'wake_up' ? start : payload.actions?.some(item => item.action === action))) {
    try {
      const { data, error } = await supabaseAdmin.rpc('issue_personal_push', {
        p_member: memberId, p_action: sleepRoutes[action], p_cycle: cycle,
        p_version: version, p_start: start ?? null,
      });
      if (!error && typeof data === 'string') {
        const snooze = personal.snooze;
        if (snooze && action === 'in_bed' && snoozeEnabled() &&
            (!journal.length || process.env.SNOOZE_PUSH_ACTIONS === 'prefer-snooze') &&
            snooze.deadline > DateTime.utc().plus({ minutes: 10 })) {
          const reminder = await reminderRef(memberId, memberId, cycle, snooze.bedtime, snooze.deadline, snooze.subscription);
          if (reminder) return { ...payload, sleepRef: 'v1.' + data, reminder,
            actions: [...(payload.actions ?? []).filter(a => a.action === 'in_bed'), { action: 'snooze', title: 'Snooze 10m' }] };
        }
        return { ...payload, sleepRef: 'v1.' + data,
          actions: action === 'wake_up' ? [WAKE_UP, ...journal] : payload.actions };
      }
    } catch {
      // A reference outage must not prevent delivery of the reminder.
    }
  }
  return { ...payload, actions: journal };
}

/**
 * Sends a web push notification to a specific client subscription.
 * Handles WebPushError with statusCode inspection (404 Not Found / 410 Gone)
 * and automatically deletes dead or uninstalled subscription endpoints from Supabase.
 */
export async function sendPushNotification(
  subscription: PushSubscriptionData,
  payload: PushPayload,
  ttlSeconds?: number
): Promise<{ success: boolean; statusCode?: number; error?: string; pruned?: boolean }> {
  try {
    const res = await webpush.sendNotification(
      {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.keys.p256dh,
          auth: subscription.keys.auth,
        },
      },
      JSON.stringify(await wirePayload(payload)),
      ttlSeconds === undefined ? undefined : { TTL: ttlSeconds }
    );

    return {
      success: true,
      statusCode: res.statusCode,
    };
  } catch (err: unknown) {
    const webPushErr = err as { statusCode?: number; message?: string };
    const statusCode = webPushErr.statusCode;
    let pruned = false;

    // Prune stale/expired endpoints (404 Not Found, 410 Gone)
    if (statusCode === 404 || statusCode === 410) {
      try {
        let deletion = supabaseAdmin.from('push_subscriptions').delete()
          .eq('endpoint', subscription.endpoint)
          .eq('p256dh_key', subscription.keys.p256dh)
          .eq('auth_key', subscription.keys.auth);
        if (subscription.id) deletion = deletion.eq('id', subscription.id);
        if (subscription.rotationDigest !== undefined) {
          deletion = subscription.rotationDigest === null
            ? deletion.is('rotation_digest', null)
            : deletion.eq('rotation_digest', subscription.rotationDigest);
        }
        const { data, error } = await deletion.select('id');
        pruned = !error && Boolean(data?.length);
        if (error) console.error('[PushServer] Failed to prune dead subscription');
      } catch {
        console.error('[PushServer] Failed to prune dead subscription');
      }
    }

    return {
      success: false,
      statusCode,
      error: webPushErr.message || 'Unknown push error',
      pruned,
    };
  }
}

/**
 * Sends push notifications to an array of subscriptions (e.g., multiple devices belonging to a member).
 * Automatically continues delivery to remaining devices even if one device fails or is pruned.
 */
export async function sendPushToMemberSubscriptions(
  subscriptions: PushSubscriptionData[],
  payload: PushPayload
): Promise<{ total: number; sent: number; failed: number; pruned: number }> {
  let sent = 0;
  let failed = 0;
  let pruned = 0;

  for (const sub of subscriptions) {
    const res = await sendPushNotification(sub, payload);
    if (res.success) {
      sent++;
    } else {
      failed++;
      if (res.pruned) {
        pruned++;
      }
    }
  }

  return {
    total: subscriptions.length,
    sent,
    failed,
    pruned,
  };
}

export { webpush };
