'use client';

import React, { useState, useEffect, useLayoutEffect, useMemo, useCallback, useRef } from 'react';
import { takeDashboardLaunch, type DashboardAction } from '@/lib/dashboardLaunch';
import { useRouter } from 'next/navigation';
import { createRosterRequests, shouldPollRoster } from '@/lib/rosterRefresh';
import { RosterSkeleton, RosterStatus } from '@/components/RosterFeedback';
import { Header } from '@/components/Header';
import { TourChoice, UnifiedOnboardingCard } from '@/components/UnifiedOnboardingCard';
import { StatusBucket } from '@/components/StatusBucket';
import { StrikeLeaderboard } from '@/components/StrikeLeaderboard';
import { MemberCard } from '@/components/MemberCard';
import { FoxMascot } from '@/components/FoxMascot';
import { Snowfall } from '@/components/Appearance';
import { ActionFeedback } from '@/components/ActionFeedback';
import { memberWriteError, type ActionError } from '@/lib/errors';
import { errorFeedback } from '@/lib/errorMessages';
import { MyScheduleModal } from '@/components/MyScheduleModal';
import { ModDrawer } from '@/components/ModDrawer';
import { PushModal } from '@/components/PushModal';
import { BottomNav, type MobileNavTab } from '@/components/BottomNav';
import { MetastrikeModal } from '@/components/MetastrikeModal';
import { SleepCalendarModal } from '@/components/SleepCalendarModal';
import { PinnedSelfActionBar } from '@/components/PinnedSelfActionBar';
import { RosterIntro } from '@/components/RosterIntro';
import { GuidedTour } from '@/components/GuidedTour';
import { getTourNagTarget, getTourMemberBucketId, ZC_GUIDED_TOUR_STEPS } from '@/lib/guidedTourSteps';
import {
  hasCompletedGuidedTour,
  markGuidedTourCompleted,
  getTourOffer,
  type GuidedTourProgress,
} from '@/lib/guidedTourProgress';
import { computeMemberState, hasRosterSleepShield, MemberState } from '@/lib/sleepEngine';
import { formatGmtOffset } from '@/lib/timezone';
import {
  registerServiceWorker,
  syncPushSubscriptionHealth,
  isPushSupported,
  getStoredMemberId,
  setStoredMemberId,
  STORAGE_KEY_MEMBER_ID,
  clearAuthSession,
  clearLegacyPrivateStorage,
} from '@/lib/pushClient';
import type { Member } from '@/lib/db';
import {
  ShieldAlert,
  Sparkles,
  Sun,
  Moon,
  Star,
  Trophy,
  KeyRound,
} from 'lucide-react';

