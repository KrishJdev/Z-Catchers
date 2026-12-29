# Z Catchers: Backend, Timezone & PWA Technical Reference

> **AGENT DIRECTIVE:** This document serves as the absolute technical blueprint for implementing the database models, Luxon timezone conversion engine, Sleep Shield notification guardrails, and Service Worker Web Push infrastructure for **Z Catchers**. Follow every algorithm and schema definition precisely.

---

## 1. Complete Database Schema (PostgreSQL / Supabase)

Use the current schema for new installations and the versioned migrations when upgrading. The excerpts below describe the data model. Timestamps use `TIMESTAMPTZ`. Local bedtimes use strict `HH:mm` strings paired with IANA timezones. [Installation schema](./supabase/schema.sql) · [Migrations](./supabase/migrations/)

```sql
-- 1. Members Table (Profiles, Schedules, and 48-Hour Cooldown State Machine)
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_username TEXT NOT NULL,
  discord_handle TEXT,
  avatar_url TEXT,
  journal_url TEXT NOT NULL,
  
  -- Active Schedule (Always evaluated in local time + IANA zone)
  bedtime_local VARCHAR(5) NOT NULL,        -- Format: "HH:mm" (e.g., "23:30")
  wake_time_local VARCHAR(5) NOT NULL DEFAULT '07:00',
  timezone TEXT NOT NULL,                   -- IANA string (e.g., "America/New_York", "Asia/Kolkata")
  weekly_schedule JSONB,                    -- 7-Day Variable Schedule: { mon: {bedtime, wake_time}, ..., sun: {bedtime, wake_time} }
  
  -- 48-Hour Cooldown Pending Queue
  pending_bedtime_local VARCHAR(5),
  pending_wake_time_local VARCHAR(5),
  pending_timezone TEXT,
  pending_weekly_schedule JSONB,            -- Pending 7-day variable schedule awaiting cooldown expiration
  pending_effective_at TIMESTAMPTZ,         -- UTC timestamp when pending promotion unlocks (NOW() + 48h)
  
  -- Role & Security
  role TEXT NOT NULL DEFAULT 'member',      -- 'member' | 'moderator' | 'owner'
  passcode_hash TEXT,                       -- Legacy PIN column retained for older data
  is_active BOOLEAN NOT NULL DEFAULT true,

  -- Monthly Strikes & Metastrikes Accountability System
  strikes_used INT NOT NULL DEFAULT 0 CHECK (strikes_used >= 0),
  metastrikes_used INT NOT NULL DEFAULT 0 CHECK (metastrikes_used >= 0 AND metastrikes_used <= 3),
  strike_cycle_month TEXT NOT NULL DEFAULT '2026-11', -- 'YYYY-MM' for lazy monthly reset

  -- Fast Wake-Up State Resolution
  last_woke_up_at TIMESTAMPTZ,              -- Exact UTC timestamp of most recent wake-up
  last_wake_cycle_date TEXT,                -- 'YYYY-MM-DD' in member's local timezone of latest logged wake cycle

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Push Subscriptions Table (Supports multi-device per member)
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh_key TEXT NOT NULL,
  auth_key TEXT NOT NULL,
  notify_personal BOOLEAN NOT NULL DEFAULT true,
  notify_community BOOLEAN NOT NULL DEFAULT true,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Notification Logs Table (Idempotency guard against duplicate cron dispatches)
CREATE TABLE notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,          -- 'WIND_DOWN_30M' | 'BEDTIME_HIT' | 'IN_BED_EARLY'
  local_date DATE NOT NULL,                 -- Sleeper's local date (YYYY-MM-DD)
  dispatched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(member_id, notification_type, local_date)
);

-- 4. Nightly Strike Logs Table (Automatic Strikes & Metastrike Passes)
CREATE TABLE nightly_strike_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  sleep_cycle_date TEXT NOT NULL,           -- Target member's local cycle date "YYYY-MM-DD"
  record_type TEXT NOT NULL CHECK (record_type IN ('pending_vote', 'strike', 'metastrike')),
  voter_ids JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of member IDs / tokens to enforce unique voters
  reason TEXT,                              -- Optional short note for Metastrikes (e.g. "Monthly Battle", "Birthday", "Family")
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(target_member_id, sleep_cycle_date)
);

-- 5. Rate Limits Table (Serverless-persistent sliding window rate limiting)
CREATE TABLE public.rate_limits (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL DEFAULT 1,
  window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_rate_limits_expires_at ON public.rate_limits (expires_at);
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limits FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rate_limits TO service_role;
CREATE POLICY "Service role full access on rate_limits" ON public.rate_limits
  FOR ALL USING (auth.role() = 'service_role');

-- 6. Cron Locks Table (Cron execution locks & notification event idempotency)
CREATE TABLE public.cron_locks (
  lock_key TEXT PRIMARY KEY,
  locked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb
);
CREATE INDEX idx_cron_locks_expires_at ON public.cron_locks (expires_at);
ALTER TABLE public.cron_locks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.cron_locks FROM anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cron_locks TO service_role;
CREATE POLICY "Service role full access on cron_locks" ON public.cron_locks
  FOR ALL USING (auth.role() = 'service_role');

-- 7. Sleep Logs Table (Historical Sleep & Wake Duration Records)
CREATE TABLE IF NOT EXISTS public.sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  cycle_date TEXT NOT NULL, -- "YYYY-MM-DD" in member's local IANA timezone representing the night's cycle
  timezone TEXT NOT NULL DEFAULT 'UTC',
  target_bedtime TEXT,      -- "HH:mm" scheduled bedtime for this cycle
  target_wake_time TEXT,    -- "HH:mm" scheduled wake time for this cycle
  in_bed_at TIMESTAMPTZ,    -- Exact UTC timestamp when member checked in to bed
  in_bed_local_time TEXT,   -- "HH:mm" in member's local timezone
  woke_up_at TIMESTAMPTZ,   -- Exact UTC timestamp when member woke up
  woke_up_local_time TEXT,  -- "HH:mm" in member's local timezone
  wake_source TEXT CHECK (wake_source IN ('button', 'manual')),
  duration_minutes INTEGER, -- Calculated total sleep duration in minutes
  status TEXT NOT NULL DEFAULT 'on_time' CHECK (status IN ('on_time', 'late', 'missed', 'metastrike')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (member_id, cycle_date)
);
CREATE INDEX IF NOT EXISTS idx_sleep_logs_member_cycle ON public.sleep_logs (member_id, cycle_date DESC);
ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read sleep_logs" ON public.sleep_logs;
DROP POLICY IF EXISTS "Public can view sleep logs" ON public.sleep_logs;
CREATE POLICY "Service role full access on sleep_logs" ON public.sleep_logs FOR ALL USING (auth.role() = 'service_role');
```

