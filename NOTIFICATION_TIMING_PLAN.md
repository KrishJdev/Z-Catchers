# Z Catchers notification timing plan

For an 11:00 PM bedtime, a friend can send a manual nag starting at **10:00 PM**. The automatic wind-down reminder still runs at **10:30 PM**. At **11:00 PM** the grace countdown starts. At **11:10 PM** grace ends and an eligible missed check-in is due for an automatic strike.

Both phases shipped in [PR #140](https://github.com/KrishJdev/Z-Catchers/pull/140), following [PR #138](https://github.com/KrishJdev/Z-Catchers/pull/138) and [PR #139](https://github.com/KrishJdev/Z-Catchers/pull/139). The requirements and acceptance checks below record the original implementation plan from `dev` at `294f1a2`.

## Phase 1 — Match grace to the 10-minute strike deadline

- [x] Use one 10-minute threshold in `src/lib/sleepEngine.ts` and `src/lib/cronDispatcher.ts` for the grace countdown and strike eligibility, including catch-up evaluation. The dispatcher already uses +10 minutes. Update the five-minute status in the sleep engine and the fallback labels and tooltip in `src/components/MemberCard.tsx`.
- [x] Show grace from bedtime up to, but excluding, +10:00. Round the minutes remaining up. At +10:00, end grace. Show “Strike recorded” only after the nightly record exists. The dispatcher may run shortly after the deadline.
- [x] Update the timing examples in `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, and `DESIGN_SYSTEM.md`. Cover the countdown and eligibility together in the sleep-state and dispatcher tests.

**Acceptance checks** — At bedtime the card shows 10 minutes left. At +5:00 it shows five. At +9:59 it shows one and no strike is due. At +10:00 an eligible unchecked-in member is due for one strike. Repeated dispatcher runs produce one record. A protected cycle, including a timely check-in or applicable Metastrike, stays protected.

## Phase 2 — Open manual nags one hour early and allow repeats after five minutes

- [x] Widen the manual bedtime nag window in both `MemberCard.tsx` and `src/app/api/members/nag-notif/route.ts`. Use the target member’s active sleep cycle and Luxon bedtime. The winding-down roster already starts at −60 minutes. Keep the existing overdue window, check-in and Sleep Shield protections, wake-up nag eligibility, and automatic alert schedule.
- [x] Replace the hard-coded “30 minutes until bedtime” in the push body. At send time, round the positive time remaining up to whole minutes. Example at 10:17 PM for an 11:00 PM bedtime — “Krish sent a nudge. Your bedtime is in 43 minutes.” Use “1 minute” in the last minute and bedtime or overdue wording from bedtime onward. Expire queued pre-bedtime pushes by bedtime.
- [x] Apply a five-minute cooldown per sender and recipient within the sleep cycle for manual pushes, including wake-up nags. Use one cooldown claim across reminder stages so crossing bedtime cannot grant an immediate second send. Different friends can still send independently. Keep journal assists counted separately.
- [x] Add a forward Supabase migration for `claim_manual_nag` and update `supabase/schema.sql`. The current function uses 15 minutes for both atomic eligibility and returned wait time. Preserve its restricted permissions and atomic claim. Account for recent legacy stage claims during rollout. Use the same claim identity for failed-send cleanup. Update API success, retry and error durations, plus both card timers. Version the browser timer keys so a saved 15-minute expiry cannot block an eligible nag. Use the server’s remaining seconds on a rejected retry.
- [x] Update the manual-nag specs and extend `scripts/test-nag-notifications.mjs`, `test-wake-up-nag.mjs`, `test-dispatch-recovery.mjs`, and `test-nightly-strike-transaction.mjs`. Rehearse the migration against existing claims in disposable Postgres and apply it before deploying the updated app.

**Acceptance checks** — Reject at 60 minutes and one second before bedtime. Accept at exactly 60 minutes. Verify the push text at 60, 43, and one minute remaining, at bedtime, and just after. Include a cross-midnight weekly schedule and a sender in another timezone. After a successful nag, reject a repeat at 4:59 and allow it at 5:00, including across bedtime. Two simultaneous requests from the same sender produce one dispatch. Verify blocked sleep states, eligible wake-up nags, and the existing failed-delivery retry behavior.

### Optional quality-of-life improvements

- Add the recipient’s local bedtime to the push, for example “Bedtime in 12 minutes (11:00 PM).” The clock time stays useful if they read it later.
- When a friend has no push-enabled device, show **Open Discord journal** beside the existing delivery feedback so the sender can still reach them.
