# Punishments production recovery plan

## Why the punishment queue is unavailable

The production cutover stopped before activation. On November 23, 2026 IST, the public site's deployed bundle matched the Supabase project checked below. GitHub `main` was at `3c0d55a`, and production Supabase contained the member and live-role moderator punishment RPCs, the November seed, and the checked visibility function.

| Production check | Observed result |
| --- | --- |
| `punishment_rollout.activated_at` | `NULL` |
| `punishment_rollout.screens_visible` | `false` |
| Task rows, task action rows, November pass archive rows | `0`, `0`, `0` |
| One-minute Supabase schedule | Active. Four recent dispatcher-shaped responses returned HTTP 200, `success: true`, and zero reported errors. |
| Full November preview via the service-role Data API | HTTP 500, SQLSTATE `57014`. The query was canceled. The operator SQL path still needs timing and verification. |

The moderator queue and member API share the visibility gate in [the task API migration](supabase/migrations/20261123_punishment_task_apis.sql). The active Owner can open the Mod Panel, but the queue RPC returns HTTP 503 while the gate is closed. The ledger migration routes strike writes through the legacy writer until activation. That writer can still record dated strikes and caps the legacy count at three. It creates no punishment tasks. A successful dispatcher request therefore does not establish that the punishment ledger is active.

## Members with three strikes and no task

A read-only SQL tally matched valid November cycle dates, `strike` records, and effective dated additions against the displayed counters. All 15 profiles in the snapshot were active. The tally found 27 dated nightly strikes and zero effective dated additions. The existing records support **seven missing tasks** before any evidence review changes the ledger. The tally determines eligibility counts. The canonical preview still needs to supply deadlines, exact expected status, and pass balances.

| Displayed November strikes | Dated strikes | Profiles | Expected tasks |
| ---: | ---: | ---: | ---: |
| 3 | 3 | 6 | 6 |
| 2 | 3 | 1 | 1 |
| 2 | 1 | 1 | 0 |
| 0–2 | Matches the displayed count | 7 | 0 |

The two mismatches need a dated review. The three-source member qualifies if those records stand. The one-source member needs two additional verified cycles to qualify. Inspect check-ins, sleep logs, Metastrike replacements, prior corrections, and any dated operator evidence for the specific cycles. The inactive legacy cap can suppress writes after strike three. Review only cases with dated evidence that a strike should have been recorded, especially for members who reached that cap. A counter, a candidate dry run, or an absence of a sleep row alone cannot establish an eligible strike.

## 1. Finish the production cutover