---

## 2. Timezone Math & Sleep Engine (`src/lib/sleepEngine.ts`)

Antigravity must implement these helper functions using `luxon` to prevent manual offset calculation errors.

### 2.1 Self-Healing 48-Hour Cooldown Promotion
Whenever a member record is fetched or evaluated by an API route:
1. Check if `pending_effective_at` is not null.
2. If `DateTime.utc() >= DateTime.fromISO(member.pending_effective_at)`:
   * Promote `pending_bedtime_local` -> `bedtime_local`, `pending_timezone` -> `timezone`.
   * Clear all `pending_*` columns and update `updated_at = NOW()`.
3. Otherwise, retain active columns and expose `pendingEffectiveAt` to the frontend for countdown displays.

### 2.2 Status Bucket & Cross-Timezone Conversion Algorithm
Given a member's active schedule and a viewer's IANA timezone (`viewerTimezone`):

```typescript
import { DateTime } from 'luxon';

export interface MemberSchedule {
  id: string;
  discordUsername: string;
  bedtimeLocal: string;     // "23:30"
  wakeTimeLocal?: string;   // "07:00"
  timezone: string;         // "America/New_York"
  journalUrl: string;
  isInBed?: boolean;        // Active in-bed flag
  isWokeUp?: boolean;       // Active woke-up flag
  // ... other fields
}

export type SleepBucket = 'BEDTIME_NOW' | 'OVERDUE' | 'OVERDUE_BEDTIME' | 'WINDING_DOWN' | 'SLEEPING' | 'AWAKE';

export function computeMemberState(
  member: MemberSchedule,
  viewerTz: string,
  nowUtc = DateTime.utc(),
  isInBedOverride?: boolean
) {
  // 1. Manual-Only State Transitions & Rules:
  // - "Asleep" (SLEEPING) is entered STRICTLY when the member clicks "I'm in Bed" (effectiveInBed === true).
  // - "Awake" (AWAKE) is entered STRICTLY when the member clicks "Wake Up" (hasLoggedWakeUp === true), or
  //   via the Fallback Rule: if an unchecked-in member exceeds their scheduled wake-up time, they transition
  //   directly from Overdue to AWAKE, leaving the missed bedtime penalized.
  // - Members do NOT automatically transition to SLEEPING or AWAKE based on elapsed time alone.
  // - Unchecked-in members drop into the "Overdue / Past Bedtime" bucket the exact moment their scheduled
  //   bedtime passes (currentLocalTime >= scheduledBedtime, diffMinutes >= 0).
  // - Grace ends and a missed check-in becomes eligible for an automatic strike at diffMinutes >= 10.
  //   The member stays in Overdue until they check in or reach their scheduled wake time.

  // 1. Parse sleeper's local bedtime and wake time in their IANA zone
  const [bHours, bMinutes] = member.bedtimeLocal.split(':').map(Number);
  const wakeTime = member.wakeTimeLocal || '07:00';
  const [wHours, wMinutes] = wakeTime.split(':').map(Number);
  const sleeperNow = nowUtc.setZone(member.timezone);
  
  let bedtimeToday = sleeperNow.set({ hour: bHours, minute: bMinutes, second: 0, millisecond: 0 });
  
  // Handle midnight boundary wrap: construct yesterday, today, and tomorrow instances to find the closest one
  const bedtimeYesterday = bedtimeToday.minus({ days: 1 });
  const bedtimeTomorrow = bedtimeToday.plus({ days: 1 });
  
  const candidates = [bedtimeYesterday, bedtimeToday, bedtimeTomorrow];
  // Find the bedtime instance closest to current time
  let targetBedtime = candidates.reduce((closest, curr) => 
    Math.abs(curr.diff(sleeperNow, 'minutes').minutes) < Math.abs(closest.diff(sleeperNow, 'minutes').minutes) ? curr : closest
  );

  const diffMinutes = sleeperNow.diff(targetBedtime, 'minutes').minutes; // negative = before bedtime, positive = after bedtime

  // Derive target wake time relative to target bedtime
  let targetWakeTime = targetBedtime.set({ hour: wHours, minute: wMinutes, second: 0, millisecond: 0 });
  if (targetWakeTime <= targetBedtime) {
    targetWakeTime = targetWakeTime.plus({ days: 1 });
  }

  // Derive check-in and wake-up status from member fields before evaluating buckets
  const effectiveInBed = isInBedOverride !== undefined ? isInBedOverride : Boolean(member.isInBed);
  const hasLoggedWakeUp = Boolean(member.isWokeUp);
  const isPastWakeTime = sleeperNow >= targetWakeTime;

  let bucket: SleepBucket = 'AWAKE';
  let statusText = '';
  let isSleepShieldActive = false;

  if (effectiveInBed && !hasLoggedWakeUp) {
    // Explicit in-bed click via /api/members/in-bed
    bucket = 'SLEEPING';
    isSleepShieldActive = !isPastWakeTime;
    statusText = isPastWakeTime ? `In Bed • Past Wake Time (${wakeTime})` : 'Catching Z\'s (Asleep)';
  } else if (diffMinutes < 0 && diffMinutes >= -60) {
    bucket = 'WINDING_DOWN';
    statusText = `Bedtime in ${Math.abs(Math.floor(diffMinutes))}m`;
  } else if (diffMinutes >= 0 && !isPastWakeTime) {
    // Overdue / Past Bedtime section (from minute 0 onward until in-bed or scheduled wake)
    bucket = 'BEDTIME_NOW'; // UI maps to 'Overdue / Past Bedtime' section
    statusText = diffMinutes < BEDTIME_GRACE_MINUTES
      ? `Grace Period: ${Math.ceil(BEDTIME_GRACE_MINUTES - diffMinutes)}m left`
      : `Bedtime hit ${Math.floor(diffMinutes)}m ago — Nag them!`;
  } else {
    // Fallback Rule: unchecked-in member past scheduled wake time transitions directly to AWAKE
    bucket = 'AWAKE';
    const nextBedtime = diffMinutes < 0 ? targetBedtime : bedtimeTomorrow;
    const hoursUntil = Math.floor(nextBedtime.diff(sleeperNow, 'hours').hours);
    statusText = `Awake • Bedtime in ${hoursUntil}h`;
  }

  // 2. Convert sleeper's next bedtime into viewer's local timezone for clean display
  const viewerBedtime = targetBedtime.setZone(viewerTz);
  const formattedViewerTime = viewerBedtime.toFormat('h:mm a');
  const formattedSleeperTime = targetBedtime.toFormat('h:mm a');

  return {
    bucket,
    statusText,
    isSleepShieldActive,
    formattedViewerTime,
    formattedSleeperTime,
    diffMinutes
  };
}
```