const STORAGE_KEY_STARRED = 'zcatchers_starred_members';
const STORAGE_KEY_ROSTER_FILTER = 'zcatchers_roster_filter';
type RosterFilter = 'all' | 'buddies';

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
  const [requests] = useState(createRosterRequests);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);
  const [rosterFailed, setRosterFailed] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  useEffect(() => requests.cancel, [requests]);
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
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const rosterContentRef = useRef<HTMLDivElement>(null);
  const rosterFooterRef = useRef<HTMLDivElement>(null);
  const launch = useRef<DashboardAction | null>(null);
  useLayoutEffect(() => {
    // Strict Mode may rerun setup before the session request completes.
    launch.current ??= takeDashboardLaunch(window.location.href, cleaned =>
      window.history.replaceState(window.history.state, '', cleaned)
    );
  }, []);

  const signedInId = useRef<string | null>(null);
  const showRoster = Boolean(currentUser && isSessionChecked);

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
  const [sleepIssue, setSleepIssue] = useState<ActionError | null>(null);
  const sleepFeedback = sleepIssue && errorFeedback(sleepIssue);
  const sleepBlocked = Boolean(sleepFeedback?.recovery);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  // Strikes & Metastrikes accountability states
  const [metastrikeRequest, setMetastrikeRequest] = useState<{ memberId: string; cycle?: string } | null>(null);
  const [accountabilityRevision, setAccountabilityRevision] = useState(0);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const [activeModal, setActiveModal] = useState<'profile' | 'schedule' | 'mod' | 'push' | null>(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [tourStepIndex, setTourStepIndex] = useState(0);
  const [isOnboardingResolved, setIsOnboardingResolved] = useState(false);
  const [tourProgress, setTourProgress] = useState<GuidedTourProgress | null>(null);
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

  const clearPrivateView = useCallback(() => {
    launch.current = null;
    signedInId.current = null;
    setIsTourOpen(false);
    setTourStepIndex(0);
    setTourProgress(null);
    setIsOnboardingResolved(false);
    setCurrentUser(null);
    setIsSessionChecked(false);
    requests.cancel();
    setLastUpdated(null);
    setRosterFailed(false);
    setRefreshing(false);
    setMembers([]);
    setLoading(true);
    setIsPushEnabled(false);
    setIsSleepShieldActive(false);
    setActiveModal(null);
    setCalendarView(null);
    setMetastrikeRequest(null);
    setSleepIssue(null);
    setToastMessage(null);
    setStarredMembers([]);
    setShowLeaderboard(false);
  }, [requests]);

  const acceptSession = useCallback((member: Member) => {
    if (signedInId.current !== member.id) {
      // A stored id can veto a pending action, never authorize one.
      const previous = signedInId.current ?? (launch.current ? getStoredMemberId() : null);
      const initialLaunch = !previous || previous === member.id ? launch.current : null;
      clearPrivateView();
      launch.current = initialLaunch;
      signedInId.current = member.id;
    }
    setStoredMemberId(member.id);
    // Preserve an open check-in until the roster confirms a cancellation on resume.
    setCurrentUser(previous => previous?.id === member.id && previous.is_in_bed &&
      !member.is_in_bed && !member.is_woke_up ? {
        ...member,
        is_in_bed: true,
        in_bed_at: previous.in_bed_at,
        last_notified_stage: previous.last_notified_stage,
        last_notified_cycle_date: previous.last_notified_cycle_date,
      } : member);
    setSessionCheckFailed(false);
    setIsSessionChecked(true);
  }, [clearPrivateView]);

  const loseSession = useCallback(() => {
    clearPrivateView();
    clearAuthSession();
    router.replace('/join');
  }, [clearPrivateView, router]);

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Sign-out request failed');
    } catch {
      setToastMessage({ text: 'Could not sign out. Try again when you’re connected.', type: 'error' });
      return;
    }

    loseSession();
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
    const memberId = currentUser?.id;
    if (!memberId) {
      setTourProgress(null);
      return;
    }
    setTourProgress({
      memberId,
      completed: hasCompletedGuidedTour(memberId),
    });
  }, [currentUser?.id]);

  const tourOffer = showRoster && !loading && lastUpdated !== null && currentUser && !isTourOpen
    ? getTourOffer(isOnboardingResolved, currentUser.id, tourProgress)
    : null;

  const completeFirstTour = useCallback(() => {
    setIsTourOpen(false);
    const memberId = currentUser?.id;
    if (!memberId) return;
    markGuidedTourCompleted(memberId);
    setTourProgress({ memberId, completed: true });
  }, [currentUser?.id]);

  const startGuidedTour = useCallback(() => {
    setActiveModal(null);
    setCalendarView(null);
    setMetastrikeRequest(null);
    setTourStepIndex(0);
    setIsTourOpen(true);
  }, []);

  const handleOnboardingResolved = useCallback(() => {
    setIsOnboardingResolved(true);
  }, []);

  const handleContinueToGuidedTour = useCallback(() => {
    setIsOnboardingResolved(true);
    startGuidedTour();
  }, [startGuidedTour]);

  useEffect(() => {
    if (activeModal === 'mod' && !currentUser?.is_moderator) setActiveModal(null);
  }, [activeModal, currentUser?.is_moderator]);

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

  const signedInMemberId = currentUser?.id;
  useEffect(() => {
    if (!signedInMemberId) return;
    try {
      const stored = JSON.parse(localStorage.getItem(`${STORAGE_KEY_STARRED}:${signedInMemberId}`) ?? '[]');
      if (Array.isArray(stored)) setStarredMembers(stored);
    } catch {
      setStarredMembers([]);
    }
  }, [signedInMemberId]);

  const fetchRoster = useCallback(async () => {
    const viewer = signedInId.current;
    if (!viewer) return;
    const request = requests.start();
    setRefreshing(true);
    try {
      const res = await fetch('/api/members', { cache: 'no-store', signal: request.signal });
      if (!request.current() || signedInId.current !== viewer) return;
      if (res.status === 401 || res.status === 403) {
        clearPrivateView();
        retrySessionCheck(attempt => attempt + 1);
        return;
      }
      if (!res.ok) throw new Error('The roster is unavailable.');
      const json = await res.json();
      if (!request.current() || signedInId.current !== viewer) return;
      if (json.viewerId !== viewer) {
        clearPrivateView();
        retrySessionCheck(attempt => attempt + 1);
        return;
      }
      if (!Array.isArray(json.members)) throw new Error('Invalid roster');
      setRosterFailed(false);
      setLastUpdated(Date.now());
      setMembers(json.members);
      const ownRow: Member | undefined = json.members.find((member: Member) => member.id === viewer);
      setCurrentUser(previous => {
        return previous?.id === viewer && ownRow
          ? {
              ...previous,
              ...ownRow,
              role: previous.role,
              is_moderator: previous.is_moderator,
            }
          : previous;
      });
      return Boolean(ownRow);
    } catch {
      if (request.current()) setRosterFailed(true);
    } finally {
      if (request.current()) {
        request.finish();
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [clearPrivateView, requests]);

  const checkSleepStatus = async () => {
    const viewer = signedInId.current;
    if (await fetchRoster() && viewer === signedInId.current) {
      setSleepIssue(null);
      setToastMessage({ type: 'info', text: 'Status refreshed. Review your sleep controls before making another change.' });
    }
  };

  const sleepNotice = sleepFeedback && <ActionFeedback feedback={sleepFeedback} busy={refreshing}
    actions={{ checkStatus: checkSleepStatus, refresh: checkSleepStatus }} />;

  const refreshVerifiedRoster = useCallback(async (memberId: string, refreshPushHealth: boolean) => {
    if (signedInId.current !== memberId) return;
    await fetchRoster();
    if (!refreshPushHealth || signedInId.current !== memberId) return;
    const synced = await syncPushSubscriptionHealth().catch(() => false);
    if (signedInId.current === memberId) setIsPushEnabled(synced);
  }, [fetchRoster]);

  useEffect(() => {
    clearLegacyPrivateStorage();
    let isMounted = true;
    const viewer = signedInId.current;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 8000);
    fetch('/api/auth/me', { signal: controller.signal, cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('Session verification unavailable');
        return res.json();
      })
      .then((data) => {
        if (!isMounted || signedInId.current !== viewer) return;
        if (data.authenticated && data.member) {
          acceptSession(data.member);
          void refreshVerifiedRoster(data.member.id, viewer === data.member.id);
        } else if (data.authenticated === false) {
          loseSession();
        } else {
          throw new Error('Unexpected session response');
        }
      })
      .catch(() => {
        if (isMounted && signedInId.current === viewer) {
          launch.current = null;
          setSessionCheckFailed(true);
        }
      })
      .finally(() => window.clearTimeout(timeout));
    return () => {
      isMounted = false;
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [acceptSession, loseSession, refreshVerifiedRoster, sessionCheckAttempt]);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const handleOnline = () => {
      setIsOffline(false);
      retrySessionCheck(attempt => attempt + 1);
    };
    const handleOffline = () => setIsOffline(true);
    const handleAccountChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY_MEMBER_ID) return;
      launch.current = null;
      if (event.newValue === signedInId.current) return;
      clearPrivateView();
      retrySessionCheck(attempt => attempt + 1);
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      clearPrivateView();
      retrySessionCheck(attempt => attempt + 1);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('storage', handleAccountChange);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('storage', handleAccountChange);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [clearPrivateView]);

  // "I'm in Bed" Check-In Safe Button handler
  const handleCheckIn = useCallback(async (memberId: string): Promise<boolean> => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    setSleepIssue(null);
    setToastMessage(null);
    setIsCheckingIn(true);
    console.info('[check-in] tapped');
    try {
      const res = await fetch('/api/members/in-bed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        keepalive: true,
        body: JSON.stringify({ memberId, action: 'check_in', backToBed: currentUser?.is_woke_up === true }),
      });
      const data = await res.json().catch(() => ({}));
      if (signedInId.current !== memberId) return false;

      if (!res.ok || data.success !== true || data.action !== 'check_in' || data.is_in_bed !== true || !data.in_bed_at) {
        setSleepIssue(memberWriteError(res, data));
        return false;
      }
      console.info('[check-in] acknowledged');
      setCurrentUser(prev => prev?.id === memberId ? {
        ...prev, is_in_bed: true, is_woke_up: false, in_bed_at: data.in_bed_at,
        last_wake_cycle_date: null, last_woke_up_at: null,
      } : prev);
      setIsSleepShieldActive(true);
      setToastMessage({ text: 'Checked into bed!', type: 'success' });
      return true;
    } catch {
      if (signedInId.current === memberId) {
        setSleepIssue(memberWriteError());
      }
      return false;
    } finally {
      window.clearTimeout(timeout);
      setIsCheckingIn(false);
      if (signedInId.current === memberId) void fetchRoster();
    }
  }, [fetchRoster, currentUser]);

  // Wake Up handler (Instant Button or Manual Time Entry)
  const handleWakeUp = useCallback(
    async (memberId: string, mode: 'button' | 'manual' = 'button', wokeUpTime?: string, cycleDate?: string, expectedInBedAt?: string | null) => {
      try {
        setSleepIssue(null);
        setToastMessage(null);
        setIsCheckingIn(true);
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };

        const res = await fetch('/api/members/wake-up', {
          method: 'POST',
          headers,
          body: JSON.stringify({ memberId, mode, wokeUpTime, cycleDate, expectedInBedAt }),
        });
        const data = await res.json().catch(() => ({}));
        if (signedInId.current !== memberId) return false;
        if (res.ok && data.success === true && data.isDurable === true &&
            data.member?.id === memberId && data.sleep_log?.member_id === memberId &&
            data.sleep_log.cycle_date && data.sleep_log.woke_up_at) {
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
          setToastMessage({ text: 'Good morning! Wake-up logged.', type: 'success' });
          await fetchRoster();
          return true;
        }
        setSleepIssue(memberWriteError(res, data));
        return false;
      } catch {
        if (signedInId.current === memberId) setSleepIssue(memberWriteError());
        return false;
      } finally {
        setIsCheckingIn(false);
      }
    },
    [fetchRoster]
  );

  // Cancel "I'm in Bed" / Wake Up undo check-in handler
  const handleCancelInBed = useCallback(async (memberId: string): Promise<boolean> => {
    try {
      setSleepIssue(null);
      setToastMessage(null);
      setIsCheckingIn(true);
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch('/api/members/in-bed', {
        method: 'POST',
        headers,
        body: JSON.stringify({ memberId, action: 'cancel' }),
      });
      const data = await res.json().catch(() => ({}));
      if (signedInId.current !== memberId) return false;
      if (res.ok && data.success === true && data.action === 'cancel' && data.is_in_bed === false && data.is_woke_up === false) {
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
          text: 'Check-in cancelled.',
          type: 'success',
        });
        await fetchRoster();
        return true;
      }
      const issue = memberWriteError(res, data);
      setSleepIssue(issue);
      // A partial cancellation can change the roster even when the write failed.
      if (issue.code === 'SAVE_UNCONFIRMED' || issue.code === 'STATUS_CHANGED') await fetchRoster();
      return false;
    } catch {
      if (signedInId.current === memberId) {
        setSleepIssue(memberWriteError());
        await fetchRoster();
      }
      return false;
    } finally {
      setIsCheckingIn(false);
    }
  }, [fetchRoster]);

  useEffect(() => {
    setIsSleepShieldActive(Boolean(currentUser && hasRosterSleepShield(currentUser)));
  }, [currentUser, tick]);

  useEffect(() => {
    if (!isSessionChecked || !currentUser || currentUser.id !== signedInId.current) return;
    const action = launch.current;
    launch.current = null;
    if (action === 'schedule') {
      setActiveModal('schedule');
    } else if (action === 'in-bed' || action === 'wake-up') {
      // /api/auth/me resolved this launch. Keep that exact check-in across confirmation.
      const { id, discord_username, in_bed_at, updated_at } = currentUser;
      const wake = action === 'wake-up';
      if (!wake && (currentUser.is_in_bed || currentUser.is_woke_up)) {
        setToastMessage({ text: 'Sleep already recorded. Review your status before making changes.', type: 'info' });
        return;
      }
      if (!updated_at || (wake && (!currentUser.is_in_bed || !in_bed_at || currentUser.is_woke_up))) {
        setToastMessage({ text: 'No clear check-in to update. Review your sleep controls below.', type: 'info' });
        return;
      }
      const prompt = wake ? 'Log wake-up' : 'Check in for bed';
      if (!window.confirm(`${prompt} now as ${discord_username}?`)) return;

      setIsCheckingIn(true);
      void (async () => {
        const controller = new AbortController();
        const timeout = window.setTimeout(() => controller.abort(), 10000);
        try {
          const response = await fetch('/api/members/quick-sleep', {
            method: 'POST', signal: controller.signal,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action, expectedMemberId: id, expectedUpdatedAt: updated_at,
              ...(wake && { mode: 'button', expectedInBedAt: in_bed_at }),
            }),
          });
          const result = await response.json().catch(() => ({}));
          if (signedInId.current !== id) return;
          if (response.status === 401 || response.status === 403) {
            clearPrivateView();
            retrySessionCheck(attempt => attempt + 1);
          } else if (response.ok && result.success === true && typeof result.changed === 'boolean') {
            setToastMessage(result.changed
              ? { text: wake ? 'Good morning! Wake-up recorded.' : 'Sweet dreams! Sleep Shield is active.', type: 'success' }
              : { text: 'Already checked in. Your original time was kept.', type: 'info' });
          } else {
            setSleepIssue(memberWriteError(response, result));
          }
        } catch {
          if (signedInId.current === id) {
            setSleepIssue(memberWriteError());
          }
        } finally {
          setIsCheckingIn(false);
          window.clearTimeout(timeout);
          if (signedInId.current === id) void fetchRoster();
        }
      })();
    }
  }, [isSessionChecked, currentUser, fetchRoster, clearPrivateView]);

  // Throttled foreground resume handler (focus / visibilitychange)
  const handleForegroundResume = useCallback(async () => {
    const now = Date.now();
    // Throttle refetches to at most once every 5 seconds to prevent duplicate bursts
    if (!isCheckingIn && now - lastForegroundSyncRef.current < 5000) {
      return;
    }
    lastForegroundSyncRef.current = now;

    // 1. Recalculate local countdown timers
    setTick((prev) => prev + 1);

    const viewer = signedInId.current;
    try {
      const authRes = await fetch('/api/auth/me', { cache: 'no-store' });
      if (!authRes.ok || signedInId.current !== viewer) return;
      const auth = await authRes.json();
      if (signedInId.current !== viewer) return;
      if (auth.authenticated === false) {
        loseSession();
        return;
      }
      if (auth.authenticated && auth.member) {
        acceptSession(auth.member);
        await refreshVerifiedRoster(auth.member.id, viewer === auth.member.id);
      }
    } catch (err) {
      console.warn('Foreground sync failed:', err);
    }
  }, [acceptSession, loseSession, refreshVerifiedRoster, isCheckingIn]);

  // Wait for the Discord session before enrolling or repairing this device.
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

  // Legacy workers also navigate. Ignore their redundant check-in messages.
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SLEEP_STATUS_CHANGED' && signedInId.current) void fetchRoster();
      if (event.data?.type === 'PUSH_DEVICE_CHANGED') {
        setIsPushEnabled(Boolean(event.data.active));
      }
    };

    navigator.serviceWorker.addEventListener('message', handleSwMessage);
    return () => {
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [fetchRoster]);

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
      if (shouldPollRoster(!document.hidden, navigator.onLine, requests.busy())) void fetchRoster();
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
  }, [fetchRoster, handleForegroundResume, isSessionChecked, requests]);

  // Toggle buddy star
  const handleToggleStar = (memberId: string) => {
    setStarredMembers((prev) => {
      const next = prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId];
      try {
        if (signedInMemberId) localStorage.setItem(`${STORAGE_KEY_STARRED}:${signedInMemberId}`, JSON.stringify(next));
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

  const activeTourStepId = isTourOpen ? ZC_GUIDED_TOUR_STEPS[tourStepIndex]?.id : undefined;
  const previewDetails = activeTourStepId === 'card-details' || activeTourStepId === 'metastrike';
  const previewGroups = activeTourStepId === 'roster-buckets';
  // Temporarily show All without changing the saved Starred filter.
  const tourNeedsRoster = previewDetails || previewGroups || activeTourStepId === 'member-card-nag' || activeTourStepId === 'buddy-filter';

  const displayedMembers = useMemo(() => {
    if (!tourNeedsRoster && buddyFilter === 'buddies') {
      return members.filter((m) => starredMembers.includes(m.id));
    }
    return members;
  }, [members, buddyFilter, starredMembers, tourNeedsRoster]);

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
  const rosterSummary = lastUpdated === null
    ? (rosterFailed ? 'Roster unavailable' : 'Gathering the den…')
    : overdueFriends > 0
    ? `${overdueFriends} ${overdueFriends === 1 ? 'friend' : 'friends'} past bedtime`
    : windingDownFriends > 0 ? `${windingDownFriends} winding down` : 'The den is quiet';
  const rosterFox = overdueFriends > 0 ? 'alert' : windingDownFriends > 0 ? 'lantern' : 'sleeping';
  let primaryTourMemberId: string | null = null;
  if (previewDetails) primaryTourMemberId = currentUser?.id ?? null;
  if (activeTourStepId === 'member-card-nag') primaryTourMemberId = getTourNagTarget(categorized.overdue, currentUser?.id);
  if (activeTourStepId === 'buddy-filter') {
    for (const group of [categorized.overdue, categorized.windingDown, categorized.awake, categorized.sleeping]) {
      const friend = group.find(({ member }) => member.id !== currentUser?.id);
      if (friend) {
        primaryTourMemberId = friend.member.id;
        break;
      }
    }
  }
  const temporaryTourBucketId = primaryTourMemberId ? getTourMemberBucketId(primaryTourMemberId, categorized) : null;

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
      <main className="winter-scene flex min-h-screen flex-col items-center justify-center bg-night-bg text-cream-primary p-4">
        <Snowfall />
        <FoxMascot state="sleeping" size={56} className="animate-pulse mb-3" />
        <h1 className="text-xl font-bold tracking-tight">Z Catchers</h1>
        {sessionRetry || <p className="text-xs text-cream-secondary mt-1">Entering the Fox Den...</p>}
      </main>
    );
  }

  return (
    <main className="winter-scene flex min-h-screen flex-col bg-night-bg">
      <Snowfall />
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
        {isOffline && !rosterFailed && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-night-border bg-night-surface px-4 py-2.5 text-xs text-cream-secondary shadow-md animate-fade-in">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-status-amber animate-pulse shrink-0" />
              <span>You are offline. Updates will resume when you reconnect.</span>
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
          key={currentUser?.id ?? 'anonymous'}
          onEnablePush={handleOpenPushModal}
          isPushGranted={isPushEnabled}
          currentUser={currentUser}
          onPushStateChanged={setIsPushEnabled}
          onContinueToTour={tourOffer === 'setup' ? handleContinueToGuidedTour : undefined}
          onDeclineTour={tourOffer === 'setup' ? completeFirstTour : undefined}
          onResolved={handleOnboardingResolved}
          isResolutionLatched={isOnboardingResolved}
        />
        {tourOffer === 'standalone' && (
          <section className="mb-4 rounded-2xl border border-night-border bg-night-surface p-4">
            <h2 className="font-semibold">Want a quick tour of the Fox Den?</h2>
            <TourChoice onStart={handleContinueToGuidedTour} onDecline={completeFirstTour} />
          </section>
        )}

        <div className="mb-2 md:flex md:items-center md:justify-between md:gap-6">
          <RosterIntro foxState={rosterFox} summary={rosterSummary} />
          <div ref={rosterFooterRef} className="roster-footer border-night-border bg-night-surface/95 max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:border-t max-md:backdrop-blur-md md:w-full md:max-w-md md:shrink-0 md:rounded-2xl">
            {currentUser && (
              <div data-tour="tour-quick-checkin">
                <PinnedSelfActionBar
                  blocked={sleepBlocked}
                  feedback={sleepNotice}
                  currentUser={currentUser}
                  onCheckIn={handleCheckIn}
                  onWakeUp={handleWakeUp}
                  onCancelInBed={handleCancelInBed}
                  isCheckingIn={isCheckingIn || sleepBlocked}
                />
              </div>
            )}
            <BottomNav
              activeTab={activeTab}
              onChangeTab={handleMobileTabChange}
              isModerator={Boolean(currentUser?.is_moderator)}
            />
          </div>
        </div>

        <div className="mb-2 flex flex-wrap items-center gap-2">
          <div data-tour="tour-roster-filter" role="group" aria-label="Filter roster" className="inline-flex rounded-xl border border-night-border bg-night-surface p-0.5">
            {([['all', 'All'], ['buddies', 'Starred']] as const).map(([filter, label]) => (
              <button key={filter} type="button" aria-pressed={(tourNeedsRoster ? 'all' : buddyFilter) === filter} onClick={() => selectRosterFilter(filter)}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[10px] px-3 text-sm font-semibold text-cream-secondary hover:text-cream-primary focus-visible:ring-2 focus-visible:ring-status-amber aria-pressed:bg-status-amber/15 aria-pressed:text-status-amber">
                {filter === 'buddies' && <Star className="h-3.5 w-3.5" aria-hidden="true" />}
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={showLeaderboard && !isTourOpen}
            disabled={isTourOpen}
            onClick={() => setShowLeaderboard(value => !value)}
            className="flex min-h-[48px] items-center gap-1.5 rounded-xl border border-night-border bg-night-surface px-3 text-sm font-semibold text-cream-secondary hover:text-cream-primary focus-visible:ring-2 focus-visible:ring-status-amber aria-pressed:bg-status-amber/15 aria-pressed:text-status-amber"
          >
            <Trophy className="h-4 w-4" aria-hidden="true" />
            Leaderboard
          </button>
        </div>

        <RosterStatus updated={lastUpdated} zone={viewerTimezone} failed={rosterFailed}
          retrying={refreshing} retry={() => void fetchRoster()} />
        {loading ? (
          <RosterSkeleton />
        ) : rosterFailed && lastUpdated === null ? null : displayedMembers.length === 0 && buddyFilter === 'buddies' ? (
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
        ) : showLeaderboard && !isTourOpen ? (
          <StrikeLeaderboard members={displayedMembers} viewerId={currentUser?.id} onOpenProfile={handleOpenMemberProfile} />
        ) : (
          <div data-tour="tour-groups" className={previewGroups ? 'max-sm:[&>section]:mb-1' : undefined}>
            <StatusBucket
              id="overdue-past-bedtime"
              title="Overdue"
              count={categorized.overdue.length}
              accentColor="text-status-coral"
              icon={<ShieldAlert className="h-4 w-4 text-status-coral" aria-hidden="true" />}
              defaultExpanded={true}
              temporaryExpanded={previewGroups ? false : temporaryTourBucketId === 'overdue-past-bedtime' ? true : undefined}
              showEmptyState={previewGroups}
            >
              {categorized.overdue.map(({ member, state }) => (
                <div
                  key={member.id}
                  data-tour={primaryTourMemberId === member.id ? 'tour-primary-card' : undefined}
                  className="min-w-0"
                >
                  <MemberCard
                    previewDetails={previewDetails && member.id === currentUser?.id}
                    member={member}
                    state={state}
                    currentMemberId={currentUser?.id}
                    isStarred={starredMembers.includes(member.id)}
                    onToggleStar={handleToggleStar}
                    onCheckIn={handleCheckIn}
                    onCancelInBed={handleCancelInBed}
                    sleepNotice={sleepNotice}
                    isCheckingIn={isCheckingIn || sleepBlocked}
                    onOpenMetastrike={handleOpenMetastrike}
                    isModerator={Boolean(currentUser?.is_moderator)}
                    onOpenProfile={handleOpenMemberProfile}
                    onOpenSleepCalendar={handleOpenMemberProfile}
                    onWakeUp={handleWakeUp}
                    onOpenPunishments={() => openMySleep('punishments')}
                  />
                </div>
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
              temporaryExpanded={previewGroups ? false : temporaryTourBucketId === 'winding-down' ? true : undefined}
              showEmptyState={previewGroups}
            >
              {categorized.windingDown.map(({ member, state }) => (
                <div
                  key={member.id}
                  data-tour={primaryTourMemberId === member.id ? 'tour-primary-card' : undefined}
                  className="min-w-0"
                >
                  <MemberCard
                    previewDetails={previewDetails && member.id === currentUser?.id}
                    member={member}
                    state={state}
                    currentMemberId={currentUser?.id}
                    isStarred={starredMembers.includes(member.id)}
                    onToggleStar={handleToggleStar}
                    onCheckIn={handleCheckIn}
                    onCancelInBed={handleCancelInBed}
                    sleepNotice={sleepNotice}
                    isCheckingIn={isCheckingIn || sleepBlocked}
                    onOpenMetastrike={handleOpenMetastrike}
                    isModerator={Boolean(currentUser?.is_moderator)}
                    onOpenProfile={handleOpenMemberProfile}
                    onOpenSleepCalendar={handleOpenMemberProfile}
                    onWakeUp={handleWakeUp}
                    onOpenPunishments={() => openMySleep('punishments')}
                  />
                </div>
              ))}
            </StatusBucket>

            {/* 3. Awake */}
            <StatusBucket
              id="awake"
              title="Awake"
              showEmptyState={previewGroups}
              count={categorized.awake.length}
              accentColor="text-cream-secondary"
              icon={<Sun className="h-4 w-4 text-cream-secondary" aria-hidden="true" />}
              defaultExpanded={false}
              temporaryExpanded={previewGroups ? false : temporaryTourBucketId === 'awake' ? true : undefined}
            >
              {categorized.awake.map(({ member, state }) => (
                <div
                  key={member.id}
                  data-tour={primaryTourMemberId === member.id ? 'tour-primary-card' : undefined}
                  className="min-w-0"
                >
                  <MemberCard
                    previewDetails={previewDetails && member.id === currentUser?.id}
                    member={member}
                    state={state}
                    currentMemberId={currentUser?.id}
                    isStarred={starredMembers.includes(member.id)}
                    onToggleStar={handleToggleStar}
                    onCheckIn={handleCheckIn}
                    onCancelInBed={handleCancelInBed}
                    sleepNotice={sleepNotice}
                    isCheckingIn={isCheckingIn || sleepBlocked}
                    onOpenMetastrike={handleOpenMetastrike}
                    isModerator={Boolean(currentUser?.is_moderator)}
                    onOpenProfile={handleOpenMemberProfile}
                    onOpenSleepCalendar={handleOpenMemberProfile}
                    onWakeUp={handleWakeUp}
                    onOpenPunishments={() => openMySleep('punishments')}
                  />
                </div>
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
              temporaryExpanded={previewGroups ? false : temporaryTourBucketId === 'sleeping' ? true : undefined}
              showEmptyState={true}
              emptyMessage="No members currently asleep."
            >
              {categorized.sleeping.map(({ member, state }) => (
                <div
                  key={member.id}
                  data-tour={primaryTourMemberId === member.id ? 'tour-primary-card' : undefined}
                  className="min-w-0"
                >
                  <MemberCard
                    previewDetails={previewDetails && member.id === currentUser?.id}
                    member={member}
                    state={state}
                    currentMemberId={currentUser?.id}
                    isStarred={starredMembers.includes(member.id)}
                    onToggleStar={handleToggleStar}
                    onCheckIn={handleCheckIn}
                    onCancelInBed={handleCancelInBed}
                    sleepNotice={sleepNotice}
                    isCheckingIn={isCheckingIn || sleepBlocked}
                    onOpenMetastrike={handleOpenMetastrike}
                    isModerator={Boolean(currentUser?.is_moderator)}
                    onOpenProfile={handleOpenMemberProfile}
                    onOpenSleepCalendar={handleOpenMemberProfile}
                    onWakeUp={handleWakeUp}
                    onOpenPunishments={() => openMySleep('punishments')}
                  />
                </div>
              ))}
            </StatusBucket>
          </div>
        )}
      </div>

      {/* Allow the last tour target to scroll clear of the pinned mobile controls. */}
      {tourNeedsRoster && <div aria-hidden="true" className="h-[60dvh] sm:hidden" />}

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
          onStartTour={startGuidedTour}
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
        onRosterChanged={async () => { await fetchRoster(); }}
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
          onWakeUpUpdated={async () => { await fetchRoster(); }}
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

      {activeTourStepId === 'my-sleep' && currentUser && (
        <SleepCalendarModal isOpen tourPreview isMySleep initialTab="timetable"
          memberId={currentUser.id} member={currentUser} currentUser={currentUser} onClose={completeFirstTour} />
      )}
      {activeTourStepId === 'member-card-nag' && !primaryTourMemberId && (
        <div data-tour="tour-primary-card" aria-hidden="true"
          className="fixed left-1/2 top-[15dvh] z-50 w-[min(20rem,88vw)] -translate-x-1/2 rounded-2xl border border-night-border bg-night-surface p-4">
          <p className="text-xs text-cream-secondary">Example · No reminders will be sent</p>
          <p className="my-2 font-semibold">Luna · 20 minutes overdue</p>
          <div className="flex gap-2 text-sm">
            <span className="rounded-xl bg-status-coral p-2 text-night-bg">Nag in Journal</span>
            <span className="rounded-xl bg-night-elevated p-2">Details → Nag Notif</span>
          </div>
        </div>
      )}
      <GuidedTour
        targetMemberId={primaryTourMemberId}
        steps={ZC_GUIDED_TOUR_STEPS}
        isOpen={isTourOpen}
        currentStepIndex={tourStepIndex}
        onStepChange={(nextIndex) => setTourStepIndex(nextIndex)}
        onSkip={() => void completeFirstTour()}
        onComplete={() => void completeFirstTour()}
      />
    </main>
  );
}
