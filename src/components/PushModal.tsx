'use client';

import { ResponsiveDialog } from '@/components/ResponsiveDialog';
import { ActionFeedback } from './ActionFeedback';
import { responseError } from '@/lib/errors';
import { errorFeedback, type Recovery } from '@/lib/errorMessages';
import React, { useState, useEffect } from 'react';
import { FoxMascot } from './FoxMascot';
import { Member } from '@/lib/db';
import {
  X,
  Bell,
  BellOff,
  AlertTriangle,
  Send,
  ShieldCheck,
  Moon,
  Clock,
  Sparkles,
  KeyRound,
  Copy,
  Check,
} from 'lucide-react';
import {
  subscribeToPush,
  unsubscribeFromPush,
  getPushDeviceStatus,
  syncPushSubscriptionHealth,
  isPushSupported,
  getNotificationPermission,
  isBraveBrowser,
} from '@/lib/pushClient';

interface PushModalProps {
  isOpen: boolean;
  onClose: () => void;
  isPushEnabled: boolean;
  onPushStateChanged: (enabled: boolean) => void;
  onOpenScheduleModal: () => void;
  currentUser?: Member | null;
  onOpenLogin?: () => void;
  onLogout?: () => void;
}

/**
 * Push notifications preference configuration modal.
 * Configures personal bedtime reminders, community alerts, and Sleep Shield protections.
 *
 * @param props - Push modal properties including member profile and notification state
 * @returns React JSX modal dialog element
 */