### 2.3 Monthly Strikes & Metastrikes Accountability System Engine

The accountability system ensures members adhere to their bedtimes with automated evaluation while accommodating valid life events through metastrike passes.

#### 1. Core Accountability Rules
* **Automated 10-Minute Bedtime Strike Engine:** Automatically issues 1 normal strike if an active member has not logged "In Bed" within 10 minutes past their scheduled bedtime (`currentLocalTime >= scheduledBedtime + 10 minutes`). Evaluated per member according to their active daily or weekly timetable in their local timezone.
* **Scope Restriction:** Strikes apply strictly to missed bedtimes. Wake-up actions in `/api/members/wake-up` must never trigger strikes.
* **Peer Strike Voting Removed:** Manual peer strike voting has been removed and disabled (`POST /api/members/strikes` returns 403 `PEER_VOTING_DISABLED`). Regular members cannot vote to strike others.
* **Strike thresholds:** Every third verified strike in a member’s local calendar month earns a distinct punishment. Automatic strikes continue beyond three.
* **Metastrikes (Max 3 per calendar month):** Reviewed passes for unexpected or important events (e.g. Monthly Battle, Family Event, Birthday Celebration, Health Emergency).
* **Monthly rollover:** Strike progress and Metastrike usage use the member’s local calendar month. The stored sleep-cycle date determines the strike month. Open tasks carry over. Progress reads use the pending timezone once its existing cooldown expires.

#### 2. Timezone & 10-Minute Cutoff State Machine
* **`BEDTIME_GRACE` ($0 \le \text{diffMinutes} < 10$)** starts when the member enters the "Overdue / Past Bedtime" section at bedtime. The countdown rounds up, so it shows 1m at +9:59.
* **`OVERDUE_NAG_NOW` ($\text{diffMinutes} \ge 10$)** starts at +10:00. An eligible missed check-in can receive one automatic strike. A timely check-in or an approved Metastrike protects the cycle.
  * The sleep engine, current and catch-up dispatcher checks, and server-side strike and Metastrike cutoff calculations use `BEDTIME_GRACE_MINUTES`. The card reads the nightly strike record before showing **Strike recorded**.
  * **Overdue Bucket Retention:** The member remains in the "Overdue / Past Bedtime" section after receiving the strike until they either explicitly log "I'm in Bed" (which transitions them to `SLEEPING`) or their scheduled wake-up time passes (which transitions them directly to `AWAKE` via the fallback rule).
  * **Idempotency:** Automatic strikes are tracked via `AUTO_BEDTIME_STRIKE` in `notification_logs` and `nightly_strike_logs`, ensuring at most 1 automatic strike per sleep cycle across repeated cron passes.

The Supabase service role calls `apply_nightly_strike` to change a nightly record and its monthly counters in one transaction. The function locks the member, checks the expected record type and rechecks durable check-in evidence before issuing a strike. A failed write leaves the cycle available for retry.

#### 3. Reviewed Metastrike requests

The request picker uses the server's Luxon sleep-cycle anchor and eligibility for the current cycle and three dates on either side. A past cycle requires a nightly strike. The request stores the cycle date, timezone and trimmed reason. A pending request reserves one slot in the cycle's local month. Withdrawal, decline and closure without use release the slot. Pending requests leave dispatcher protection and strike totals unchanged until approval.

The review transaction rechecks live roles, the strike source and the month's quota. Moderators can review Member and Owner requests. The Owner can review Member and Moderator requests. The staff queue, detail and decision exclude self-review. Approval before cutoff protects the night. Approval after a recorded strike replaces it and recalculates the earned month's strikes and tasks. If the nightly outcome is unknown after cutoff, approval records the reviewer and decision time, moves the request to `checking`, and retains its quota reservation. The nightly writer applies the reserved pass in the strike transaction. Each dispatch also checks outstanding approvals against durable sleep evidence and the previous-night recovery window. A confirmed no-strike cycle closes without a charge. The shared calendar shows the dated strike and applied Metastrike. The shared roster shows protection status. Reasons and decisions remain private, and history reads use `Cache-Control: private, no-store`.

#### 4. Punishment records and dated corrections

Each full group of three verified strikes in the member's local calendar month earns one task. A strike is attributed to its stored sleep-cycle date even if posting crosses midnight or the member changes timezone. The ledger uses nightly strikes and dated, auditable moderator corrections. The monthly member counters serve existing callers as projections.

