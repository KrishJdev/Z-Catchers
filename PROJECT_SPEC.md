# Project Specification: Community Bedtime Accountability App ("Z Catchers")

> **AGENT DIRECTIVE FOR ANTIGRAVITY:**
> You are tasked with building **Z Catchers**, a dual-experience application (a lightweight mobile Progressive Web App on phones and an expansive, full-featured web dashboard on desktop browsers) for a cross-timezone Discord community that reminds members to go to sleep and alerts awake community members to "nag" them inside their dedicated Discord journal threads.
>
> **CRITICAL RULES BEFORE WRITING ANY CODE:**
>
> 1. **Strict Scope Adherence:** Build **Phase 1 (MVP)** first. Structure the database so Phase 2 and Phase 3 can be added cleanly later without destructive migrations, but do not build Phase 2/3 UI until Phase 1 is verified.
>
> 2. **Zero Timezone Hallucinations:** Never store bedtimes as static UTC timestamps or raw hour offsets (which break during Daylight Saving Time). Always store a member's bedtime as a local 24-hour time string (`HH:mm`, e.g., `"23:30"`) paired with an IANA Timezone identifier (e.g., `"America/New_York"`, `"Asia/Kolkata"`).
>
> 3. **Sleep Shield Guarantee:** Never dispatch a "nag someone else" push notification to a checked-in sleeper. A member still overdue without a check-in can receive notifications and nags after bedtime.
>
> 4. **Aesthetic & Brand Mandate:** This app is viewed late at night. Do **not** use bright white (`#FFFFFF`), harsh neon blues, or jarring light-mode defaults. Strictly enforce the **Warm Dark / Low-Blue-Light** palette and integrate the cozy, minimalist **Sleepy Fox mascot** defined in Section 3.
>
> 5. **Responsive Dual Layout:** Never constrain desktop viewports to a narrow mobile container (no global `max-w-md` or `max-w-[480px]`). Build a true responsive experience that feels native on mobile (< 768px) and expansive on desktop (≥ 768px / 1024px+) with `max-w-7xl mx-auto px-6 lg:px-8`.

## 1. Product Vision & Core Loop

Members of an international Discord community want to keep each other accountable for going to bed on time. Because everyone lives in different timezones, nobody knows what "11:30 PM" means for someone else without doing mental math.

### The Core Loop:

1. **Onboarding:** A member joins **Z Catchers**, sets their local bedtime, links their personal Discord Journal thread URL, and enables Web Push Notifications.

2. **Passive Visibility:** At any time, any member can open the app and see everyone's bedtime automatically converted into the **viewer's own local timezone**, grouped by who is about to sleep, who is currently past bedtime, who is asleep, and who is wide awake.

3. **The Trigger (Notifications):**

   * **T-Minus 30 Mins (Wind-Down):** The sleeper receives a gentle personal push notification to start winding down.

   * **T-Minus 0 Mins (Bedtime Hit / Nag Trigger):** An unchecked-in sleeper receives a personal bedtime alert. Eligible awake community members receive a push notification: *"It's \[Name\]'s bedtime! Go nag them in their journal."*

4. **The Action (Discord Redirect):** Tapping the notification or the member's card opens their specific Discord Journal thread directly in the Discord app so friends can tell them goodnight or nag them off their screens.

5. **Anti-Cheat Governance (48-Hour Cooldown):** Any self-service schedule edit enters a **48-hour pending state** before becoming active. The role-only moderation rollout gives authorized staff explicit actions to approve a pending change early or edit an active schedule immediately. Staff use the same cooldown for their own schedules.

6. **Monthly Strikes & Metastrikes Accountability System:**
   * **Strikes and punishments:** The dispatcher issues one strike for a missed check-in starting ten minutes after bedtime. Each third verified strike in a local calendar month earns a separate task.
   * **Metastrikes (Max 3 per month):** Moderator-reviewed passes for unexpected or important events (e.g., family meetings, birthdays, monthly battles).
   * **Monthly rollover:** Strike progress and used Metastrikes reset on the first day of the member’s local month. Unfinished tasks carry forward.
   * **Nightly evidence:** An in-app check-in, completed sleep log or Metastrike protects that cycle. See section 5.6 for the automatic strike and reviewed request rules.

## 2. Recommended Tech Stack (For Antigravity Execution)

Unless otherwise specified by the workspace, use this streamlined stack to minimize boilerplate and ensure reliable cron scheduling and Web Push delivery:

* **Framework:** Next.js (App Router, TypeScript) or React + Vite + Node/Express backend. *(Prefer Next.js Full-Stack for unified API routes + UI).*

* **Styling:** Tailwind CSS configured with custom warm-dark theme tokens + Lucide React icons.

* **Timezone & Date Math:** `luxon` or `date-fns-tz` (Mandatory—do not write manual timezone offset math using native `Date.getTimezoneOffset()`).

* **Database & Auth:** Supabase (PostgreSQL + RLS + Edge/Cron Functions) or SQLite/Prisma (if self-hosting on a single VPS).

* **Push Notifications:** Native Web Push API (`web-push` npm package using VAPID keys) + Service Worker (`public/sw.js`).

* **Cron Engine:** A 1-minute or 5-minute interval job (via node-cron, Supabase `pg_cron`, or Vercel Cron) that evaluates upcoming bedtimes and dispatches Web Push payloads.

## 3. UI/UX, Fox Mascot & "Warm Dark" Design System