1. **Rehearse the current release.** Use the current `main` or `dev` role-only app with disposable Supabase and the [existing dispatcher fixture](scripts/fixtures/november-cutover-smoke.mjs). Include the observed counter disagreements and an initial hidden state. Confirm the release target, database project and required migrations, and record a restorable backup reference before changing production. Match the scheduler's Vault origin to the intended deployment and correlate scheduled requests with endpoint responses.
2. **Get an authoritative preview.** Run `november_punishment_preview()` as a database operator per the [cutover checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#apply-and-preview). Time the preview and the read-only `punishment_ledger_issues()` query. The REST cancellation alone does not establish that the SQL Editor will fail. If the operator checks do not complete within the release window, inspect their plans on production-shaped disposable data. Measure repeated `verified_monthly_strikes()` and legacy deadline calculations, then optimize only the measured bottleneck. Preserve ordering, pass balances, eligibility, and permission semantics. Rehearse the exact queries again before activation.
3. **Review and freeze the expected results.** In a restricted operator record, save dated source IDs, expected thresholds, replacement deadlines, and expected pass balances by profile. Compare both legacy aliases with the preview. Import approved dated changes with `record_verified_november_correction()`, using a stable evidence key for retries. A removal must cite its existing source. Rerun the preview and explain changes, including any live strike writes since the first snapshot. Seven is the starting expectation from this investigation.
4. **Activate once and seed while screens are hidden.** Follow the [activation and seed procedure](PUNISHMENTS_RELEASE_CHECKLIST.md#activate-seed-and-verify). Record the real activation timestamp. Run `seed_november_punishments()` in one transaction per preview member, including profiles with no expected task so their pass balances are archived. Resume an interrupted run using the same IDs. Do not move activation backward to replay misses. The active writer intentionally skips unrecorded cycles with a normal cutoff before activation. Approved dated corrections cover evidence-backed exceptions.
5. **Verify before opening.** Run `punishment_ledger_issues()` and require zero issues. Compare one task and one `earned` action per verified threshold, expected `pending` or `awaiting_assignment` state, and archived pass usage. Repeat the seed and verify task IDs and earned-action counts are stable. Confirm an eligible post-activation cycle is written under the new ledger. Open the screens with `show_verified_november_punishments()` so the check and visibility switch run under the rollout lock.
6. **Verify what the user sees.** Confirm the Owner can load all three queue sections. Use an eligible member task to check the replacement deadline, assignment, editing and completion if the live actions are approved. Confirm My Sleep and the member's private roster badge match the open tasks, completed history is visible only where authorized, and an ordinary member cannot access the moderation queue or another profile's tasks. Record production verification evidence and watch the first live cycles and the next local month boundary. Follow the [recovery checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#recovery) if verification fails after activation. Hide screens while retaining the active writer and history.

## 2. Close the implementation gaps

| Priority | Gap and implementation |
| --- | --- |
| During cutover | **Release completion has no live checkpoint.** Record activation, successful seed, zero audit issues, visible screens, and an authenticated queue check before marking punishments live. Update the existing checklist for the deployed Owner and Moderator roles. Older passcode and Discord allowlist test steps describe the previous release. |
| High | **The same error covers the rollout and database failures.** In `src/lib/punishments.ts` and the member and moderator routes, return a stable code for the closed gate and keep a distinct code for transient failures. In `ModeratorPunishmentQueue.tsx` and the member screen, show a clear unavailable state, a retryable service error, or a real empty list as appropriate. Preserve private no-store responses, session and role checks, and the existing privacy boundary. Log sanitized route, SQLSTATE and diagnostic context server-side. |
| High | **Queue repair requires an existing task or operator SQL.** The dated correction API requires a punishment ID, and the queue editor exposes only assign, edit and complete. Add staff-only, member-and-month strike review from the roster, including members with zero tasks. Show dated sources and review reason, require an existing source ID for removals, and send a stable request UUID for each action. Reuse `record_dated_strike_correction()` through a live-role, target-locked RPC in `src/app/api/mod`, using the same rollout/member lock order. Once shipped, route staff strike additions and removals to that flow so the generic counter controls cannot silently change which dated strike counts. Keep the existing pass-balance controls distinct. |
| High | **No ongoing missing-task signal.** Extend the operator audit workflow to check the current and previous local-cycle months after activation. Report missing or ineligible tasks and invalid earned-action counts through restricted operational output. Alert on newly detected issues or dispatcher write failures. Reconcile only the affected member/month with the existing locks after evidence review. Verify that the audit stays fast on production-shaped data before scheduling it. |
| Policy decision | **The Owner's own task has no in-app assignee.** The live-role queue excludes the Owner as a target, and staff cannot act on themselves. None of the seven currently expected tasks belongs to the Owner. Decide how to handle a future Owner threshold before one is earned. The least-privilege option is an explicit, auditable operator procedure for those tasks, with the Owner using the ordinary member view. Keep the existing role restrictions on staff endpoints. |

The current product creates a task record automatically at strikes 3, 6, 9 and onward. The record is open immediately, remains pending while replacement could undo the threshold, and becomes eligible for manual staff assignment afterward. Assignment supplies the title and instructions. Automated assignment is a separate product decision.

## 3. Tests and release acceptance

- Extend `scripts/test-november-cutover.mjs` and the hosted dispatcher smoke to cover the current role-only schema, hidden queue, one claimed count below and one above dated evidence, seed retry or interruption, pass archives, and opening the gate only after reconciliation. Extend `scripts/test-punishment-strike-ledger.mjs` for a pre-activation capped cycle followed by post-activation strikes at thresholds 3, 6 and 9, local month rollover, and carryover.
- Extend `scripts/test-punishment-task-apis.mjs`, `scripts/test-punishment-screens.mjs` and the live-role moderation tests for gate/error/empty states, dated corrections without a task ID, idempotent retries, target-role authorization, and the count and audit changes after removal, cancellation and re-earning. Exercise overlapping correction, seed and live strike writes in the hosted smoke. Verify assignment cannot bypass a Metastrike deadline and completed history survives a correction.
- Run `npx tsc --noEmit`, `npm run test:unit`, the production build, and the hosted Supabase smoke. Verify the UI at desktop width and on an installed phone PWA. Confirm strike placement uses the member's local sleep-cycle date, rollover resets progress without clearing open tasks, and the normal Sleep Shield and check-in protections still hold.
- Production is accepted when the checked gate is open, the reviewed November tasks match the ledger with zero audit issues, regular queue reads succeed, and an authenticated member and authorized staff can see and act on the expected tasks with the appropriate privacy boundaries.