The task view exposes `metastrike_hold` when the reviewed workflow is enabled and a replacement could undo the threshold. The relevant task is `pending` until assignment is permitted. An affected assigned task supports edits, with completion paused until the hold clears. A correction or Metastrike that disqualifies a threshold cancels its open task. Re-earning the threshold reopens the same record, and completed work remains in history. Open tasks carry over across months.

#### 5. REST API endpoints

| Endpoint | Authorization and response |
| --- | --- |
| `GET /api/members/punishments` | Active Discord profile owner. Returns `month`, `strikes_used`, `metastrikes_used`, `strikes_toward_next`, `strikes_per_punishment`, `open_count`, `open_items` oldest first, and completed and pardoned `history` newest first. An optional `memberId` must match the authenticated member. |
| `GET /api/members` | Requires an active linked session. Returns active community profiles with the current effective schedule, status and shared accountability totals. Only the viewer's row includes pending changes, exact current sleep evidence, nightly log details, and `open_punishment_count`. |
| `GET /api/members/sleep-history` | Requires an active linked viewer and an active target. Peers receive daily status and the current shared profile schedule. The profile owner also receives check-in and wake times, sleep duration, and monthly summary. |
| `GET /api/mod/punishments` | Requires a signed Discord session with an active Owner or Moderator role. Defaults to the `awaiting_assignment` queue. Pass `status=assigned` or `status=pending` for other sections and `offset` for the next page of up to 50. A `punishment_id` query instead returns `item`, `open_count`, and `verified_strikes` for that earned month. |
| `POST /api/mod/punishments` | Same moderator authorization. Accepts `punishment_id` and `action`. For `assign` and `edit`, supply `title` (1–120 characters) and optional `instructions` (up to 2,000) and `due_at` (a future ISO timestamp with required seconds, an optional fraction of 1–3 digits, and `Z` or a signed `HH:mm` offset, for example `2099-12-05T18:00:00.000Z`). The `complete` action only needs the task ID. The `pardon` action requires a written `reason` (1–500 characters). The `add_strike` and `remove_strike` actions require `cycle_date` in the earned month, `reason` (1–500 characters), and a UUID `request_id` reused on retry. Removal also requires a matching `source_id` from the detail read. Returns `success`, `item`, `open_count`, and `correction_id` for dated changes. |
| `GET /api/members/strikes` | Active Discord profile owner. Without a query month, returns the current cycle log and compatibility counts. With `month=YYYY-MM`, returns the member's dated entries and display timezone with `Cache-Control: private, no-store`. Staff use the same owner scope for this route. |
| `POST /api/members/strikes` | Compatibility endpoint returns 403 `PEER_VOTING_DISABLED` for vote requests. Legacy vote columns and rows remain in storage. |
| `GET /api/members/strikes/metastrike/requests` | Active linked member. Optional `month=YYYY-MM` selects private request history. Returns the seven date choices, each month's quota, unavailable reasons and the submission gate. |
| `POST /api/members/strikes/metastrike/requests` | Same member scope. Send `action=submit`, a stable UUID `request_id`, `cycle_date` and `reason`. Use `action=withdraw` with the existing request ID. |
| `GET /api/mod/metastrikes` | Live staff and scoped targets. `status=pending` lists oldest first with the pending count. `status=decided` lists recent decisions. Use `offset` for pagination or `request_id` for detail. |
| `POST /api/mod/metastrikes` | Same staff scope. Send `request_id` and `action=approve` with the reviewed `expected_source_id` (explicit null when absent), or `action=decline` with a 1–500-character explanation. HTTP 409 requires a fresh read before another decision. |
| `POST /api/members/strikes/metastrike` | Legacy instant-write endpoint for eligible callers before the reviewed cutover. The database rejects instant writes after `reviewed_metastrikes_required` is enabled. |
| `GET /api/mod?view=strike_month&member_id=…` | Live Owner for any profile or live Moderator for any other profile. The roster response exposes `can_review_strikes` per row for the current staff session. Optional `month=YYYY-MM` defaults to the member's current local month. Returns the month, verified sources with their date and reason, the selected month's strike count, and the open task count across all months. Available for profiles with zero tasks. |
| `POST /api/mod` with `add_strike` or `remove_strike` | Same target rules. Send `member_id`, `cycle_date`, `reason` (1–500 characters), and a stable UUID `request_id`. Removal also requires the source's `source_id` from the review. Returns the refreshed month and counts with `correction_id`. The roster is the staff entry point for dated changes. |
| `POST /api/mod` with `adjust_passes` or `clear_metastrike_log` | Owner-only, subject to target role checks. The Metastrike balance is bounded at three. Older action names accept pass-only requests. |

Apply `20261224170000_punishment_pardon.sql` after privilege hardening and before deploying Pardon. Read `threshold_number` within each member's `earned_month`. Pardon records the staff ID, time and reason in the restricted action log. Repeating the same pardon returns the original timestamp. A conflicting pardon returns 409. Private history includes `pardoned_at` and excludes the reason.

Apply `20261123_punishment_task_apis.sql` after the strike ledger migration. Service-role RPCs enforce ownership for member reads. The API and badge become available after `punishment_rollout.screens_visible` is enabled following activation and seed. Punishment APIs return private, no-store responses. A closed rollout returns HTTP 503 with `PUNISHMENT_ROLLOUT_CLOSED`. A failed dependency returns HTTP 503 with `PUNISHMENT_SERVICE_UNAVAILABLE`. Successful reads can return an empty list. Invalid input returns 400, unknown tasks return 404, and invalid task transitions or conflicting correction retries return 409.

Moderator writes lock the same member row as the ledger and return the updated task and all-month open count from that transaction. New staff actions record the live actor's member ID and action time. Historical audits can contain `master_mod`. Retrying completion preserves its timestamp and audit record. Exact dated correction retries reuse the original correction.

Apply `20261128_punishment_diagnostics.sql` after the live-role migration for the restricted rolling audit. Use `recent_punishment_ledger_issues()` in the database operator session and the authenticated dispatcher's `strikeWriteFailures` count. See the [operator audit and recovery procedure](PUNISHMENTS_RELEASE_CHECKLIST.md#ongoing-ledger-audit).