The interface must feel like a calm, cozy bedside lamp—never clinical, cluttered, or stimulating. It delivers a dual-form experience: a thumb-friendly mobile PWA on smartphones and a spacious, high-visibility dashboard on desktop and tablet viewports.

### 3.1 Color Palette (Low-Blue-Light & Warm Fox Accents)

| Token Name | Hex Code | Usage | 
| ----- | ----- | ----- | 
| `bg-primary` / `night-bg` | `#120F0D` | Main background (Deep espresso/warm obsidian) | 
| `bg-surface` / `night-surface` | `#1C1714` | Member cards, headers & modals | 
| `bg-elevated` / `night-elevated` | `#26201B` | Hover states, inputs, secondary badges | 
| `border-subtle` / `night-border` | `#332B24` | Hairline card borders | 
| `text-primary` / `cream-primary` | `#F5EBE1` | Main readable text (Soft warm cream, never pure white) | 
| `text-secondary` / `cream-secondary` | `#B0A295` | Subtitles, converted timezones, secondary labels | 
| `text-muted` / `cream-muted` | `#73675C` | Sleeping member cards, disabled states | 
| `accent-amber` / `status-amber` | `#E59843` | Primary brand accent, "Winding Down" badge | 
| `accent-coral` / `status-coral` | `#D96B52` | "Bedtime Hit / Nag Now!" urgent status | 
| `accent-sage` / `status-sage` | `#6B9E78` | "Awake / Daytime" peaceful status & push active dot | 
| `accent-indigo` / `status-slumber` | `#5B6B94` | "Currently Sleeping (Zzz)" muted badge | 
| `fox-rust` | `#E07A5F` | Terracotta / warm rust orange fur for the Sleepy Fox mascot | 
| `fox-amber` | `#F4A261` | Golden amber highlight for mascot ears, tail tip & lantern glow | 

### 3.2 Dual Responsive Layout Architecture

Do **not** lock desktop viewports to a narrow mobile container. The application automatically scales:

* **Mobile View (< 768px):**
  * Single-column vertical stream optimized for one-handed operation.
  * Sticky 56px top header with the Fox logo, detected viewer timezone, and push alert bell.
  * Sticky bottom navigation bar (`h-16`, `bg-night-surface/95 backdrop-blur-md`) with `Roster` and `My Sleep` tabs and a `Mod` tab for effective moderators.
  * Modals render as slide-up bottom sheets (`rounded-t-3xl`).

* **Desktop & Tablet Website View (≥ 768px / 1024px+):**
  * Main container expands to `max-w-7xl mx-auto px-6 lg:px-8 py-6`.
  * **Top Header / Command Bar:** Full-width desktop navigation bar displaying:
    * Brand: Custom SVG Sleepy Fox logo + "Z Catchers" wordmark.
    * Live Status / Clock: Live local digital clock (`tabular-nums`), viewer timezone pill, and read-only Sleep Shield status.
    * Quick Actions: My Sleep, Mod Panel for moderators, a device notification settings bell, and the Profile avatar.
  * **Status Buckets & Multi-Column Member Grid:**
    * Sections expand across the container width.
    * Member cards render inside a responsive CSS Grid: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4`.
  * **Desktop Modals:** Centered dialog modals (`max-w-lg`) with backdrop blur (`backdrop-blur-md bg-night-bg/80`).
  * Sticky bottom navigation bar is hidden (`hidden md:hidden`).

### 3.3 The "Z Catchers" Sleepy Fox Mascot

A cozy, minimalist fox mascot serves as the companion and visual anchor of Z Catchers:

* **Brand Logo & Header:** Custom SVG Fox mascot icon (warm rust `#E07A5F` and golden amber `#F4A261` with cream `#F5EBE1` details) paired with the "Z Catchers" wordmark.
* **Contextual States:**
  1. **Winding Down / Awake:** Cozy fox yawning or holding a warm glowing lantern in the hero/status banner.
  2. **Nag Now (Bedtime Hit):** Alert fox ringing a tiny bell or peeking out to prompt the community to check on their friends' Discord journals.
  3. **Sleeping / Quiet Hours:** Curled-up sleeping fox with subtle floating "Zzz" accents displayed when the viewer's own Sleep Shield is active, or when a status bucket is empty (*"Every fox in this den is fast asleep"*).
* **PWA & Notification Assets:** PWA app icons and Web Push notification badge feature the minimalist Sleepy Fox mascot silhouette and sleeping profile.

### 3.4 Winter theme

The Owner can turn winter on or off for everyone under **Mod Panel → Advanced → Appearance**. The switch starts off and stays at its saved value until the Owner changes it. The website and installed app share the same setting, including sign-in and joining. Open views update within a minute of a successful change while online. Returning to the app or reconnecting triggers another check. Appearance must never delay sign-in, roster loading or check-in.

## 4. Database Schema & Data Models

### 4.1 `members` Table