export function PushModal({
  isOpen,
  onClose,
  isPushEnabled,
  onPushStateChanged,
  onOpenScheduleModal,
  currentUser,
  onOpenLogin,
  onLogout,
}: PushModalProps) {
  const [repair, setRepair] = useState<'sign_in' | 'retry'>();
  const [savedPreferences, setSavedPreferences] = useState<{ notifyPersonal?: boolean; notifyCommunity?: boolean }>({});
  const [preferenceEdits, setPreferenceEdits] = useState<{ notifyPersonal?: boolean; notifyCommunity?: boolean }>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [testLoading, setTestLoading] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string; recovery?: Recovery } | null>(
    null
  );
  const [isBrave, setIsBrave] = useState<boolean>(false);
  const [copiedBraveUrl, setCopiedBraveUrl] = useState<boolean>(false);

  useEffect(() => {
    isBraveBrowser().then(setIsBrave);
  }, []);

  const memberId = currentUser?.id;

  useEffect(() => {
    setRepair(undefined);
    setFeedback(null);
    setSavedPreferences({});
    setPreferenceEdits({});
    if (!isOpen || !isPushSupported()) return;
    let active = true;
    const refreshStatus = async () => {
      const status = await getPushDeviceStatus();
      if (!active) return;
      setRepair(status.memberId && status.memberId !== memberId ? 'sign_in' : status.repair);
      if (status.memberId === memberId && memberId) {
        setSavedPreferences({ notifyPersonal: status.notifyPersonal, notifyCommunity: status.notifyCommunity });
      }
    };
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PUSH_DEVICE_CHANGED') void refreshStatus();
    };
    void refreshStatus();
    navigator.serviceWorker.addEventListener('message', onMessage);
    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener('message', onMessage);
    };
  }, [isOpen, memberId]);

  if (!isOpen) return null;

  const currentMember = currentUser;
  const supported = isPushSupported();
  const permission = getNotificationPermission();

  const handleEnablePush = async () => {
    if (!currentUser) {
      setFeedback({
        type: 'error',
        message: 'Please log in to your community profile so your Sleep Shield can be calculated.',
      });
      if (onOpenLogin) {
        onClose();
        onOpenLogin();
      }
      return;
    }

    setLoading(true);
    setFeedback(null);

    const result = await subscribeToPush({
      memberId: currentUser.id,
      ...preferenceEdits,
    });

    setLoading(false);

    if (result.success) {
      setSavedPreferences(previous => ({ ...previous, ...preferenceEdits }));
      setPreferenceEdits({});
      onPushStateChanged(true);
      setRepair(undefined);
      setFeedback({
        type: 'success',
        message: isPushEnabled ? 'Notification preferences saved.' : 'Push notifications enabled on this device.',
      });
    } else {
      setFeedback({
        type: 'error',
        recovery: result.repair === 'sign_in' ? 'signIn' : 'checkStatus',
        message: result.error || 'Failed to enable push notifications.',
      });
    }
  };

  const handleRepairPush = async () => {
    if (!memberId) {
      onClose();
      onOpenLogin?.();
      return;
    }
    if (repair === 'sign_in') {
      onLogout?.();
      return;
    }
    const currentPermission = getNotificationPermission();
    if (currentPermission === 'denied') {
      setFeedback({ type: 'error', message: 'Allow notifications in your browser settings, then retry.' });
      return;
    }
    setLoading(true);
    const result = currentPermission === 'default'
      ? await subscribeToPush({ memberId })
      : { success: await syncPushSubscriptionHealth(), error: undefined };
    const status = await getPushDeviceStatus();
    const repairReason = status.memberId && status.memberId !== memberId ? 'sign_in' : status.repair;
    setLoading(false);
    onPushStateChanged(result.success);
    setRepair(result.success ? undefined : repairReason || 'retry');
    setFeedback(result.success ? { type: 'success', message: 'Device alerts repaired.' } : {
      type: 'error',
      recovery: repairReason === 'sign_in' ? 'signIn' : 'checkStatus',
      message: repairReason === 'sign_in'
        ? 'Sign in again with the Discord account that linked this device.'
        : result.error || 'Could not repair device alerts. Try again when online.',
    });
  };

  const handleDisablePush = async () => {
    setLoading(true);
    setFeedback(null);

    const result = await unsubscribeFromPush();
    setLoading(false);

    if (result.success) {
      onPushStateChanged(false);
      setRepair(undefined);
      setFeedback({
        type: 'success',
        message: 'Push notifications disabled on this device.',
      });
    } else {
      setFeedback({
        type: 'error',
        recovery: result.repair === 'sign_in' ? 'signIn' : 'checkStatus',
        message: result.error || 'Failed to disable notifications.',
      });
    }
  };

  const checkDevice = async () => {
    setLoading(true);
    try {
      const status = await getPushDeviceStatus();
      if (status.repair === 'sign_in' || (status.memberId && status.memberId !== memberId)) {
        setRepair('sign_in');
        setFeedback({ type: 'error', message: 'Sign in with the account linked to this device.', recovery: 'signIn' });
      } else if (status.repair === 'retry' && !status.memberId && status.disabled === undefined) {
        setFeedback({ type: 'error', message: 'Device status is unavailable. Reconnect and check again.', recovery: 'checkStatus' });
      } else {
        setRepair(status.repair);
        const enabled = Boolean(status.memberId && !status.disabled && !status.repair);
        if (enabled) setSavedPreferences({ notifyPersonal: status.notifyPersonal, notifyCommunity: status.notifyCommunity });
        onPushStateChanged(enabled);
        setFeedback({ type: status.repair ? 'error' : 'success', message: enabled
          ? 'This device has a saved registration. Check your notifications for delivery.'
          : status.repair ? 'This device needs repair. Review your settings and repair alerts.'
          : 'This device has no confirmed active alerts.' });
      }
    } finally {
      setLoading(false);
    }
  };
  const needsCheck = feedback?.recovery === 'checkStatus' || feedback?.recovery === 'signIn';
  const preferencesChanged = (['notifyPersonal', 'notifyCommunity'] as const).some(key =>
    preferenceEdits[key] !== undefined && preferenceEdits[key] !== savedPreferences[key]);
  const handleSendTestPush = async () => {
    setTestLoading(true);
    setFeedback(null);

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      const res = await fetch('/api/push/test', {
        method: 'POST',
        headers,
      });

      const data = await res.json().catch(() => null);

      if (res.ok && data?.success === true && Number.isSafeInteger(data.delivered) && data.delivered > 0) {
        setFeedback({ type: 'success', message: 'Test notification sent. Check your device notifications.' });
      } else if (res.status === 404) {
        setRepair('retry');
        setFeedback({ type: 'error', message: errorFeedback({ code: 'NO_PUSH_DEVICE' }).message });
      } else if (res.status === 401 || res.status === 403 || res.status === 429) {
        const issue = errorFeedback(responseError(res.status, data, { retryAfter: res.headers.get('Retry-After') }));
        setFeedback({ type: 'error', message: issue.message, recovery: issue.recovery });
      } else {
        setFeedback({ type: 'error', message: 'Could not confirm delivery. Check this device and your notifications.', recovery: 'checkStatus' });
      }
    } catch {
      setFeedback({ type: 'error', message: 'Could not confirm delivery. Check this device and your notifications.', recovery: 'checkStatus' });
    } finally {
      setTestLoading(false);
    }
  };

  return (
    <ResponsiveDialog labelledBy="push-settings-title" onClose={onClose}
      className="max-h-[90dvh] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:max-w-md md:p-6">
        {/* Mobile handle indicator */}
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-night-border md:hidden shrink-0" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-cream-muted hover:bg-night-elevated hover:text-cream-primary transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          aria-label="Close alerts panel"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3.5 mb-5 pr-8">
          <FoxMascot state={isPushEnabled ? 'alert' : 'lantern'} size={38} />
          <div>
            <h2 id="push-settings-title" className="text-lg font-bold text-cream-primary">Notification settings</h2>
            <p className="text-xs text-cream-secondary">
              Real-time Web Push notifications guarded by the Sleep Shield
            </p>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div className="mb-4 space-y-2">
            <ActionFeedback feedback={{ tone: feedback.type, message: feedback.message, recovery: feedback.recovery }}
              busy={loading} actions={{ checkStatus: checkDevice }} />
            {feedback.type === 'error' && (feedback.message.includes('brave://') || isBrave) && (
              <div className="mt-1 rounded-lg border border-night-border bg-night-bg/90 p-2.5 text-cream-secondary">
                <p className="font-semibold text-cream-primary mb-1">To fix this in Brave:</p>
                <ol className="list-decimal list-inside space-y-1.5 text-[11px]">
                  <li>
                    <span>Open a new tab and paste: </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText('brave://settings/privacy');
                        setCopiedBraveUrl(true);
                        setTimeout(() => setCopiedBraveUrl(false), 2500);
                      }}
                      className="inline-flex items-center gap-1 font-mono text-status-amber bg-night-elevated px-1.5 py-0.5 rounded hover:bg-night-border transition-colors [overflow-wrap:anywhere]"
                      title="Click to copy brave://settings/privacy"
                    >
                      <span>brave://settings/privacy</span>
                      {copiedBraveUrl ? <Check className="h-3 w-3 text-status-sage" /> : <Copy className="h-3 w-3" />}
                    </button>
                  </li>
                  <li>Enable &ldquo;Use Google services for push messaging&rdquo;</li>
                  <li>Relaunch Brave and try again</li>
                </ol>
              </div>
            )}
          </div>
        )}

        {repair && (
          <div role="status" className="mb-4 rounded-xl border border-status-amber/40 bg-status-amber/10 p-3.5 text-xs text-cream-secondary">
            <p>Device alerts need repair. {repair === 'sign_in' ? 'Sign out and sign back in with the Discord account that linked this device.' : permission === 'denied' ? 'Allow notifications in your browser settings, then retry.' : 'Retry when you’re online.'}</p>
            <button type="button" disabled={loading || testLoading || (needsCheck && repair !== 'sign_in')} onClick={handleRepairPush} className="min-h-[44px] text-status-amber font-semibold disabled:opacity-50">
              {!currentUser ? 'Sign in with Discord' : repair === 'sign_in' ? 'Sign out' : permission === 'default' ? 'Allow notifications and retry' : 'Retry alert sync'}
            </button>
          </div>
        )}

        {/* Browser Support Warning */}
        {!supported && (
          <div className="mb-4 rounded-xl border border-status-coral/40 bg-status-coral/10 p-3.5 text-xs text-status-coral flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Web Push Not Supported</p>
              <p className="text-[11px] opacity-85 mt-0.5">
                Your current browser does not support Service Worker Push Notifications. If on iOS, tap Share &rarr; Add to Home Screen first.
              </p>
            </div>
          </div>
        )}

        {/* Logged in member badge */}
        {currentUser ? (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-3 rounded-xl border border-night-border bg-night-elevated p-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-2 w-2 rounded-full bg-status-sage" />
              <div>
                <p className="text-xs font-semibold text-cream-primary">
                  @{currentUser.discord_username}
                </p>
                <p className="text-[11px] text-cream-secondary">
                  Bedtime: {currentUser.bedtime_local} • {currentUser.timezone}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onClose();
                  onOpenScheduleModal();
                }}
                className="text-[11px] font-medium text-status-amber hover:underline min-h-[44px] min-w-[44px] flex items-center"
              >
                Edit Schedule
              </button>
              {onLogout && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogout();
                  }}
                  className="text-[11px] font-medium text-cream-muted hover:text-status-coral transition-colors min-h-[44px] min-w-[44px] flex items-center ml-1"
                >
                  Log Out
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mb-4 rounded-xl border border-status-amber/40 bg-status-amber/10 p-3.5 text-xs text-cream-secondary">
            <div className="flex items-start gap-2">
              <KeyRound className="h-4 w-4 text-status-amber shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-status-amber">Log In Required for Sleep Shield</p>
                <p className="text-[11px] text-cream-secondary mt-0.5">
                  Link this device to your profile to receive reminders for your schedule.
                </p>
                {onOpenLogin && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenLogin();
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-status-amber px-3 py-1.5 text-xs font-bold text-night-bg hover:bg-status-amber/90 transition-all min-h-[44px]"
                  >
                    <span>Log In to Profile</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Notification Preferences */}
        <div className="mb-5 space-y-3">
          <label className="text-xs font-bold text-cream-primary uppercase tracking-wider block">
            Notification Preferences
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-night-border bg-night-bg/60 p-3 cursor-pointer hover:bg-night-bg transition-colors min-h-[44px]">
            <input
              type="checkbox" disabled={loading || testLoading || needsCheck}
              checked={preferenceEdits.notifyPersonal ?? savedPreferences.notifyPersonal ?? true}
              onChange={(e) => {
                const checked = e.target.checked;
                setPreferenceEdits(previous => ({ ...previous, notifyPersonal: checked }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-night-border bg-night-elevated text-status-amber focus:ring-0"
            />
            <div>
              <p className="text-xs font-semibold text-cream-primary flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-status-amber" />
                <span>Personal Wind-Down &amp; Bedtime Reminders</span>
              </p>
              <p className="text-[11px] text-cream-secondary mt-0.5">
                Get a wind-down reminder and a bedtime alert. Checking in silences alerts for the night.
              </p>
            </div>
          </label>

          <label className="flex items-start gap-3 rounded-xl border border-night-border bg-night-bg/60 p-3 cursor-pointer hover:bg-night-bg transition-colors min-h-[44px]">
            <input
              type="checkbox" disabled={loading || testLoading || needsCheck}
              checked={preferenceEdits.notifyCommunity ?? savedPreferences.notifyCommunity ?? true}
              onChange={(e) => {
                const checked = e.target.checked;
                setPreferenceEdits(previous => ({ ...previous, notifyCommunity: checked }));
              }}
              className="mt-0.5 h-4 w-4 rounded border-night-border bg-night-elevated text-status-amber focus:ring-0"
            />
            <div>
              <p className="text-xs font-semibold text-cream-primary flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-status-amber" />
                <span>Community Nag Alerts</span>
              </p>
              <p className="text-[11px] text-cream-secondary mt-0.5">
                Get notified when friends are past bedtime so you can nag them in Discord.
              </p>
            </div>
          </label>
        </div>

        {/* Sleep Shield Guarantee Notice */}
        <div className="mb-5 rounded-2xl border border-night-border bg-night-bg p-3.5 text-xs text-cream-secondary">
          <div className="flex items-start gap-2.5">
            <Moon className="h-4 w-4 text-status-slumber shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-cream-primary">Sleep Shield Guarantee</p>
              <p className="text-[11px] leading-relaxed mt-0.5">
                Tap &ldquo;I&apos;m in Bed&rdquo; to silence nags. If you stay up past bedtime without checking in, reminders continue.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 mt-auto">
          {isPushEnabled ? (
            <div className="flex flex-wrap gap-2">
              {preferencesChanged && (
                <button type="button" onClick={handleEnablePush}
                  disabled={loading || testLoading || needsCheck || Boolean(repair)}
                  className="min-h-[44px] w-full rounded-xl bg-status-amber px-4 text-sm font-bold text-night-bg disabled:opacity-50">
                  Save notification preferences
                </button>
              )}
              <button
                type="button"
                onClick={handleSendTestPush}
                disabled={loading || testLoading || needsCheck}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-night-border bg-night-elevated px-3 text-xs font-semibold text-cream-primary hover:bg-night-border transition-colors disabled:opacity-50 min-h-[44px] py-2"
              >
                <Send className="h-3.5 w-3.5 text-status-amber" />
                <span>{testLoading ? 'Sending...' : 'Send Test Alert'}</span>
              </button>

              <button
                type="button"
                onClick={handleDisablePush}
                disabled={loading || testLoading || needsCheck}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-status-coral/40 bg-status-coral/10 px-4 text-xs font-semibold text-status-coral hover:bg-status-coral/20 transition-colors disabled:opacity-50 min-h-[44px] py-2"
              >
                <BellOff className="h-3.5 w-3.5" />
                <span>Turn Off</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleEnablePush}
              disabled={loading || needsCheck || !supported || Boolean(repair)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-status-amber px-4 text-xs font-bold text-night-bg shadow-lg hover:bg-status-amber/90 transition-all disabled:opacity-50 active:scale-95 min-h-[44px] py-2"
            >
              <Bell className="h-4 w-4" />
              <span>{loading ? 'Registering Push...' : 'Turn On Bedtime & Nag Alerts'}</span>
            </button>
          )}
        </div>
    </ResponsiveDialog>
  );
}