Apply the roster migrations through `20261203_staff_strikes_and_profile_history.sql` before deploying **Edit strikes**. The action works while punishments are closed. The correction locks rollout, actor and target, reuses the dated correction writer and returns the revised month. While the ledger is inactive, a new current-month correction adjusts the existing legacy counter once and leaves task generation for cutover. The older generic strike RPC rejects counter edits, and clearing a nightly record through the pass controls requires a Metastrike record.

Apply `20261204_punishment_deadlines.sql` after the roster migrations. Assignments without an explicit `due_at` default to seven calendar days in the member’s effective timezone. Omission on edit preserves the stored deadline. Private task reads expose `due_at` and `member_timezone`. The task audit records the previous and saved deadlines. Existing assignments can receive a deadline through Edit task. Rollover keeps open tasks and their timestamps.

Apply `20261130_private_strike_history.sql` before deploying the private calendar. Its nightly trigger captures issuance and changes inside both the legacy and active strike writer transactions. It backfills available nightly sources and snapshots. An older source can have a known cycle date and an unknown original issuance time. Dated staff corrections retain their own recorded timestamps. `get_member_strike_history` rechecks active Discord ownership and uses `verified_monthly_strikes` for the counted status. Both monthly reads work while punishment screens are closed. `GET /api/members/strikes?view=profile&memberId=<uuid>&month=YYYY-MM` rechecks the active Discord viewer and target, and returns the month, timezone and dated events. The profile response omits internal source IDs and replacement deadlines. Reasons, request decisions and punishments use their existing private endpoints.

---

## 2.5 7-Day Variable Sleep Schedule Engine & Cross-Midnight Resolution

### 1. Canonical TypeScript Schedule Types
Defined in `src/lib/sleepEngine.ts` and re-exported in `src/lib/timezone.ts`:
```typescript
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface DailySchedule {
  bedtime: string;   // 24-hour "HH:mm" format (e.g. "23:30" or "01:00")
  wake_time: string; // 24-hour "HH:mm" format (e.g. "07:30")
}

export type WeeklySchedule = Record<DayKey, DailySchedule>;
```

### 2. Daily Schedule Resolution (`getScheduleForDay`)
Resolves the active target bedtime and wake time for any given day in the member's local timezone:
1. Maps Luxon's `weekday` index (1 = Monday ... 7 = Sunday) to the corresponding `DayKey`.
2. Reads `member.weekly_schedule[dayKey]` if populated.
3. Fallback: If `dayKey` is `'fri'` or `'sat'` and `member.weekend_bedtime_local` is set, resolves weekend hours; otherwise falls back to base `bedtime_local` and `wake_time_local`.

### 3. Cross-Midnight Cycle Resolution (`resolveActiveSleepCycle`)
Evaluates the member's current sleep cycle cleanly across midnight boundaries:
1. **Yesterday's Cycle First:** Checks `sleeperNow.minus({ days: 1 })`. Resolves yesterday's cycle if `sleeperNow` falls within yesterday's active window (`yStart = bedtime - 360m` to `yEnd`):
   * **Actively Checked-In Members (`effectiveInBed && !hasWokeUp`):** An open check-in remains in `SLEEPING` past scheduled `wake_time` until an explicit "Wake Up" action is logged, or until a 16-hour staleness safety cap (capped before today's wind-down, but never earlier than `wake_time`).
   * **Woken Members (`hasWokeUp`):** Retains yesterday's cycle for a 4-hour post-wake window (or until today's wind-down), remaining `AWAKE`.
   * **Unchecked-In Members (`!effectiveInBed`):** Yesterday's cycle terminates strictly at scheduled `wake_time` (`yEnd = wakeDateTime`), transitioning overdue members directly to `AWAKE` for the daytime without ever marking them asleep.
2. **Today's Cycle Second:** Once yesterday's wake window or staleness limit has elapsed, resolves today's cycle date and target schedule via `getScheduleForDay(member, sleeperNow)`.

### 4. Backward Compatibility & Flat Column Synchronization
When saving a 7-day variable schedule via `/api/members/update-schedule` or `/api/mod`:
* `weekly_schedule.mon.bedtime` / `wake_time` are written to `bedtime_local` / `wake_time_local`.
* `weekly_schedule.sat.bedtime` / `wake_time` are written to `weekend_bedtime_local` / `weekend_wake_time_local`.
* Legacy payloads with only flat columns automatically synthesize an equivalent 7-day `weekly_schedule` object.

### 5. 3-Mode Schedule Editor (`MyScheduleModal.tsx`)
* **Every Day:** Single bedtime and wake time applied synchronously across all 7 days.
* **Weekdays / Weekends:** Mon–Thu + Sun regular hours vs. Fri–Sat weekend hours.
* **Custom Per Day:** Full 7-day editor with interactive day pills (min 44px touch targets), quick copy actions ("Copy to Weekdays", "Copy to Weekend", "Apply All 7 Days"), and a compact 7-day summary preview.

Apply `20261201_reviewed_metastrikes.sql` before deploying the reviewed screens. Both switches default to false. Enable the database review requirement and request intake during the coordinated release after ledger recovery. Owner intake requires an authorized operator procedure. See the [release checklist](PUNISHMENTS_RELEASE_CHECKLIST.md).

---

## 3. PWA & Web Push Notification Engine

### Shared appearance

Apply `20261225221200_winter_theme.sql` before deploying. The single `site_appearance` row starts with winter disabled and revision zero. The service role can read this row. Browser roles have no direct access.

`GET /api/appearance` is public and returns only `winter_enabled` and `revision` with `Cache-Control: no-store`. A failed read returns 503. Clients start in Warm Dark and keep the newest confirmed revision through transient failures. Refresh on load, foreground return, reconnect and every 60 seconds while visible.