```sql
CREATE TABLE members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  discord_username TEXT NOT NULL,           -- Display name (e.g., "Alex")
  discord_handle TEXT,                      -- Optional @handle or Discord User ID
  avatar_url TEXT,                          -- Optional avatar image or warm fallback initials
  journal_url TEXT NOT NULL,                -- Deep link: https://discord.com/channels/{guild}/{thread}
  
  -- Active Schedule
  bedtime_local VARCHAR(5) NOT NULL,        -- 24-hour format "HH:mm" (e.g., "23:00")
  wake_time_local VARCHAR(5) NOT NULL DEFAULT '07:00', -- Default +8h from bedtime
  timezone TEXT NOT NULL,                   -- IANA string (e.g., "America/Chicago")
  
  -- 48-Hour Cooldown Queue (Self-Healing State Machine)
  pending_bedtime_local VARCHAR(5),         -- Nullable: New requested "HH:mm"
  pending_wake_time_local VARCHAR(5),       -- Nullable: New requested wake time
  pending_timezone TEXT,                    -- Nullable: New requested IANA string
  pending_effective_at TIMESTAMPTZ,         -- UTC timestamp when pending becomes active (now + 48h)
  
  -- Role & Meta
  role TEXT NOT NULL DEFAULT 'member',      -- 'member' | 'moderator' | 'owner'
  passcode_hash TEXT,                       -- Legacy PIN column retained for older data
  is_active BOOLEAN NOT NULL DEFAULT true,

  -- Monthly Strikes & Metastrikes Accountability System
  strikes_used INT NOT NULL DEFAULT 0 CHECK (strikes_used >= 0),
  metastrikes_used INT NOT NULL DEFAULT 0 CHECK (metastrikes_used >= 0 AND metastrikes_used <= 3),
  strike_cycle_month TEXT NOT NULL DEFAULT '2026-11', -- 'YYYY-MM' for lazy monthly reset

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4.2 `push_subscriptions` Table

Supports multiple devices per member (e.g., phone + desktop).

```sql
CREATE TABLE push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh_key TEXT NOT NULL,
  auth_key TEXT NOT NULL,
  notify_personal BOOLEAN NOT NULL DEFAULT true,     -- Remind me of my own bedtime
  notify_community BOOLEAN NOT NULL DEFAULT true,    -- Ping me to nag others (when I'm awake)
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### 4.3 `notification_logs` Table (Idempotency Guard)

Prevents duplicate notifications if the cron job runs multiple times within the same minute window.

```sql
CREATE TABLE notification_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL,          -- 'WIND_DOWN_30M' | 'BEDTIME_HIT'
  local_date DATE NOT NULL,                 -- The sleeper's local date (YYYY-MM-DD)
  dispatched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(member_id, notification_type, local_date)
);
```

### 4.4 `nightly_strike_logs` Table (Automatic Strikes & Metastrike Passes)

Tracks automatic strikes and excused metastrike passes enforced in the target member's local IANA timezone.

```sql
CREATE TABLE nightly_strike_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  target_member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  sleep_cycle_date TEXT NOT NULL,           -- Target member's local cycle date "YYYY-MM-DD"
  record_type TEXT NOT NULL CHECK (record_type IN ('pending_vote', 'strike', 'metastrike')),
  voter_ids JSONB NOT NULL DEFAULT '[]'::jsonb, -- Array of member IDs / tokens to enforce unique voters
  reason TEXT,                              -- Optional short note for Metastrikes (e.g., "Monthly Battle", "Birthday", "Family Event")
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(target_member_id, sleep_cycle_date)
);
```

### 4.5 `sleep_logs` Table (Historical Sleep & Wake Duration Records)

Stores daily sleep check-ins (`in_bed_at`), wake logs (`woke_up_at`), scheduled targets, wake source, duration, and status per member and sleep cycle date (`YYYY-MM-DD` in member's local timezone).

```sql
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

CREATE INDEX IF NOT EXISTS idx_sleep_logs_member_cycle
  ON public.sleep_logs (member_id, cycle_date DESC);
```

## 5. Critical Business Logic & Algorithms (DO NOT IMPROVISE)

Antigravity must implement these five core helper functions cleanly in a shared utility module (`src/lib/sleepEngine.ts`).

### 5.1 Self-Healing 48-Hour Cooldown Resolution

Do not rely solely on a background job to promote pending schedules. Whenever a member record is fetched or evaluated:

1. Check if `pending_effective_at IS NOT NULL`.

2. If `current_utc_time >= pending_effective_at`:

   * Treat `pending_bedtime_local` (and `pending_timezone`) as the active schedule immediately in memory.

   * Asynchronously update the DB row to move `pending_*` values into the active columns and set `pending_* = NULL`.

3. If `current_utc_time < pending_effective_at`:

   * Continue using `bedtime_local` for all status calculations and notifications.

   * Display a subtle badge on their card: `"Schedule shifting to [Pending Time] in Xh Ym"`.

### 5.2 Cross-Timezone Conversion, Manual-Only State Transitions & Status Calculation

Given a member's `bedtime_local` (`"23:30"`), their `timezone` (`"America/New_York"`), and the current UTC instant (`now`):

1. Convert `now` into the member's local timezone using `luxon` (`DateTime.now().setZone(member.timezone)`).

2. Construct today's target bedtime in the member's timezone, plus yesterday's bedtime and tomorrow's bedtime (to handle midnight boundary wrap-arounds seamlessly), as well as their target wake-up time.

3. **Manual-Only Sleep State Transition Principles:**
   * **No Automatic "Asleep" Transition:** Members **never** automatically transition to "Asleep" (`SLEEPING`) based on elapsed time alone. A member enters the "Asleep" state *strictly* when they explicitly click the "I'm in Bed" button (`POST /api/members/in-bed`).
   * **No Automatic "Awake" Transition from Sleep:** Members who are in bed do **not** automatically transition to "Awake" when their scheduled wake-up time passes. They remain in `SLEEPING` (`statusText: "In Bed • Past Wake Time"`, `needsWakeUpLog: true`) until explicitly clicking "Wake Up" (`POST /api/members/wake-up`).
   * **Fallback Rule for Unchecked-In Members:** If a user completely forgets to click "I'm in Bed" and their normal scheduled wake-up time passes (`currentLocalTime >= scheduledWakeTime`), they transition directly out of overdue to "Awake" (`AWAKE`) automatically at wake-up time, without ever being marked as asleep. Their missed bedtime remains un-checked-in and penalized with an automated strike.

4. Calculate the time delta in minutes from the most relevant bedtime instance and determine the status bucket:

   * **Bucket 1: `OVERDUE` / `BEDTIME_NOW` ("Overdue / Past Bedtime" Section)**
     * Condition: `currentLocalTime >= scheduledBedtime && !is_in_bed && !isPastWakeTime`. Drops into this section the *exact moment* their scheduled bedtime passes (`diffMinutes >= 0`).
     * Members enter the "Overdue / Past Bedtime" section at bedtime and stay there until they check in ("I'm in Bed") or their scheduled wake-up time arrives. An eligible missed check-in becomes due for an automatic strike 10 minutes after bedtime.
     * UI Action: Renders as the top-priority, expanded-by-default section above passive buckets. Coral alert styling.
     * Use `BEDTIME_GRACE` from `0 <= diffMinutes < 10` and round the remaining minutes up. Use `OVERDUE_NAG_NOW` from `diffMinutes >= 10`.

   * **Bucket 2: `WINDING_DOWN`**
     * Condition: Current time is between `1` and `60` minutes *before* their bedtime (`diffMinutes < 0 && diffMinutes >= -60`).
     * UI Action: Rank second. Amber badge: `"Bedtime in Xm"`. Unchanged by manual transition rules.

   * **Bucket 3: `SLEEPING` (Sleep Shield Active)**
     * Condition: Member has explicitly logged "In Bed" (`is_in_bed: true` or active `sleep_logs.in_bed_at` without wake-up log).
     * UI Action: Dimmed slumber palette (`status-slumber`). Sleep Shield is active (suppresses community nag notifications). If `currentLocalTime > scheduledWakeTime`, prompts with `"In Bed • Past Wake Time"`.

   * **Bucket 4: `AWAKE`**
     * Condition: Member has logged wake-up, or normal daytime hours prior to wind-down, or unchecked-in member past scheduled wake-up time (via fallback rule).
     * UI Action: Sort ascending by `minutes_until_next_bedtime`.

5. **Viewer Local Time Conversion:**

   * Take the member's next `bedtime` `DateTime` object and call `.setZone(viewerTimezone).toFormat('h:mm a')`.

   * Display both: Primary text = **Viewer's Time** (e.g., `"9:00 AM your time"`), Secondary subtext = **Sleeper's Time** (`"11:30 PM their time"`).

### 5.3 The Notification Dispatcher & "Sleep Shield" Guardrail

Run a scheduled check every **1 minute** (or 5 minutes):

1. Loop through all active members. Resolve any expired 48-hour cooldowns first.

2. For each member $M$:

   * **Check 1: Is** $M$ **at T-Minus 30 Minutes (`WIND_DOWN_30M`)?**

     * Check `notification_logs` for `(M.id, 'WIND_DOWN_30M', M.local_date)`. If not sent:

     * Send Web Push to $M$'s personal subscriptions:

       * Title: `"🕯️ Z Catchers: Wind-Down Time"`

       * Body: `"30 minutes until your bedtime (${M.bedtime_local}). Start wrapping up!"`

       * URL: `M.journal_url`

     * Record in `notification_logs`.

   * **Check 2: Is** $M$ **at T-Minus 0 Minutes (`BEDTIME_HIT`)?** A run within 0–30 minutes after bedtime can recover a missed trigger. Runs after that window cannot send the alert. The unique constraint in `notification_logs` deduplicates completed stages.

     * Check `notification_logs` for `(M.id, 'BEDTIME_HIT', M.local_date)`. If not sent:

     * Send the personal bedtime alarm if the sleeper has not checked in or completed the cycle. Checked-in members are protected.

     * **Community notifications**

       * Query all other active members $C \neq M$ who have `notify_community = true`.

       * **CRITICAL FILTER:** Evaluate every recipient $C$'s current status using Algorithm 5.2. If $C$ has an open check-in, has already slept this cycle and is within the eight-hour quiet window, or is within 15 minutes before their own bedtime, **SKIP** $C$. Do not wake sleeping members!

       * Send Web Push to all remaining **awake** recipients:

         * Title: `"🔔 Z Catchers Alert: ${M.discord_username}"`

         * Body: `"It's ${M.discord_username}'s bedtime! Tap to jump into their Discord journal and tell them to sleep."`

         * URL: `M.journal_url`

     * Record in `notification_logs`.

Manual push nags require an active member session. A friend can send a bedtime nudge from 60 minutes before the recipient's scheduled bedtime through the existing overdue window. Pre-bedtime pushes show the rounded-up minutes remaining and the recipient's local bedtime. One five-minute cooldown per sender, recipient, and sleep cycle applies across wind-down, overdue, and wake-up nags. Sleep Shield and wake-up eligibility still apply. If the recipient has no push-enabled device, the delivery feedback links to their Discord journal when available.

### 5.4 Discord Journal URL Validation & Deep Linking

* **Validation Rule:** Must match regex `^https:\/\/(ptb\.|canary\.)?discord\.com\/channels\/\d+\/\d+(\/\d+)?$`

* **Redirect Behavior:**

  * On member cards, provide a dedicated button: `"Nag in Journal ↗"`.

  * In the Service Worker (`sw.js`), handle the `notificationclick` event by reading `event.notification.data.url` and calling `clients.openWindow(url)`. On iOS and Android, opening a `https://discord.com/channels/...` URL via `openWindow` or `<a href="..." target="_blank" rel="noopener noreferrer">` automatically triggers Universal Links / App Links and launches the native Discord mobile app directly into that thread.

### 5.5 Authentication & Governance

* The signed-out app shows Discord sign-in and onboarding without the community roster. First-time members use `/join` and Discord OAuth to verify community guild membership or an Owner-approved exception for their Discord ID before creating a profile. Previously linked profiles retain admission at cutover. Newly enrolled and relinked profiles recheck eligibility at each Discord sign-in. Returning members sign in to the profile already linked to their Discord ID. Member writes require a current cookie session linked to the active Discord profile. Signing out revokes that browser session. Role, activation, and link changes require fresh Discord sign-in.
* Members can update their display name or journal link immediately. A change to an existing sleep schedule or timezone queues for 48 hours and the member can cancel it before it takes effect.
* Staff access follows the active Discord-linked profile's database role. The sole Owner appoints Moderators from the roster. Moderators can manage members. Moderators may activate or deactivate Members. The Owner can also change Moderator account status and retains role changes, webhook tools, and destructive or bulk operations. An admission block prevents reactivation until the Owner lifts it. The Owner uses the normal self-service cooldown. See the [Owner recovery procedure](MODERATION_ROLLOUT_CHECKLIST.md#owner-recovery).
* Staff actions record the verified actor, target, action, and affected state in the private database audit. Sleep and sensitive accountability corrections, profile removal, and demo purges require a reason. Dated strike corrections can notify the affected member through personal device alerts, subject to Sleep Shield.
* The Owner manages admission exceptions and blocks by verified Discord ID. An admission block deactivates a linked account and survives account deletion. Lifting a block restores admission eligibility. Reactivating an existing profile uses the separate account-status action.
* A signed-in member links each device to their profile. The device's service worker uses its own required rotation credential to recover updates after the Discord session expires.

### 5.6 Monthly Strikes & Metastrikes Accountability Engine

1. **Core Accountability Rules:**
   * **Automated 10-Minute Bedtime Strike Engine:** Automatically issues 1 normal strike if a member has not logged "In Bed" within 10 minutes past their scheduled bedtime (`currentLocalTime >= scheduledBedtime + 10 minutes`). Evaluated per active member according to their active daily or weekly timetable in their local timezone.
   * **Scope Restriction:** Strikes apply strictly to missed bedtimes. Wake-up actions in `src/app/api/members/wake-up/route.ts` must never trigger strikes.
   * **Peer Strike Voting Removed:** Manual peer strike voting has been removed and disabled (`POST /api/members/strikes` returns 403 `PEER_VOTING_DISABLED`). Regular members cannot vote to strike others.
   * **Monthly thresholds:** Every third verified strike earns a separate punishment (3, 6, 9, and so on). The stored local sleep-cycle date determines its month, including a November 30 strike dispatched on December 1.
   * **Metastrikes (Max 3 per month):** Moderator-reviewed passes for unexpected or important events (e.g., family meetings, birthdays, monthly battles).
   * **Monthly rollover:** Progress toward the next punishment resets on the first day of the member’s local month. All open tasks carry over. The member has three Metastrikes per local month. An instant replacement uses the allowance for the selected sleep cycle’s month, even when the member applies it after midnight in a new month.

2. **10-minute grace period and strike deadline**
   * With an 11:00 PM bedtime, grace shows 10 minutes left at 11:00, five at 11:05, and one at 11:09:59.
   * At 11:10, grace ends and the status becomes `OVERDUE_NAG_NOW`. The dispatcher can issue one normal strike via `issueAutomaticBedtimeStrike()` for an eligible missed check-in. A timely check-in or an approved Metastrike protects the cycle.
   * The dispatcher may run shortly after the deadline. Card Details shows **Strike recorded** once a nightly strike exists.
   * **Idempotency:** Automatic strikes are strictly capped at 1 per member per sleep cycle date across repeated cron passes (`AUTO_BEDTIME_STRIKE` in `notification_logs` and `nightly_strike_logs`).

3. **Reviewed Metastrike requests**
   * My Sleep shows the request action above the calendar on phones and desktop. Opening your own profile leads to My Sleep, and your card’s existing request shortcut opens the form directly. Linked members choose the current sleep cycle or a date up to three cycles away. A past cycle requires a recorded nightly strike. Enter a reason of 1–500 characters and review the used, reserved and remaining slots for the selected cycle's month.
   * A pending request reserves one slot. The dispatcher evaluates the night normally until approval. The My Sleep calendar shows pending, approved, declined, withdrawn and closed requests by month. Members can withdraw a pending request. Decline, withdrawal and closure without use release the reservation.
   * Staff see eligible requests oldest first in **Mod Panel → Metastrikes**. They can approve or decline with a member-facing explanation. Approval protects a cycle before cutoff or replaces its recorded nightly strike. After cutoff, a single approval with an unknown outcome leaves the staff queue as **Approved · Checking this night**. Its slot stays reserved until dispatch excuses the strike or confirms the night was clear. A confirmed no-strike cycle closes and releases the reservation. Only a protected night or an excused strike consumes a pass.
   * The shared card shows **Protected by Metastrike** for an active pass. Request reasons and decision explanations are available in the linked member's private history and to authorized reviewers. The Owner can review any active profile's request, including their own. Moderators can review Member requests and requests from other Moderators and the Owner. Each Moderator's own request requires another reviewer.

4. **Punishment status and moderation**
   * At assignment, set a completion deadline that defaults to seven calendar days in the member’s timezone. Staff can edit it. The task stays open when overdue and retains its deadline across months.
   * An earned punishment counts as open immediately. The queue and member task list explain a Metastrike hold when a replacement window or pending request could undo the threshold. Assignment waits for the hold to clear. An affected assigned task retains its instructions while completion is on hold.
   * Show the earned threshold number beside the earned date in the queue and private task list. Each member starts at #1 each local month. Assignment, completion and pardon preserve the original number.
   * Staff can pardon any open task they can manage, including held tasks. Prefill the required reason with “Pardoned at staff discretion.” Staff can edit it or confirm as written. Close only that task, keep the strikes and Metastrike review independent, and show Pardoned in private history.
   * A moderator assigns a short title and optional instructions, can edit an assigned task, and completes each task individually. Completion lowers the open count by one and moves the task to history.
   * A dated correction or Metastrike replacement cancels any disqualified open threshold. Earning it again reuses its record. Completed and pardoned tasks stay in history.
   * In the Mod Panel roster, the Owner can review and correct strikes on every profile, including their own. Moderators can review and correct strikes on any other profile, including another Moderator or the Owner. A Moderator's own strikes require another Moderator or the Owner. The review is available for profiles with zero tasks. Corrections require a cycle date and reason. Removal also requires the exact source.
   * Members read their own progress, tasks, and completed and pardoned history. The roster includes only the signed-in member’s own open count and includes no task instructions. Effective moderators can read the queue and manage tasks. See the [accountability API contract](BACKEND_TZ_PWA_SPEC.md#23-monthly-strikes--metastrikes-accountability-system-engine).

### 5.7 "I Woke Up" Mechanic & State Transition Engine

1. **User Interaction Modes:**
   * **Instant Wake-Up Button (`☀️ I Woke Up`):** One-tap button rendered prominently in the Page Hero Banner and Member Card when a member is currently in bed / sleeping or requires a wake-up log. Instantly captures the current UTC timestamp, sets `woke_up_local_time`, records `wake_source: 'button'`, calculates total sleep duration, and shows a celebratory toast (e.g., *"Good morning! Logged 7h 45m of sleep."*).
   * **Manual Time Entry (`Enter Time Manually`):** For members who forgot to tap the button upon waking. Validates strict 24-hour `HH:mm` format, checks against the current time (preventing future entries), ensures wake-up is chronologically after bedtime check-in, and computes cross-midnight duration (e.g., 23:30 bedtime to 07:15 wake-up = 465 minutes).
   * **Past Cycle Logging:** Members can edit or log wake-up times for any sleep cycle within the past 7 days directly from their profile card or calendar inspector.

2. **Sleep Engine State Machine Integration:**
   * Once a member logs a wake-up for their active sleep cycle (`last_wake_cycle_date === activeCycleDate`), `computeMemberState` immediately resolves their bucket to `AWAKE` with `needsWakeUpLog: false` and `isSleepShieldActive: false`.
   * If a member checked in or is inside their sleep window without having logged wake-up yet, `computeMemberState` sets `needsWakeUpLog: true` to trigger the wake-up call to action.
   * **Authoritative Checked-In Persistence:** An open check-in remains in the `SLEEPING` state past scheduled `wake_time` until an explicit wake-up action is logged (or a 16-hour staleness safety cap before next wind-down is reached), allowing members who sleep past their scheduled wake time to record wake-up without premature auto-rollover. Unchecked-in members transition directly to `AWAKE` at scheduled wake time.

### 5.8 Interactive Sleep & Wake History Calendar

1. **Full-Featured Monthly Calendar View:**
   * Accessible for both the logged-in user and any community member via a prominent `"📅 History"` button on their member card, as well as from the Profile / My Schedule modal.
   * **7-Column Mon–Sun Grid:** Displays each day (1–31) with touch-friendly cells ($\ge 48$px).
   * **Status Color Indicators:**
     * **Emerald/Green:** Checked into bed on time & logged wake-up.
     * **Indigo/Blue:** Checked into bed on time (currently sleeping or wake time pending).
     * **Amber/Purple:** Excused pass or Metastrike used.
     * **Rose/Red:** Late or missed sleep check-in.
   * **Strike and Metastrike history:** Signed-in members can open dated strike and Metastrike details in My Sleep or on another active member's calendar. A strike stays on its stored sleep-cycle date even if issued after midnight. Shared sleep history shows each night's status. Exact check-in and wake times, duration, and monthly sleep summaries are available in My Sleep. Shared strike history shows dated entries, sources, and status, including replacements and removals. Request reasons and decisions remain private.
   * **Monthly summary in My Sleep**
     * Average Sleep Duration (e.g., `7h 32m`)
     * Average Bed & Wake Times (e.g., `23:18 → 07:05`, calculated circular across midnight)
     * On-Time Percentage (e.g., `92%`)
   * **Day inspector in My Sleep.** Shows target vs. actual bedtime and wake-up timestamps, wake source badge (`☀️ Instant Button` vs. `✏️ Manual Entry`), duration, and an inline manual time editor for self-adjustments.

## 6. Phased Feature Roadmap

### Phase 1: The Lean MVP (BUILD THIS NOW)

* \[x\] Warm Dark Mode responsive PWA shell (`manifest.json`, icons, standalone display mode) branded as **Z Catchers**.

* \[x\] Timezone-synced member roster grouped into the 4 live status buckets (`Nag Now`, `Winding Down`, `Awake`, `Sleeping`).

* \[x\] Dual-time display on every card (Viewer's local time + Sleeper's local time + live relative countdown).

* \[x\] Direct Discord Journal thread deep-link button on every card.

* \[x\] Self-service schedule editing with strict **48-hour cooldown queue** and visible pending badge.

* \[x\] Moderator dashboard to add/remove members, edit URLs, and force-approve cooldowns.

* \[x\] Web Push Notification subscription flow + iOS/Android "Add to Home Screen" onboarding helper banner.

* \[x\] Automated Cron engine for 30-min Wind-Down pings and 0-min Community Nag pings with **Sleep Shield** protection.

### Phase 2: Anti-Spam & Check-In Polish (DO NOT BUILD UNTIL PHASE 1 IS LIVE)

* [x] **Member PIN Login & Profile Authentication (ZC-13):** Built a simple, secure 4-digit PIN authentication system. Devices bind Web Push notifications and Sleep Shield quiet hours strictly to verified accounts, completely eliminating unauthenticated profile selection and notification misdirection.

* [x] **"I'm In Bed" Safe Button:** During the 30-minute wind-down window, the sleeper can tap `"I'm heading to bed now"` in the app, which marks them as `SLEEPING` early and suppresses the outgoing community nag notification for that night.

* [x] **"I Woke Up" Mechanic (Instant Button + Manual Wake Entry):** Allows members to log their wake-up instant or manually with automatic sleep duration calculation, transitioning live state from `SLEEPING` to `AWAKE`.

* [x] **Sleep & Wake History Calendar (Self & Member Profiles):** Interactive monthly calendar modal with 7-column Mon-Sun grid, status color coding, 3-pill monthly statistics summary, and day inspector.

* [x] **Selective Watchlists (Buddy System):** Allow users to star specific friends so they only get community nag pings for their chosen watchlist rather than the entire server.

* [ ] **Custom Quiet Hours:** Allow users to decouple their notification quiet hours from their strict 8-hour sleep window.

* [ ] **One-Tap "Test Push" Button:** Let users send a test push notification to their own device from the settings tab to verify their phone's OS permissions.

### Phase 3: Deep Discord Ecosystem & Gamification (FUTURE EXPANSION)

* [x] **Discord Bot / Webhook Integration:** Automatically post an embed inside the user's Discord journal thread when their bedtime hits (`"🚨 Bedtime Alert for @User! Someone make sure they log off."`).

* [x] **"Nagged!" Assist Counter:** A quick counter on the card showing how many members tapped through to check on the sleeper tonight (`"3 friends checked in tonight"`).

* [x] **Sleep Consistency Streaks:** Track consecutive days a member checks in on time without using schedule changes.

* [x] **Monthly Strikes & Metastrikes Accountability System:** A separate punishment at every third valid strike, three Metastrikes per local month, 10-minute grace period (`BEDTIME_GRACE`) with automatic strike eligibility at +10 minutes, reviewed requests with private reasons, and moderator controls.

* [x] **7-Day Variable Sleep Schedule Engine:** Full `mon` through `sun` custom routine support stored in `weekly_schedule JSONB`, with cross-midnight cycle resolution, fallback synchronization to flat columns, 48-hour cooldown enforcement, and 3-mode mobile-friendly schedule editor (Every Day, Weekdays/Weekends, Custom Per Day).

## 7. Step-by-Step Execution Plan for Antigravity

Follow these exact milestones in order. Verify each milestone compiles and passes logic checks before moving to the next.

### Milestone 1: Project Scaffolding & Sleep Math Engine

1. Initialize the project with TypeScript and Tailwind CSS. Configure the custom Warm Dark color palette in `tailwind.config.ts`.

2. Install `luxon` (and `@types/luxon`) for timezone math.

3. Build and unit-test `src/lib/sleepEngine.ts`:

   * Implement `resolveEffectiveSchedule(member)` (48h cooldown promotion logic).

   * Implement `computeMemberSleepState(member, viewerTimezone, nowUtc)` returning the bucket (`BEDTIME_NOW`, `WINDING_DOWN`, `SLEEPING`, `AWAKE`), minutes until/since bedtime, formatted viewer time, formatted sleeper time, and whether `isSleepShieldActive` is true.

   * Implement `validateDiscordJournalUrl(url)`.

### Milestone 2: Database Layer & API Routes

1. Set up the database schema (`members`, `push_subscriptions`, `notification_logs`) and seed it with 5 realistic mock community members across diverse timezones (`America/Los_Angeles`, `America/New_York`, `Europe/London`, `Asia/Kolkata`, `Australia/Sydney`) so the timezone buckets can be visually tested immediately.

2. Create REST/Server Action endpoints:

   * `GET /api/members` — Fetches all active members, auto-promotes any expired 48h pending schedules in the DB, and returns the list.

   * `POST /api/members/update-schedule` queues schedule changes from the active profile's linked Discord session in `pending_*` for 48 hours. Authorized staff make immediate changes and approve reviewed pending requests through explicit actions in `/api/mod`.

   * `POST /api/mod` — Staff roster management and pending schedule approvals. The server verifies the actor’s current role and target eligibility for each action. New profiles are created through Discord onboarding.

### Milestone 3: Warm Dark UI, Responsive Desktop Dashboard & Sleepy Fox Mascot

1. Build the responsive layout shell with the **Z Catchers** Sleepy Fox mascot branding:
   * **Mobile (< 768px):** Single-column vertical layout with sticky bottom navigation.
   * **Desktop (≥ 768px):** Full-width command bar header with live clock, viewer timezone pill, Sleep Shield toggle, and quick-action buttons, expanding the main layout to `max-w-7xl mx-auto px-6 lg:px-8`.

2. Integrate the **Sleepy Fox mascot** into the header logo, contextual status banner (lantern / yawning when winding down, alert bell when nag now is active), and empty bucket states (*"Every fox in this den is fast asleep"*).

3. Build the `MemberCard` component showing:
   * Name, avatar, status badge, and countdown pill (`"in 42m"` or `"15m past bedtime"`).
   * Bedtime in viewer's local time (large, warm cream text) and sleeper's local time (muted subtext).
   * Pending cooldown banner if `pending_effective_at > now` (e.g., `"⏳ Changing to 11:30 PM in 31h"`).
   * Prominent `"Nag in Discord Journal ↗"` button that deep-links to `member.journal_url`.

4. Assemble the 4 status bucket sections on the main page inside a responsive CSS Grid (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4`) with a 30-second client-side interval timer so countdowns and buckets update live without refreshing. Support centered dialog modals on desktop and slide-up sheets on mobile.

### Milestone 4: Self-Service Profile & Moderator Drawer

1. Build the **"My Schedule"** modal/tab (centered dialog on desktop, bottom sheet on mobile) where a signed-in member updates their Discord Journal thread URL, or requests a bedtime change (with a clear warning that bedtime edits take **48 hours** to take effect).

2. Provide **Mod Panel** for roster management and explicit staff schedule actions. Members create their own profiles through Discord onboarding.

### Milestone 5: PWA Configuration, Fox Mascot Assets & Web Push Notifications

1. Create `public/manifest.json` (`name: "Z Catchers"`, `short_name: "Z Catchers"`, `display: "standalone"`, `background_color: "#120F0D"`, `theme_color: "#120F0D"`) and register `public/sw.js`. Update app icons (`icon.svg`, `icon-512x512.png`) and push notification badges to feature the Sleepy Fox mascot.

2. Implement `public/sw.js` with `push` event listener (displaying title, body, icon, badge) and `notificationclick` listener (focusing or opening the Discord `journal_url`).

3. Create an onboarding banner that detects:

   * If on mobile iOS and *not* in standalone mode: Show a clean 2-step tooltip explaining `"Tap Share -> Add to Home Screen to enable Z Catchers bedtime alerts"`.

   * If push permission is `"default"`: Show an `"Enable Bedtime & Nag Alerts"` button that subscribes via VAPID public key and saves to `/api/push/subscribe`.

4. Build `/api/cron/dispatch-notifications` implementing Algorithm 5.3 (30m wind-down + 0m community nag filtered strictly through the Sleep Shield) and a `"Send Test Notification"` button in the UI so push delivery can be verified immediately.

### Milestone 6: Simple Member PIN Login & Profile Session Binding (ZC-13)

1. Built `src/lib/auth.ts` session management using HMAC-SHA256 signed session tokens (30-day persistence) with zero external auth dependencies.
2. Built auth REST endpoints: `POST /api/auth/login` (verifies/claims 4-digit PIN and issues HttpOnly cookie + Bearer token), `GET /api/auth/me` (restores session), and `POST /api/auth/logout`.
3. Built responsive `src/components/LoginModal.tsx` with Sleepy Fox mascot, supporting first-time profile claim and returning member PIN unlock.
4. Secured `POST /api/push/subscribe` to enforce session ownership, preventing users from subscribing their devices to another member's profile.
5. Integrated logged-in account status into desktop `Header.tsx`, mobile navigation bar, and updated `PushModal.tsx` to link push alerts directly to the authenticated user.
6. Verified with unit and live database tests in `scripts/test-login-and-auth.mjs`.

## 8. Edge Cases & QA Checklist for Antigravity

Before marking Phase 1 complete, verify the following edge cases:

* \[ \] **Midnight Wrap-Around:** If a member in London has a `00:30` bedtime and it is currently `23:50` in London, does the app accurately calculate `"Bedtime in 40m"` (`WINDING_DOWN`) rather than thinking bedtime was 23 hours ago?

* \[ \] **Daylight Saving Time (DST) Resilience:** If a viewer in `Asia/Kolkata` (no DST) looks at a member in `America/New_York` (observes DST), is the time conversion handled via IANA zones rather than a hardcoded `-5` offset?

* \[ \] **Sleep Shield Enforcement:** If User A (in IST) is currently `SLEEPING` at 3:00 AM IST, and User B's bedtime hits in EST, verify that User A receives **zero** push notifications.

* \[ \] **48-Hour Cooldown Bypass Prevention:** If a regular user submits a bedtime change API request twice in a row, does `pending_effective_at` reset to a full `48 hours` from the latest edit?

* \[ \] **Discord Link Sanitization:** Does the form reject non-Discord URLs so no one can inject arbitrary redirect links into push notifications?
