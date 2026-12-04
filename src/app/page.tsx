'use client';

import React, { useState, useEffect, useLayoutEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/Header';
import { UnifiedOnboardingCard } from '@/components/UnifiedOnboardingCard';
import { StatusBucket } from '@/components/StatusBucket';
import { MemberCard } from '@/components/MemberCard';
import { FoxMascot } from '@/components/FoxMascot';
import { MyScheduleModal } from '@/components/MyScheduleModal';
import { ModDrawer } from '@/components/ModDrawer';
import { PushModal } from '@/components/PushModal';
import { BottomNav, type MobileNavTab } from '@/components/BottomNav';
import { MetastrikeModal } from '@/components/MetastrikeModal';
import { withoutMetastrikeReasons } from '@/lib/rosterPrivacy';
import { SleepCalendarModal } from '@/components/SleepCalendarModal';
import { PinnedSelfActionBar } from '@/components/PinnedSelfActionBar';
import { computeMemberState, hasRosterSleepShield, MemberState } from '@/lib/sleepEngine';
import { formatGmtOffset } from '@/lib/timezone';
import {
  registerServiceWorker,
  syncPushSubscriptionHealth,
  isPushSupported,
  setStoredAuthMember,
  setStoredAuthToken,
  getStoredAuthToken,
  clearAuthSession,
} from '@/lib/pushClient';
import type { Member } from '@/lib/db';
import {
  ShieldAlert,
  Sparkles,
  Sun,
  Moon,
  RefreshCw,
  Star,
  KeyRound,
} from 'lucide-react';

const STORAGE_KEY_STARRED = 'zcatchers_starred_members';
const STORAGE_KEY_ROSTER_FILTER = 'zcatchers_roster_filter';
const STORAGE_KEY_CACHED_ROSTER = 'zcatchers_cached_roster';
type RosterFilter = 'all' | 'buddies';

function rosterWithoutPrivateCounts(members: Member[]): Member[] {
  return members.map(({ open_punishment_count: _privateCount, ...member }) => withoutMetastrikeReasons(member));
}

function readCachedRoster(): Member[] {
  try {
    const snapshot = JSON.parse(localStorage.getItem(STORAGE_KEY_CACHED_ROSTER) ?? 'null');
    if (!Array.isArray(snapshot)) return [];
    const roster = rosterWithoutPrivateCounts(snapshot);
    if (snapshot.some(member => 'open_punishment_count' in member || 'metastrike_reason' in member ||
      (member.tonight_strike_log && 'reason' in member.tonight_strike_log) ||
      (member.convertible_strike_log && 'reason' in member.convertible_strike_log))) {
      try {
        localStorage.setItem(STORAGE_KEY_CACHED_ROSTER, JSON.stringify(roster));
      } catch {
        // Keep the sanitized roster usable when storage cannot be written.
      }
    }
    return roster;
  } catch {
    return [];
  }
}

/**
 * Main dashboard page for Z Catchers.
 * Displays the live community member roster sorted by sleep bucket,
 * real-time timezone conversion, sleep consistency streaks, and strike accountability.
 *
 * @returns Rendered Home dashboard component
 */
export default function HomePage() {
  const router = useRouter();
  const [isSessionChecked, setIsSessionChecked] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);
  const [viewerTimezone, setViewerTimezone] = useState<string>('GMT+00:00');
  const [isPushEnabled, setIsPushEnabled] = useState(false);
  const [isSleepShieldActive, setIsSleepShieldActive] = useState(false);
  const [tick, setTick] = useState(0);

  // Authenticated current member session (ZC-13)
  const [currentUser, setCurrentUser] = useState<Member | null>(null);

  const [sessionCheckFailed, setSessionCheckFailed] = useState(false);
  const [sessionCheckAttempt, retrySessionCheck] = useState(0);

  // Starred accountability buddies
  const [starredMembers, setStarredMembers] = useState<string[]>([]);
  const [buddyFilter, setBuddyFilter] = useState<RosterFilter>('all');
  const rosterContentRef = useRef<HTMLDivElement>(null);
  const rosterFooterRef = useRef<HTMLDivElement>(null);
  const showRoster = isSessionChecked || (sessionCheckFailed && members.length > 0);

  useLayoutEffect(() => {
    const content = rosterContentRef.current;
    const footer = rosterFooterRef.current;
    if (!content || !footer) return;

    const measure = () => {
      const height = Math.ceil(footer.getBoundingClientRect().height);
      content.style.setProperty('--roster-footer-height', `${height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(footer, { box: 'border-box' });
    return () => observer.disconnect();
  }, [showRoster]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(STORAGE_KEY_ROSTER_FILTER) === 'buddies') setBuddyFilter('buddies');
    } catch {
      // The roster also works with browser storage disabled.
    }
  }, []);

  const selectRosterFilter = (filter: RosterFilter) => {
    setBuddyFilter(filter);
    try {
      sessionStorage.setItem(STORAGE_KEY_ROSTER_FILTER, filter);
    } catch {
      // Keep the in-memory selection when browser storage is disabled.
    }
  };

  // Check-in loading indicator
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  // Strikes & Metastrikes accountability states
  const [metastrikeRequest, setMetastrikeRequest] = useState<{ memberId: string; cycle?: string } | null>(null);
  const [accountabilityRevision, setAccountabilityRevision] = useState(0);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [activeModal, setActiveModal] = useState<'profile' | 'schedule' | 'mod' | 'push' | null>(null);
  const [calendarView, setCalendarView] = useState<{
    memberId: string;
    tab: 'calendar' | 'timetable' | 'punishments';
    personal?: boolean;
  } | null>(null);
  const activeTab = calendarView?.personal ? 'sleep' : activeModal === 'mod' ? 'mod' : 'roster';

  const handleOpenMemberProfile = useCallback((memberId: string, tab: 'calendar' | 'timetable' = 'calendar') => {
    setCalendarView({ memberId, tab, personal: memberId === currentUser?.id });
  }, [currentUser?.id]);

  const openMySleep = (tab: 'calendar' | 'punishments' = 'calendar') => {
    if (!currentUser) return;
    setCalendarView({ memberId: currentUser.id, tab, personal: true });
  };

  // Throttled foreground refetch tracking ref
  const lastForegroundSyncRef = useRef<number>(0);

  const handleOpenLogin = (_tab?: 'login' | 'register') => {
    router.push('/join');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (err) {
      console.warn('Logout request error:', err);
    } finally {
      clearAuthSession();
      setCurrentUser(null);
      setActiveModal(null);
      setCalendarView(null);
      setMetastrikeRequest(null);
      setToastMessage({
        text: 'Logged out of Fox Den successfully.',
        type: 'info',
      });
      router.replace('/join');
    }
  };

  const handleMobileTabChange = (tab: MobileNavTab) => {
    if (tab === 'roster') {
      setActiveModal(null);
      setCalendarView(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'sleep') {
      openMySleep();
    } else if (currentUser?.is_moderator) {
      setActiveModal('mod');
    }
  };

  const handleCloseModal = () => setActiveModal(null);
  const refreshModerationAccess = useCallback(() => retrySessionCheck(attempt => attempt + 1), []);

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    fetch('/api/auth/me', { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Session verification unavailable');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;
        if (data.authenticated && data.member) {
          setCurrentUser(data.member);
          setStoredAuthMember(data.member);
          if (data.token) setStoredAuthToken(data.token);
          setSessionCheckFailed(false);
          setIsSessionChecked(true);
        } else if (data.authenticated === false) {
          clearAuthSession();
          router.replace('/join');
        } else {
          throw new Error('Unexpected session response');
        }
      })
      .catch(() => {
        if (isMounted) setSessionCheckFailed(true);
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      isMounted = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [router, sessionCheckAttempt]);

  useEffect(() => {
    if (activeModal === 'mod' && !currentUser?.is_moderator) setActiveModal(null);
  }, [activeModal, currentUser?.is_moderator]);

  useEffect(() => {
    if (!sessionCheckFailed) return;
    const retry = () => retrySessionCheck(attempt => attempt + 1);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [sessionCheckFailed]);

  // Detect viewer's local timezone (formatted as GMT offset to prevent disclosing physical location)
  useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setViewerTimezone(formatGmtOffset(detected));
      else setViewerTimezone('GMT+00:00');
    } catch {
      setViewerTimezone('GMT+00:00');
    }
  }, []);

  // Load starred buddies from localStorage
  useEffect(() => {
    try {

      const storedStarred = localStorage.getItem(STORAGE_KEY_STARRED);
      if (storedStarred) {
        setStarredMembers(JSON.parse(storedStarred));
      }
    } catch (err) {
      console.warn('Failed to load local settings:', err);
    }
  }, [activeModal]);

  // Fetch roster with offline localStorage snapshot caching and fallback
  const fetchRoster = useCallback(async () => {
    try {
      const token = getStoredAuthToken();
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/members', { headers });
      if (res.ok) {
        const json = await res.json();
        if (json.members) {
          setMembers(json.members);
          setCurrentUser((prev) => {
            if (!prev) return null;
            const updated = json.members.find((m: Member) => m.id === prev.id);
            return updated ? { ...prev, ...updated, role: prev.role, is_moderator: prev.is_moderator } : prev;
          });
          try {
            localStorage.setItem(STORAGE_KEY_CACHED_ROSTER, JSON.stringify(rosterWithoutPrivateCounts(json.members)));
          } catch {
            // Ignore quota errors
          }
        }
      }
    } catch (err) {
      console.error('Failed to load roster:', err);
      const cached = readCachedRoster();
      if (cached.length) setMembers(prev => prev.length === 0 ? cached : prev);
    } finally {
      setLoading(false);
    }
  }, []);

  // Preload cached roster snapshot on initial mount & track online/offline connectivity
  useEffect(() => {
    const cached = readCachedRoster();
    if (cached.length) {
      setMembers(prev => prev.length === 0 ? cached : prev);
      setLoading(false);
    }

    if (typeof navigator !== 'undefined' && typeof navigator.onLine === 'boolean') {
      setIsOffline(!navigator.onLine);
    }

    const handleOnline = () => {
      setIsOffline(false);
      fetchRoster();
      syncPushSubscriptionHealth().catch(() => {});
    };

    const handleOffline = () => {
      setIsOffline(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [fetchRoster]);

  useEffect(() => {
    if (isSessionChecked) {
      fetchRoster();
    }
  }, [fetchRoster, isSessionChecked]);

  // "I'm in Bed" Check-In Safe Button handler
  const handleCheckIn = useCallback(async (memberId: string): Promise<boolean> => {
    const priorInBed = currentUser?.id === memberId ? Boolean(currentUser.is_in_bed) : false;
    const priorWokeUp = currentUser?.id === memberId ? Boolean(currentUser.is_woke_up) : true;
    const priorShield = isSleepShieldActive;

    try {
      setIsCheckingIn(true);
      // Instant optimistic UI update
      setCurrentUser((prev) => (prev && prev.id === memberId ? { ...prev, is_in_bed: true, is_woke_up: false } : prev));
      setIsSleepShieldActive(true);

      const token = getStoredAuthToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/members/in-bed', {
        method: 'POST',
        headers,
        body: JSON.stringify({ memberId, action: 'check_in' }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setCurrentUser((prev) => (prev && prev.id === memberId ? { ...prev, is_in_bed: true, is_woke_up: false } : prev));
        setIsSleepShieldActive(true);
        setToastMessage({
          text: data.message || 'Checked into bed! Sleep Shield activated.',
          type: 'success',
        });
        await fetchRoster();
        return true;
      } else if (res.status === 401) {
        // Restore prior sleep state directly
        setCurrentUser((prev) => (prev && prev.id === memberId ? { ...prev, is_in_bed: priorInBed, is_woke_up: priorWokeUp } : prev));
        setIsSleepShieldActive(priorShield);
        router.push('/join');
        return false;
      } else {
        const data = await res.json().catch(() => ({}));
        // Restore prior sleep state directly
        setCurrentUser((prev) => (prev && prev.id === memberId ? { ...prev, is_in_bed: priorInBed, is_woke_up: priorWokeUp } : prev));
        setIsSleepShieldActive(priorShield);
        setToastMessage({
          text: data.error || 'Failed to check in.',
          type: 'error',
        });
        await fetchRoster();
        return false;
      }
    } catch (err) {
      console.error('Failed to check in:', err);
      // Restore prior sleep state directly
      setCurrentUser((prev) => (prev && prev.id === memberId ? { ...prev, is_in_bed: priorInBed, is_woke_up: priorWokeUp } : prev));
      setIsSleepShieldActive(priorShield);
      setToastMessage({
        text: 'Network error checking in.',
        type: 'error',
      });
      await fetchRoster();
      return false;
    } finally {
      setIsCheckingIn(false);
    }
  }, [fetchRoster, router, currentUser, isSleepShieldActive]);

  // Wake Up handler (Instant Button or Manual Time Entry)
  const handleWakeUp = useCallback(
    async (memberId: string, mode: 'button' | 'manual' = 'button', wokeUpTime?: string, cycleDate?: string, expectedInBedAt?: string | null) => {
      try {
        setIsCheckingIn(true);
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        const token = getStoredAuthToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;

        const res = await fetch('/api/members/wake-up', {
          method: 'POST',
          headers,
          body: JSON.stringify({ memberId, mode, wokeUpTime, cycleDate, expectedInBedAt }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) {
          const updatedWakeCycleDate = data.member?.last_wake_cycle_date || data.sleep_log?.cycle_date;
          setCurrentUser((prev) =>
            prev && prev.id === memberId
              ? {
                  ...prev,
                  is_in_bed: false,
                  is_woke_up: true,
                  last_woke_up_at: data.sleep_log?.woke_up_at || data.member?.last_woke_up_at,
                  last_wake_cycle_date: updatedWakeCycleDate || prev.last_wake_cycle_date,
                  in_bed_at: data.member?.in_bed_at || data.sleep_log?.in_bed_at || prev.in_bed_at,
                }
              : prev
          );
          setIsSleepShieldActive(false);
          setToastMessage({
            text:
              data.message ||
              (data.formatted_duration
                ? `Good morning! Logged ${data.formatted_duration} of sleep.`
                : 'Good morning! Wake-up logged.'),
            type: 'success',
          });
          await fetchRoster();
          return true;
        } else if (res.status === 401) {
          router.push('/join');
          return false;
        } else {
          if (res.status === 409) await fetchRoster();
          setToastMessage({
            text: data.error || 'Failed to log wake-up.',
            type: 'error',
          });
          return false;
        }
      } catch (err) {
        console.error('Failed to log wake-up:', err);
        setToastMessage({
          text: err instanceof Error ? err.message : 'Network error logging wake-up.',
          type: 'error',
        });
        return false;
      } finally {
        setIsCheckingIn(false);
      }
    },
    [fetchRoster, router]
  );

  // Cancel "I'm in Bed" / Wake Up undo check-in handler
  const handleCancelInBed = useCallback(async (memberId: string): Promise<boolean> => {
    try {
      setIsCheckingIn(true);
      const token = getStoredAuthToken();
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/members/in-bed', {
        method: 'POST',
        headers,
        body: JSON.stringify({ memberId, action: 'cancel' }),
      });
      if (res.ok) {
        const data = await res.json().catch(() => ({}));
        setCurrentUser((prev) =>
          prev && prev.id === memberId
            ? {
                ...prev,
                is_in_bed: false,
                is_woke_up: false,
                in_bed_at: null,
                last_wake_cycle_date: null,
                last_woke_up_at: null,
                ...(prev.last_notified_stage === 'IN_BED_EARLY'
                  ? {
                      last_notified_stage: null,
                      last_notified_cycle_date: null,
                    }
                  : {}),
              }
            : prev
        );
        setIsSleepShieldActive(false);
        setToastMessage({
          text: data.message || 'Check-in cancelled.',
          type: 'success',
        });
        await fetchRoster();
        return true;
      } else if (res.status === 401) {
        router.push('/join');
        return false;
      } else if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        setToastMessage({
          text: data.error || 'Forbidden. Cannot modify bedtime status for another member.',
          type: 'error',
        });
        return false;
      } else {
        // Server failure where cancellation may have been partially committed:
        // refresh authoritative member state before returning false.
        try {
          await fetchRoster();
        } catch {
          // ignore roster refresh failure
        }
        const data = await res.json().catch(() => ({}));
        setToastMessage({
          text: data.error || 'Failed to undo sleep state.',
          type: 'error',
        });
        return false;
      }
    } catch (err) {
      console.error('Failed to cancel check-in:', err);
      setToastMessage({
        text: 'Network error undoing sleep state.',
        type: 'error',
      });
      return false;
    } finally {
      setIsCheckingIn(false);
    }
  }, [fetchRoster, router]);

  useEffect(() => {
    setIsSleepShieldActive(Boolean(currentUser && hasRosterSleepShield(currentUser)));
  }, [currentUser, tick]);

  // Deep-Link Action Handler: /?action=in-bed
  const processDeepLinkAction = useCallback(
    async (member: Member | null) => {
      if (typeof window === 'undefined') return;
      try {
        const url = new URL(window.location.href);
        const action = url.searchParams.get('action');

        if (action === 'in-bed') {
          // Clean query parameter from URL immediately to prevent repeated triggers
          url.searchParams.delete('action');
          const cleanedUrl = url.pathname + (url.search ? url.search : '') + url.hash;
          window.history.replaceState({}, '', cleanedUrl);

          if (member) {
            await handleCheckIn(member.id);
          }
        } else if (action === 'schedule') {
          url.searchParams.delete('action');
          const cleanedUrl = url.pathname + (url.search ? url.search : '') + url.hash;
          window.history.replaceState({}, '', cleanedUrl);
          setActiveModal('schedule');
        }
      } catch (err) {
        console.warn('Failed to parse or process deep link action:', err);
      }
    },
    [handleCheckIn]
  );

  // Throttled foreground resume handler (focus / visibilitychange)
  const handleForegroundResume = useCallback(async () => {
    const now = Date.now();
    // Throttle refetches to at most once every 5 seconds to prevent duplicate bursts
    if (now - lastForegroundSyncRef.current < 5000) {
      return;
    }
    lastForegroundSyncRef.current = now;

    // 1. Recalculate local countdown timers
    setTick((prev) => prev + 1);

    // 2. Re-fetch roster and current member session in parallel
    try {
      const token = getStoredAuthToken();
      const headers: Record<string, string> = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const [rosterRes, authRes] = await Promise.all([
        fetch('/api/members', { headers }),
        fetch('/api/auth/me', { headers, cache: 'no-store' }),
      ]);

      if (rosterRes.ok) {
        const json = await rosterRes.json();
        if (json.members) setMembers(json.members);
      }

      if (authRes.ok) {
        const authJson = await authRes.json();
        if (authJson.authenticated && authJson.member) {
          setCurrentUser(authJson.member);
          setStoredAuthMember(authJson.member);
          if (authJson.token) setStoredAuthToken(authJson.token);
          processDeepLinkAction(authJson.member);
        } else if (authJson.authenticated === false) {
          clearAuthSession();
          setCurrentUser(null);
          router.replace('/join');
          return;
        }
      }
    } catch (err) {
      console.warn('Foreground sync failed:', err);
    }

    // 3. Silent push subscription health-check
    syncPushSubscriptionHealth().then(setIsPushEnabled);
  }, [processDeepLinkAction, router]);

  // Wait for the Discord session before enrolling or repairing this device.
  const signedInMemberId = currentUser?.id;
  useEffect(() => {
    if (!signedInMemberId || !isPushSupported()) return;
    let active = true;
    registerServiceWorker().then(async registration => {
      if (!registration || !active) return;
      const synced = await syncPushSubscriptionHealth();
      if (active) setIsPushEnabled(synced);
    });
    return () => { active = false; };
  }, [signedInMemberId]);

  // Process deep-link actions when user session is available
  useEffect(() => {
    if (currentUser) {
      processDeepLinkAction(currentUser);
    }
  }, [currentUser, processDeepLinkAction]);

  // Listen for Service Worker messages (e.g. notification clicks carrying in-bed action)
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PUSH_DEVICE_CHANGED') {
        setIsPushEnabled(Boolean(event.data.active));
      }
      if (
        event.data?.action === 'in-bed' ||
        (event.data?.url && typeof event.data.url === 'string' && event.data.url.includes('action=in-bed'))
      ) {
        if (currentUser) {
          handleCheckIn(currentUser.id);
        }
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [currentUser, handleCheckIn]);

  // Clock ticks and throttled foreground resume listeners
  useEffect(() => {
    if (!isSessionChecked) return;

    // Keep the 30-second refresh aligned to clock boundaries so grace ends at the scheduled minute.
    const tickPeriodMs = 30_000;
    let tickTimeout: ReturnType<typeof setTimeout>;
    const scheduleTick = () => {
      tickTimeout = setTimeout(() => {
        setTick((prev) => prev + 1);
        scheduleTick();
      }, tickPeriodMs - Date.now() % tickPeriodMs);
    };
    scheduleTick();

    // Periodic 60s roster sync to reflect buddy check-ins and bedtime shifts
    const rosterInterval = setInterval(() => {
      fetchRoster();
    }, 60000);

    // Throttled sync on window focus or tab visibility resume
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleForegroundResume();
      }
    };

    const onWindowFocus = () => {
      handleForegroundResume();
    };

    window.addEventListener('focus', onWindowFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearTimeout(tickTimeout);
      clearInterval(rosterInterval);
      window.removeEventListener('focus', onWindowFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [fetchRoster, handleForegroundResume, isSessionChecked]);

  // Toggle buddy star
  const handleToggleStar = (memberId: string) => {
    setStarredMembers((prev) => {
      const next = prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId];
      try {
        localStorage.setItem(STORAGE_KEY_STARRED, JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save starred buddies:', err);
      }
      return next;
    });
  };

  const handleOpenMetastrike = (member: Member) => setMetastrikeRequest({ memberId: member.id });
  const refreshAccountability = useCallback(async () => {
    setAccountabilityRevision(value => value + 1);
    await fetchRoster();
  }, [fetchRoster]);

  // Filtered members list based on buddy filter
  const displayedMembers = useMemo(() => {
    if (buddyFilter === 'buddies') {
      return members.filter((m) => starredMembers.includes(m.id));
    }
    return members;
  }, [members, buddyFilter, starredMembers]);

  // Categorize members into buckets based on viewer timezone & current clock
  const categorized = useMemo(() => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _forceRecompute = tick;

    const overdue: { member: Member; state: MemberState }[] = [];
    const windingDown: { member: Member; state: MemberState }[] = [];
    const awake: { member: Member; state: MemberState }[] = [];
    const sleeping: { member: Member; state: MemberState }[] = [];

    for (const member of displayedMembers) {
      const state = computeMemberState(member, viewerTimezone);
      switch (state.bucket) {
        case 'BEDTIME_NOW':
        case 'OVERDUE':
        case 'OVERDUE_BEDTIME':
          overdue.push({ member, state });
          break;
        case 'WINDING_DOWN':
          windingDown.push({ member, state });
          break;
        case 'AWAKE':
          awake.push({ member, state });
          break;
        case 'SLEEPING':
          sleeping.push({ member, state });
          break;
      }
    }

    // Sort: overdue by most overdue, windingDown by closest to bedtime, awake by time until bedtime
    overdue.sort((a, b) => b.state.diffMinutes - a.state.diffMinutes);
    windingDown.sort((a, b) => b.state.diffMinutes - a.state.diffMinutes);

    return { overdue, nagNow: overdue, windingDown, awake, sleeping };
  }, [displayedMembers, viewerTimezone, tick]);

  const overdueFriends = categorized.overdue.filter(({ member }) => member.id !== currentUser?.id).length;
  const windingDownFriends = categorized.windingDown.filter(({ member }) => member.id !== currentUser?.id).length;
  const rosterSummary = overdueFriends > 0
    ? `${overdueFriends} ${overdueFriends === 1 ? 'friend' : 'friends'} past bedtime`
    : windingDownFriends > 0 ? `${windingDownFriends} winding down` : 'The den is quiet';
  const rosterFox = overdueFriends > 0 ? 'alert' : windingDownFriends > 0 ? 'lantern' : 'sleeping';

  // Home Screen App Badging API: Sync overdue friend count to mobile PWA icon
  useEffect(() => {
    if (typeof navigator !== 'undefined' && 'setAppBadge' in navigator) {
      const overdueCount = categorized.overdue.length;
      if (overdueCount > 0) {
        navigator.setAppBadge(overdueCount).catch(() => {});
      } else if ('clearAppBadge' in navigator) {
        navigator.clearAppBadge().catch(() => {});
      }
    }
  }, [categorized.overdue.length]);

  const handleOpenPushModal = () => {
    setActiveModal('push');
  };

  // If waiting for route guard session verification, show Warm Dark splash
  const sessionRetry = sessionCheckFailed && (
    <div role="status" className="mx-auto flex max-w-lg flex-wrap items-center justify-center gap-x-4 px-4 text-xs text-cream-secondary">
      <p>Session verification is unavailable.</p>
      <button type="button" className="min-h-[44px] font-semibold text-status-amber" onClick={() => retrySessionCheck(attempt => attempt + 1)}>
        Retry sign-in check
      </button>
    </div>
  );

  if (!showRoster) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-night-bg text-cream-primary p-4">
        <FoxMascot state="sleeping" size={56} className="animate-pulse mb-3" />
        <h1 className="text-xl font-bold tracking-tight">Z Catchers</h1>
        {sessionRetry || <p className="text-xs text-cream-secondary mt-1">Entering the Fox Den...</p>}
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-night-bg">
      {sessionRetry}
      <Header
        viewerTimezone={viewerTimezone}
        activeTab={activeTab}
        isPushEnabled={isPushEnabled}
        onOpenPush={handleOpenPushModal}
        isSleepShieldActive={isSleepShieldActive}
        onOpenProfile={() => setActiveModal('profile')}
        onOpenMySleep={() => openMySleep()}
        onOpenMod={() => handleMobileTabChange('mod')}
        currentUser={currentUser}
        onOpenLogin={handleOpenLogin}
      />

      <div ref={rosterContentRef} className="roster-content mx-auto w-full max-w-7xl flex-1 px-4 pt-3 sm:px-6 md:pt-6 lg:px-8">
        {/* Floating Notification Toast */}
        {toastMessage && (
          <div
            role="status"
            className={`mb-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-semibold shadow-lg transition-all animate-fade-in ${
              toastMessage.type === 'success'
                ? 'border-status-sage/40 bg-status-sage/15 text-status-sage'
                : toastMessage.type === 'error'
                ? 'border-status-coral/40 bg-status-coral/15 text-status-coral'
                : 'border-status-amber/40 bg-status-amber/15 text-status-amber'
            }`}
          >
            <span>{toastMessage.text}</span>
            <button
              onClick={() => setToastMessage(null)}
              className="ml-3 text-cream-muted hover:text-cream-primary"
            >
              ✕
            </button>
          </div>
        )}

        {/* Offline Connectivity Notification Banner */}
        {isOffline && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-night-border bg-night-surface px-4 py-2.5 text-xs text-cream-secondary shadow-md animate-fade-in">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-status-amber animate-pulse shrink-0" />
              <span>You are offline • Showing cached Fox Den times</span>
            </div>
            <button
              onClick={() => fetchRoster()}
              type="button"
              className="ml-2 min-h-[44px] min-w-[44px] rounded-lg text-xs font-semibold text-status-amber hover:underline focus-visible:ring-2 focus-visible:ring-status-amber"
            >
              Retry
            </button>
          </div>
        )}

        <UnifiedOnboardingCard
          onEnablePush={handleOpenPushModal}
          isPushGranted={isPushEnabled}
          currentUser={currentUser}
          onPushStateChanged={setIsPushEnabled}
        />

        <div className="mb-2 md:flex md:items-center md:justify-between md:gap-6">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true"><FoxMascot state={rosterFox} size={32} /></span>
            <div>
              <h1 className="text-lg font-bold leading-tight tracking-tight md:text-2xl">Roster</h1>
              <p className="text-sm tabular-nums text-cream-secondary">{rosterSummary}</p>
            </div>
          </div>
          <div ref={rosterFooterRef} className="roster-footer border-night-border bg-night-surface/95 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:backdrop-blur-md md:w-full md:max-w-md md:shrink-0 md:rounded-2xl">
            {currentUser && (
              <PinnedSelfActionBar
                currentUser={currentUser}
                onCheckIn={handleCheckIn}
                onWakeUp={handleWakeUp}
                onCancelInBed={handleCancelInBed}
                isCheckingIn={isCheckingIn}
              />
            )}
            <BottomNav
              activeTab={activeTab}
              onChangeTab={handleMobileTabChange}
              isModerator={Boolean(currentUser?.is_moderator)}
            />
          </div>
        </div>

        <div role="group" aria-label="Filter roster" className="mb-2 inline-flex rounded-xl border border-night-border bg-night-surface p-0.5">
          {([['all', 'All'], ['buddies', 'Starred']] as const).map(([filter, label]) => (
            <button key={filter} type="button" aria-pressed={buddyFilter === filter} onClick={() => selectRosterFilter(filter)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-cream-secondary hover:text-cream-primary focus-visible:ring-2 focus-visible:ring-status-amber aria-pressed:bg-status-amber/15 aria-pressed:text-status-amber">
              {filter === 'buddies' && <Star className="h-3.5 w-3.5" aria-hidden="true" />}
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-cream-muted">
            <RefreshCw className="h-6 w-6 animate-spin text-status-amber" />
            <p className="text-xs">Gathering community foxes from across timezones...</p>
          </div>
        ) : displayedMembers.length === 0 && buddyFilter === 'buddies' ? (
          <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-night-border bg-night-surface/50 p-6 text-center text-cream-muted">
            <Star className="h-8 w-8 text-status-amber/60 mb-2" />
            <p className="text-sm font-semibold text-cream-primary">No Starred Buddies Yet</p>
            <p className="text-xs max-w-sm mt-1 text-cream-secondary">
              Click the star icon ⭐ on any friend&apos;s card to add them to your priority accountability watchlist.
            </p>
            <button
              type="button"
              onClick={() => selectRosterFilter('all')}
              className="mt-3 min-h-[44px] rounded-lg bg-night-elevated px-3 text-sm font-medium text-status-amber hover:bg-night-border focus-visible:ring-2 focus-visible:ring-status-amber"
            >
              Show All Members
            </button>
          </div>
        ) : displayedMembers.length === 0 && buddyFilter === 'all' ? (
          <div className="flex min-h-[340px] flex-col items-center justify-center rounded-3xl border border-dashed border-night-border bg-night-surface/60 p-8 text-center backdrop-blur-sm animate-fade-in">
            <div className="mb-4 rounded-2xl bg-night-elevated/70 p-4 border border-night-border/50">
              <FoxMascot state="lantern" size={56} />
            </div>
            <h3 className="text-lg font-bold text-cream-primary sm:text-xl">
              Welcome to the Fox Den!
            </h3>
            <p className="mt-2 max-w-md text-xs sm:text-sm text-cream-secondary leading-relaxed">
              The den is peaceful and ready for your friends! Create your profile to set your local bedtime, and link your Discord journal.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => router.push('/join')}
                className="flex items-center justify-center gap-2 rounded-xl bg-status-amber px-5 h-11 min-h-[44px] text-xs font-bold text-night-bg shadow-lg hover:bg-status-amber/90 transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" />
                <span>Join Den & Create Profile</span>
              </button>
              <button
                onClick={() => handleOpenLogin('login')}
                className="flex items-center justify-center gap-2 rounded-xl border border-night-border bg-night-elevated px-4 h-11 min-h-[44px] text-xs font-semibold text-cream-primary hover:bg-night-border transition-all whitespace-nowrap"
              >
                <KeyRound className="h-4 w-4 text-status-amber" />
                <span>Log In with Existing Profile</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <StatusBucket
              id="overdue-past-bedtime"
              title="Overdue"
              count={categorized.overdue.length}
              accentColor="text-status-coral"
              icon={<ShieldAlert className="h-4 w-4 text-status-coral" aria-hidden="true" />}
              defaultExpanded={true}
              showEmptyState={false}
            >
              {categorized.overdue.map(({ member, state }) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  state={state}
                  currentMemberId={currentUser?.id}
                  isStarred={starredMembers.includes(member.id)}
                  onToggleStar={handleToggleStar}
                  onCheckIn={handleCheckIn}
                  onCancelInBed={handleCancelInBed}
                  isCheckingIn={isCheckingIn}
                  onOpenMetastrike={handleOpenMetastrike}
                  isModerator={Boolean(currentUser?.is_moderator)}
                  onOpenProfile={handleOpenMemberProfile}
                  onOpenSleepCalendar={handleOpenMemberProfile}
                  onWakeUp={handleWakeUp}
                  onOpenPunishments={() => openMySleep('punishments')}
                />
              ))}
            </StatusBucket>

            {/* 2. Winding Down */}
            <StatusBucket
              id="winding-down"
              title="Winding Down"
              count={categorized.windingDown.length}
              accentColor="text-status-amber"
              icon={<Sparkles className="h-4 w-4 text-status-amber" aria-hidden="true" />}
              defaultExpanded={true}
              showEmptyState={false}
            >
              {categorized.windingDown.map(({ member, state }) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  state={state}
                  currentMemberId={currentUser?.id}
                  isStarred={starredMembers.includes(member.id)}
                  onToggleStar={handleToggleStar}
                  onCheckIn={handleCheckIn}
                  onCancelInBed={handleCancelInBed}
                  isCheckingIn={isCheckingIn}
                  onOpenMetastrike={handleOpenMetastrike}
                  isModerator={Boolean(currentUser?.is_moderator)}
                  onOpenProfile={handleOpenMemberProfile}
                  onOpenSleepCalendar={handleOpenMemberProfile}
                  onWakeUp={handleWakeUp}
                  onOpenPunishments={() => openMySleep('punishments')}
                />
              ))}
            </StatusBucket>

            {/* 3. Awake */}
            <StatusBucket
              id="awake"
              title="Awake"
              count={categorized.awake.length}
              accentColor="text-cream-secondary"
              icon={<Sun className="h-4 w-4 text-cream-secondary" aria-hidden="true" />}
              defaultExpanded={false}
            >
              {categorized.awake.map(({ member, state }) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  state={state}
                  currentMemberId={currentUser?.id}
                  isStarred={starredMembers.includes(member.id)}
                  onToggleStar={handleToggleStar}
                  onCheckIn={handleCheckIn}
                  onCancelInBed={handleCancelInBed}
                  isCheckingIn={isCheckingIn}
                  onOpenMetastrike={handleOpenMetastrike}
                  isModerator={Boolean(currentUser?.is_moderator)}
                  onOpenProfile={handleOpenMemberProfile}
                  onOpenSleepCalendar={handleOpenMemberProfile}
                  onWakeUp={handleWakeUp}
                  onOpenPunishments={() => openMySleep('punishments')}
                />
              ))}
            </StatusBucket>

            {/* 4. Sleeping (Sleep Shield Active) */}
            <StatusBucket
              id="sleeping"
              title="Sleeping"
              count={categorized.sleeping.length}
              accentColor="text-cream-secondary"
              icon={<Moon className="h-4 w-4 text-cream-secondary" aria-hidden="true" />}
              defaultExpanded={false}
              showEmptyState={true}
              emptyMessage="No members currently asleep."
            >
              {categorized.sleeping.map(({ member, state }) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  state={state}
                  currentMemberId={currentUser?.id}
                  isStarred={starredMembers.includes(member.id)}
                  onToggleStar={handleToggleStar}
                  onCheckIn={handleCheckIn}
                  onCancelInBed={handleCancelInBed}
                  isCheckingIn={isCheckingIn}
                  onOpenMetastrike={handleOpenMetastrike}
                  isModerator={Boolean(currentUser?.is_moderator)}
                  onOpenProfile={handleOpenMemberProfile}
                  onOpenSleepCalendar={handleOpenMemberProfile}
                  onWakeUp={handleWakeUp}
                  onOpenPunishments={() => openMySleep('punishments')}
                />
              ))}
            </StatusBucket>
          </>
        )}
      </div>

      {/* Self-Service My Schedule Modal */}
      {currentUser && (activeModal === 'profile' || activeModal === 'schedule') && (
        <MyScheduleModal
          key={`${currentUser.id}-${activeModal}`}
          isOpen
          initialView={activeModal}
          onClose={handleCloseModal}
          viewerTimezone={viewerTimezone}
          onRefreshRoster={fetchRoster}
          currentUser={currentUser}
          onLogout={handleLogout}
        />
      )}

      {/* Push Notification Settings & Sleep Shield Modal */}
      <PushModal
        isOpen={activeModal === 'push'}
        onClose={handleCloseModal}
        isPushEnabled={isPushEnabled}
        onPushStateChanged={setIsPushEnabled}
        onOpenScheduleModal={() => {
          setActiveModal('schedule');
        }}
        currentUser={currentUser}
        onOpenLogin={handleOpenLogin}
        onLogout={handleLogout}
      />

      <ModDrawer
        isOpen={activeModal === 'mod' && Boolean(currentUser?.is_moderator)}
        onAccessChanged={refreshModerationAccess}
        onClose={handleCloseModal}
        viewerTimezone={viewerTimezone}
        onRosterChanged={fetchRoster}
        onMetastrikeReviewed={refreshAccountability}
        currentUser={currentUser}
      />

      {/* Interactive Member Profile, Sleep & Wake History Calendar, and Weekly Timetable Modal */}
      {calendarView && (!calendarView.personal || calendarView.memberId === currentUser?.id) && (
        <SleepCalendarModal
          key={`${calendarView.memberId}-${calendarView.personal ?? false}-${calendarView.tab}`}
          isOpen
          onClose={() => setCalendarView(null)}
          memberId={calendarView.memberId}
          member={members.find(member => member.id === calendarView.memberId) ?? null}
          currentUser={currentUser}
          onWakeUpUpdated={fetchRoster}
          onToggleStar={handleToggleStar}
          isStarred={starredMembers.includes(calendarView.memberId)}
          initialTab={calendarView.tab}
          isMySleep={calendarView.personal}
          accountabilityRevision={accountabilityRevision}
          onMetastrikeChanged={refreshAccountability}
          onRequestMetastrike={cycle => setMetastrikeRequest({ memberId: calendarView.memberId, cycle })}
          onOpenScheduleModal={() => {
            setCalendarView(null);
            setActiveModal('schedule');
          }}
        />
      )}
      {currentUser && metastrikeRequest?.memberId === currentUser.id && (
        <MetastrikeModal
          initialCycle={metastrikeRequest.cycle}
          onClose={() => setMetastrikeRequest(null)}
          onSuccess={() => void refreshAccountability()}
        />
      )}
    </main>
  );
}