`POST /api/mod` accepts `action: "set_winter_theme"`, a boolean `winter_enabled` and an integer `expected_revision`. Require a same-origin request and a recent Owner sign-in. The service-only function locks the live Owner and appearance row, rechecks the session and rejects a stale revision with 409. Return 428 for a sign-in that needs renewal. Each actual change increments the revision and records the old and new values in `moderation_actions.details` with a null target in the same transaction. The Owner immediately applies the returned state.

### 3.1 Service Worker (`public/sw.js`)
Must be placed in the public directory to intercept push payloads and handle deep links.

```javascript
self.addEventListener('push', function(event) {
  if (!event.data) return;
  const data = event.data.json();
  
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [200, 100, 200],
    data: { url: data.url }
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  const targetUrl = event.notification.data.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(windowClients => {
      // Check if there is already an open window, focus it and navigate
      for (let client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          client.focus();
          return client.navigate(targetUrl);
        }
      }
      // Otherwise open a new window which triggers native Discord app deep-linking
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
```

The service worker stores the device's last confirmed push endpoint, rotation credential, and repair status in IndexedDB. It commits a new credential to device storage before submitting it with an authenticated enrollment or sync. Supabase stores only its digest. Background rotation presents the credential and expected previous endpoint. A single database update preserves the subscription ID and alert preferences, and an exact retry confirms a prior success. After the Phase 4 push migration, both enrollment and rotation require a device credential. Verify active legacy bindings through the release checklist before cutover. The migration fails if an active profile still has a credentialless binding. A failed rotation leaves the last confirmed endpoint available for signed-in repair. Unlinking deletes the subscription and its credential.

### 3.2 Notification Dispatcher Logic (Canonical Cron Endpoint: `/api/cron/dispatch-notifications`)
The one-minute Supabase job is installed separately with `supabase/schedule_dispatch.sql`. Vercel is configured for a daily run and GitHub Actions provides a best-effort fallback. Each invocation enforces the **Sleep Shield** and distributed idempotency:

1. **Window-Level Concurrency Lock:** Acquires `cron_window:<YYYY-MM-DDTHH:mm>` lock (55s TTL) in `public.cron_locks` to prevent duplicate concurrent runs between Vercel Cron and GitHub Actions fallback runners.
2. Find all active members $M$ whose local time matches either **T-Minus 30 minutes** or **T-Minus 0 minutes**.
3. **Per-Member Event Lock:** Acquires `notif:<member_id>:<date>:<event_type>` lock in `public.cron_locks` (five-minute processing lease) before sending. Record receipts for successful subscriptions, retain them on temporary failures and retry within the stage window. Complete the stage after all eligible destinations have succeeded or expired.
   The dispatcher verifies the captured lease before sending, recording a receipt, or completing the stage. Receipt writes retry under that lease. If receipt persistence fails, the stage remains pending while unrelated stages continue. Lease renewal merges known and durable receipts in the database, and stage completion and its audit commit together. If an in-flight push is accepted and the worker exits or loses its lease before persisting the receipt, a retry can still duplicate that push.
4. **Personal Notification:** Send the personal reminder in the 30 minutes before bedtime. Send bedtime and strike alerts to unchecked-in members after bedtime. An open check-in silences the device. A completed cycle remains protected for the remainder of its eight-hour quiet window.
5. **Community Nag Notification:** 
   * Query all members $C \neq M$ where `notify_community = true`.
   * Evaluate $C$'s sleep state using Algorithm 2.2.
   * **GUARDRAIL:** Exclude checked-in recipients, anyone within 15 minutes before bedtime, and members who have already slept during the current eight-hour quiet window. An overdue member who has not gone to bed remains eligible.
   * Dispatch push alert to remaining awake members containing $M$'s `journal_url`.
6. **Push TTL:** Wind-down expires at the selected bedtime. Bedtime alerts and community nags can queue for up to five minutes and expire by the end of the 30-minute recovery window. The dispatcher checks current sleep history before each community push and limits delivery to the time before the recipient’s pre-bedtime quiet period. Strike alerts can queue for up to five minutes within a 30-minute alert window after the strike is committed. A missed strike alert can retry from its ledger entry without issuing another strike. Manual nags can queue for up to two minutes, bounded by the end of the selected wind-down or overdue window when applicable.

### Manual reminder pushes

`POST /api/members/nag-notif` uses the recipient’s active Luxon sleep cycle. Bedtime nags open exactly 60 minutes before bedtime and keep the existing eight-hour overdue window, Sleep Shield, check-in, and Metastrike protections. Each pre-bedtime send rounds the remaining time up to a whole minute, includes the recipient's local bedtime, and expires by bedtime. Requests at or after bedtime use overdue copy. Wake-up nags keep their existing scheduled wake-time check.

`claim_manual_nag` atomically claims one five-minute cooldown per sender, recipient, and sleep-cycle date across all manual reminder stages. During rollout it checks legacy stage claims under the same lock. Rejected retries return the remaining seconds in JSON and `Retry-After`. When no delivery succeeds, cleanup releases only the exact claim timestamp. Journal assists use their existing log key. When there are no push devices, the response lets the roster show the recipient’s validated Discord journal link beside delivery feedback.

---

## 4. Discord Journal Validation
All user-submitted journal links must be validated against this strict regex before saving to the database:
```regex
^https:\/\/(ptb\.|canary\.)?discord\.com\/channels\/\d+\/\d+(\/\d+)?$
```

---

## 5. Automated CI Pipeline & Unified Test Runner
* **GitHub Actions Pipeline (`.github/workflows/ci.yml`):**
  * Triggered on `push` to `main`, `dev`, `krish` and `pull_request` to `main`, `dev`.
  * Runs on Ubuntu with Node.js 22.
  * Steps: `npm ci` -> `npm run typecheck` -> `npm run build` -> `npm run test:unit`.
* **NPM Helper Scripts:**
  * `npm run typecheck`: Runs `tsc --noEmit` across all project files.
  * `npm run test:unit`: Runs all 21 offline unit/static test suites via `node --import tsx scripts/run-tests.mjs --unit`.
  * `npm run test:all`: Runs all 22 verification suites including live Supabase integration tests via `node --import tsx scripts/run-tests.mjs --all`.

---

## 6. "I Woke Up" & Sleep History API Endpoints

### Discord sessions and account activation

Discord sign-in issues an opaque Secure, HttpOnly, SameSite=Lax cookie over HTTPS. The database stores its SHA-256 digest in the restricted `member_sessions` table. Each authenticated request matches the active profile, verified Discord link, and current account access version. All roles use a rolling 30-day session. Foreground checks (`GET /api/auth/me`) and authenticated writes renew both the database deadline and cookie for 30 days. Passive roster polling leaves expiry alone. Renewal preserves the original Discord sign-in time for sensitive actions. Apply `20261226000100_rolling_sessions.sql` before deploying the app. Existing valid sessions transition on renewal. Expired sessions require sign-in.

`POST /api/auth/logout` revokes the current session. Role, active-status, and Discord link changes revoke all sessions for the affected profile. New sign-in is required after those changes and after the cutoff from legacy browser tokens. OAuth onboarding proof uses `SESSION_SECRET` or a claim key derived from the Discord client secret. Push devices retain their own rotation credential.

Use `POST /api/mod` with `set_member_active`, `member_id`, `is_active`, `expected_active`, and `expected_access_version` from the staff roster. Moderators can change Member status. The Owner can also change Moderator status. The transaction rechecks both roles, the confirmed version and state, recent sign-in, and admission blocks. It records `deactivate_member` or `reactivate_member` and revokes the target's sessions in the same transaction. HTTP 409 asks staff to review fresh roster data. HTTP 428 asks them to sign in with Discord again. The recent sign-in window defaults to 15 minutes for activation, role changes, deletion, legacy bulk actions, and webhook commands.

### Staff authorization and schedule writes

The database supports `member`, `moderator`, and `owner`. It enforces at most one Owner, whose row must be active and Discord-linked. Staff endpoints match the Discord session’s member ID and Discord ID to the active row and authorize using its current role. Guard the target’s role in the staff write so a concurrent promotion cannot grant access to a protected target.

The same-origin `POST /api/mod` action `set_moderator` takes `member_id`, `expected_role`, and `new_role`. The service-role function checks the actor’s live Owner role, verified Discord link, and recent session, locks the target, and returns HTTP 409 if the expected role is stale. Promotions require an active, linked member. A successful change records the actor, target, old and new roles, and timestamp in `moderator_role_changes`. Follow the [operator checklist](MODERATION_ROLLOUT_CHECKLIST.md#phase-1-owner-bootstrap) for the initial Owner assignment.

`POST /api/members/update-schedule` is the profile owner’s self-service route. Schedule changes in every role write to the 48-hour queue. Use `POST /api/mod` with `edit_schedule` for immediate schedule changes and `approve_cooldown` for early approval. Moderators can target members and the Owner can target members or moderators. Send the roster row’s `updated_at` as `expected_updated_at` for immediate edits. Send the reviewed queue fields as `expected_pending` for approval. The staff transaction returns HTTP 409 when the profile version or the reviewed queue differs from the stored values. Staff write transactions recheck the actor and target while holding their database locks. Audit new staff actions with the signed-in member ID and retain historical `master_mod` records.

### 6.1 `POST /api/members/wake-up`
Allows authenticated members to log when they woke up for their active or recent sleep cycle.

* **Authentication:** A signed Discord session for the active profile or an authorized staff session for an eligible target.
* **Modes:**
  * **Instant Button:** `{ mode: 'button' }` (or empty body). Uses current UTC instant in member's timezone, sets `wake_source: 'button'`.
  * **Manual Time Entry:** `{ mode: 'manual', wokeUpTime: 'HH:mm', cycleDate?: 'YYYY-MM-DD' }`.
* **Validation & Business Logic:**
  * `wokeUpTime` matches strict 24-hour `/^([01]\d|2[0-3]):[0-5]\d$/`.
  * Wake-up time cannot be in the future relative to current time.
  * Cycle dates restricted to past 7 days.
  * Wake-up time must be chronologically after bedtime check-in for that cycle.
* **Duration Calculation:**
  * Cross-midnight difference: `DiffInMinutes(woke_up_at, in_bed_at)` clamped between 1 and 1440 minutes.
* **Updates:**
  * Upserts `sleep_logs` record with `woke_up_at`, `woke_up_local_time`, `wake_source`, and `duration_minutes`.
  * Updates member's `last_woke_up_at` and `last_wake_cycle_date`.
  * Inserts `WOKE_UP` in `notification_logs` for backwards compatibility.
* **State Transition:**
  * `computeMemberState` immediately moves member to `AWAKE`, deactivates Sleep Shield, and clears `needsWakeUpLog`.

The pinned check-in bar supplies `expectedInBedAt` for wake-now and manual wake. The timestamp identifies the check-in that opened the flow. It can be null for a legacy open check-in with no timestamp. The active check-in RPC locks the member and commits the sleep log, member wake marker, and notification receipt in one transaction. A changed or completed check-in returns HTTP 409. Manual calendar edits still use their explicit `cycleDate`.

Apply `20261124_guard_active_wake.sql` after the punishment task API migration before deploying the Phase 4 app.

### 6.2 `GET /api/members/sleep-history`
Retrieves monthly sleep & wake logs and summary statistics for self or any community member.

* **Query Parameters:**
  * `memberId` (string, required): Target member ID.
  * `month` (string, optional): Target month formatted as `YYYY-MM` (defaults to current month in target member's timezone).
* **Response Payload:**
  ```json
  {
    "member": {
      "id": "uuid",
      "name": "Username",
      "avatar": "https://...",
      "timezone": "America/New_York",
      "bedtime": "23:30",
      "wake_time": "07:30",
      "current_streak": 7
    },
    "month": "2026-11",
    "logs": [
      {
        "cycle_date": "2026-11-10",
        "in_bed_local_time": "23:30",
        "woke_up_local_time": "07:15",
        "target_bedtime": "23:30",
        "target_wake_time": "07:30",
        "duration_minutes": 465,
        "wake_source": "manual",
        "status": "on_time"
      }
    ],
    "summary": {
      "totalLoggedNights": 22,
      "avgDurationMinutes": 458,
      "avgBedtime": "23:25",
      "avgWakeTime": "07:10",
      "onTimePercentage": 91
    }
  }
  ```
* **Summary Math:**
  * `avgBedtime`: Circular mean across midnight relative to noon offset.
  * `avgWakeTime`: Linear mean in minutes.
  * `onTimePercentage`: Percentage of logged nights with `status === 'on_time'`.
  * Demo member auto-population: If querying a demo profile with empty records, generates 30 days of realistic history on-the-fly.

### Database access and roster audit

Apply [the Phase 4 grants and roster audit migration](supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql) after community admission. The server database role handles application reads and writes. The application tables keep RLS. The migration revokes direct browser-role grants across application tables, views, sequences and routine overloads in `public`, while preserving extension objects and explicit server grants. Run the migration as the role that creates application objects so future grants inherit the new defaults. PostgreSQL applies the default function execute change for that role across schemas.

New roster and activation audit entries store the verified Discord actor ID and action-specific evidence in `moderation_actions`. Schedule overrides record the previous and resulting schedules. Account status changes record the target role and active state as the same transaction revokes sessions. Routine profile edits record their update timestamps. Audit snapshots are available in the database operator session. Existing rows retain their recorded evidence.

Apply [the correction audit migration](supabase/migrations/20261213_privilege_staff_correction_audit.sql) next. Current staff clients submit a reason of 1–500 characters for sleep corrections, pass adjustments and reversals, deletion, and verified demo purges. The verified actor, target, and affected state are recorded with the write. Dated strike corrections can trigger a generic personal push after the response. Delivery uses the target’s personal notification preference and current Sleep Shield evidence. The existing unique notification log suppresses exact retries by correction ID.

### Community admission and roster privacy

Apply `20261211_privilege_privacy_and_admission.sql` after the Phase 2 session migration. `DISCORD_COMMUNITY_GUILD_ID` is a server-side setting. OAuth uses Discord's `guilds.members.read` scope to verify the signed-in account against the configured guild. The short-lived onboarding proof stays in an HttpOnly cookie. The migration revokes direct member inserts from the application database role. The admission RPC creates profiles under its database owner and checks current admission under the same Discord identity lock used for Owner decisions. Session issuance uses that lock too. Older linked profiles keep admission, and newly enrolled and relinked accounts recheck on Discord sign-in. Provider failures deny enrollment through the guild path.

Admission exceptions and blocks use the Discord ID as their key. An auditable Owner command can approve or revoke an exception, block an ID, or lift a block. A block deactivates the linked profile and revokes its sessions. Lifting a block leaves account status to the separate activation command. Promotion verifies the reviewed Discord ID and access version inside the write transaction.

Personalized reads send `Cache-Control: private, no-store`. The service worker keeps the offline shell. The app deletes older browser roster snapshots and clears the current view on logout, access loss, or an account switch. Nag assists require an active linked session. They use the target's sleep-cycle date, keep historical counters and deduplicate by verified sender, recipient and cycle.

## Phase 4 community actions

For upgrades, apply migrations in order through [Snooze removal](supabase/migrations/20261231_remove_push_snooze.sql) followed by [transactional sleep saves](supabase/migrations/20270101_save_own_bedtime.sql), [sleep reconciliation](supabase/migrations/20270102_reconcile_sleep.sql) and [scheduled ticket cleanup](supabase/migrations/20270103_prune_push_actions.sql) before deploying the member API. Disable the old `SNOOZE_PUSH_ACTIONS` flag before upgrading any older senders. The cleanup removes pending snoozes and restores the peer-only constraint on community reminders. Fresh installs use `supabase/schema.sql`.

An existing sleep row takes precedence over a conflicting check-in receipt. A duplicate check-in or live wake reconciles the receipt under the member lock. Calendar corrections validate the sleep row and member versions and preserve newer sessions. A failed roster evidence lookup returns 503 so the client can keep the last verified view and offer Retry.

Apply [push action settings](supabase/migrations/20270104_push_action_settings.sql) before deploying the new readers. Both switches default off. For an existing environment, verify the live deployment values first. In the same database session as the migration, run `SET app.personal_push_actions = 'true'` for an enabled personal flag and `SET app.community_push_actions = 'true'` for an enabled community flag. Use `'false'` for disabled flags. The migration only seeds a missing row. Verify `SELECT personal, community, revision FROM public.push_action_settings` before deploying. The migration immediately enforces the saved settings on taps, including for older senders.

Under **Mod Panel → Advanced → Push notification actions**, the Owner can change each switch for everyone. Each action requires both its saved switch and its deployment variable to be true. Leave both variables true for normal panel control. If verification fails, reminders and journal links continue and interactive actions are unavailable. A previously delivered button may remain visible. Disabled taps require review and cannot write records. Before rolling back to environment-only senders, align both deployment values with the safe saved state and leave the database protections in place.

New senders include interactive buttons in `actionsV2`. Older workers only see `actions`, which contains the journal shortcut when valid. During rollout, test older and updated workers with and without journals before enabling each flag. A full dispatcher run prunes expired tickets even when both features are disabled.

With **Personal sleep actions** enabled and `PERSONAL_PUSH_ACTIONS=true`, eligible personal bedtime and wind-down alerts offer **I'm in Bed**. Eligible wake nags offer **I'm Awake**. A valid journal adds **Open My Journal**. Otherwise the secondary slot stays empty.

Verify personal actions first, then enable **Community actions** with `COMMUNITY_PUSH_ACTIONS=true`. Only **Nagged!** submits an assist. **Nag in Discord** opens the validated journal. A peer reference expires 30 minutes after the sleeper's scheduled bedtime.
