# Privilege and accountability hardening plan

**Status** Phases 0–3 are merged into dev. The Phase 4 implementation is in [PR #148](https://github.com/KrishJdev/Z-Catchers/pull/148). Production signoff follows the separate dev-to-main release. The December 8 audit used production main at **9795e26** ([PR #143][release]). Verify the app release and database migration state before production changes.

[Production privilege audit](HANDOFF.md#december-8--production-privilege-audit) · [Feature branch workflow](PUNISHMENTS_IMPLEMENTATION_PLAN.md#feature-branch-workflow) · [Production release checklist](PUNISHMENTS_RELEASE_CHECKLIST.md)

## Target permissions

Keep exactly three app roles and one protected, active Discord-linked Owner. In the matrix, named roles are the eligible targets. Staff authority comes from the current database role and verified Discord link.

| Action | Member | Moderator | Owner |
| --- | --- | --- | --- |
| Manage own profile and sleep activity, and request a schedule change | Own. Schedule requests enter the 48-hour queue. | Same self-service. | Same self-service. Explicit staff overrides are listed below. |
| View own punishments and submit or withdraw an eligible Metastrike request | Own. | Own. | Own. |
| Approve or decline pending Metastrike requests | — | Members, other Moderators, and the Owner. | Any active profile, including self. |
| View actionable punishments and assign, edit, set due dates, or complete them | — | Members, other Moderators, and the Owner. | Any active profile, including self. |
| Add or remove a dated strike through the audited correction path | — | Members, other Moderators, and the Owner. | Any active profile, including self. |
| Use staff actions to approve or cancel a pending schedule, edit an active schedule or routine profile details, or correct check-in and wake records | — | Members. | Any active profile, including self. |
| Activate or deactivate an account | — | **Member accounts only**, including inactive Members when reactivating. | Member and Moderator accounts. |
| Appoint or revoke Moderators, permanently delete profiles, or impose or lift an admission block | — | — | Eligible Member and Moderator accounts. |
| Run webhook tools, verified demo purge, or legacy destructive or bulk corrections | — | — | Existing Owner-only scope and safeguards. |
| Recover or relink the protected Owner identity | — | — | Existing verified operator recovery procedure. |

The Owner may take the **listed staff actions on their own profile**. Use explicit audited staff commands for self-approvals, overrides, and corrections. Ordinary self-service schedule submissions still use the 48-hour queue. Owner role, activation, deletion, and Discord link protection remain in force. A Moderator cannot perform staff actions on their own profile. Peer and Owner accountability access gives Moderators no authority over staff accounts, schedules, or sleep records.

Account activation and admission blocks are separate. A Moderator can reverse an ordinary deactivation for a Member. An Owner-imposed admission block keeps that profile ineligible until the Owner lifts it. Changes to active status do not change roles, and reactivation requires a fresh session. Inactive staff lose authority immediately. Preserve historical tasks, requests, and decisions. Maintain existing authorized close and recovery paths for inactive targets and require active profiles for newly granted accountability actions.

## Five implementation phases

| Phase | Feature branch | Release outcome |
| --- | --- | --- |
| 0. Isolate environments | codex/privilege-0-environment-isolation | Local development and CI reject production settings. New Vercel Preview builds are offline by default. Completed in [PR #144](https://github.com/KrishJdev/Z-Catchers/pull/144). |
| 1. Schedules and accountability | codex/privilege-1-schedules-and-accountability | Schedule writes are race-safe. Owner self-actions and Moderator peer accountability work across the UI, API, and database. |
| 2. Sessions and account activation | codex/privilege-2-sessions-and-activation | Sessions are revocable and Moderators can activate or deactivate Member accounts only. |
| 3. Privacy and community admission | codex/privilege-3-privacy-and-admission | Detailed activity is private to the intended audience, and onboarding honors verified admission and blocks. |
| 4. Database hardening and production signoff | codex/privilege-4-hardening-and-release | Database grants, audit, notification compatibility, and integrated production behavior are verified. |

**For each phase** use an isolated branch from the latest origin/dev after its prerequisite merges. Open one ready-for-review PR per phase. Phase 1 may ship its schedule fix ahead of accountability enablement if needed. App releases follow dev → main. Keep the dependency order while allowing separately verified releases.

- Work in the current repository and use its existing environments and CI. Run **npx tsc --noEmit**, **npm run test:unit**, and **npm run build** on Node.js 22. Extend existing regression suites for changed behavior. Verify affected flows with the available local and automated checks.
- Mirror migrations in [supabase/schema.sql](supabase/schema.sql) and check RPC signatures and grants. Use additive migrations and keep the current app compatible with the database during rollout.
- Match the deployment and database before production migrations and record a restorable point. Capture aggregate baselines for roles, pending schedules, tasks and task history, requests, pass quotas, dispatcher health, and ledger audit where relevant. Recover with a compatible app release or forward migration when possible. Preserve committed data and audit entries through recovery. Record actual migrations, release SHA, checks, and next actions in [HANDOFF.md](HANDOFF.md).

### Phase 0 — Isolate environments

- Keep the existing Supabase, Discord and delivery settings scoped to Production. Use offline local and Preview builds and the existing disposable CI database. The repository checks and hosted dispatcher smoke passed in PR #144.
- Track rotation and retirement for older deployments separately as operations work. Credential changes can affect signed sessions and must be coordinated if scheduled.

### Phase 1 — Schedules and accountability

- Make the [public roster][roster] and [staff roster][mod] write-free while preserving display of an already-due schedule. Check all sleep-cycle consumers for consistent effective-schedule behavior during dispatcher lag. Persist due changes through the [dispatcher][dispatcher] or when a member queues their next schedule. Both paths lock the active profile, check the reviewed version, and apply it transactionally. Keep dry-run read-only and preserve strike schedule revisions. Require the reviewed pending version for approval and cancellation, including combined cancel-and-check-in flows. Keep the ordinary self-service cooldown for all roles.
- Authorize Owner self-actions explicitly in the relevant API and RPC paths. For schedule and sleep changes, route an intentional Owner staff action through the same reviewed version, cycle, and audit requirements used for staff changes to other profiles. Keep the ordinary own-profile authorization path separate, so selecting an Owner's profile or submitting a regular schedule form does not apply an automatic override.
- Apply the accountability matrix to queue list, count, detail, and write paths. Update [Metastrike authorization][meta-roles], [punishment reads][moderation-sql], and [punishment writes][punishment-write]. Preserve Moderator review of Owner requests and add peer review and Owner self-review. Include the Owner's own items in the authorized queues, mark self-actions clearly, and audit their verified actor and target. Resolve record ownership server-side and recheck active identity, current role, target, and item status in the write transaction. Lock actor and target rows in a consistent order, acquiring the shared row once for Owner self-actions.
- Keep existing task thresholds, statuses, due dates, completed history, and date-based strike correction evidence. Apply the same role rules to dated corrections from the roster and punishment actions. Preserve Metastrike quotas, one final approval, the checking state, retry behavior, and original attribution. Review [the task hold and settlement logic][meta-approval] for Owner-specific exclusions. An Owner or Moderator decision on the same request must settle it at most once.
- **Exit and recovery.** Test Moderator A ↔ B, Moderator → Owner, Owner → self, and Member denial for review, task lifecycle, and dated corrections. Test the Owner's explicit self-approval, immediate schedule edit, and sleep correction. Verify Moderator self-actions and peer/Owner schedule or sleep edits are denied. Cover stale pending edits, cancellation, duplicate dispatch, DST and local month rollover, relinking and demotion races, competing approvals, holds, and completed history. Verify the existing Owner task is actionable with its original ID. Pause expanded staff actions if needed during recovery while preserving existing decisions and the safe schedule writer.

### Phase 2 — Sessions and account activation

- Use revocable server-side sessions with stored token digests, protected HttpOnly cookies, expiration, and current linked identity checks. Protect session records from browser database roles. Stop returning or persisting long-lived browser bearer tokens. Separate signing secrets from the database credential and retire legacy token verification with a tested transition. Keep device-scoped push rotation and cron credentials independent.
- Revoke the current session on logout. Invalidate prior sessions when an account is deactivated, reactivated, relinked, or changes staff role. Promotion and reactivation require a new sign-in. Start with configurable defaults of 12 hours idle, seven days absolute for staff, and a sign-in within 15 minutes for sensitive actions including activation, role changes, deletion, bulk corrections, and webhooks. Preserve OAuth state checks, same-origin protection and Owner operator recovery.
- Give Moderators a dedicated activation/deactivation command for current Member targets. Resolve and lock the target before checking its current role and expected active state. Check the actor's live role in that transaction. Invalidate sessions and write the audit with the status change. Apply the same member-only permission to API, RPC, and Mod Panel. Keep the role assignment, deletion, block administration, and bulk account routes Owner-only. Server-side admission blocks take priority over activation.
- **Exit and recovery.** Prove a Moderator can deactivate an active Member and reactivate an inactive eligible Member while every Moderator and Owner target is denied. Cover a target promoted during the request, a stale confirmation, revoke races, retry with no duplicate audit, inactive callers, and an Owner-blocked Member. Verify the displaced session cannot restore access after reactivation. Test expired or copied tokens, relinks, long-open staff tabs, and an installed PWA through sign-in and push repair. Recover sessions through fresh sign-in and keep revoked credentials invalid.

**Phase 2 cutover.** Apply the Phase 1 migrations, then apply [the Phase 2 migration](supabase/migrations/20261210_privilege_sessions_and_activation.sql) before deploying the new app. After deployment, every browser signs in again with Discord. The app clears its old browser token and accepts only the new session cookie. Sign-in and push repair use the existing Discord and push settings. Recover with a session-aware release or a forward fix so legacy credentials cannot regain access.

### Phase 3 — Privacy and community admission

- Use a signed-out landing and onboarding view without an identifiable sleep roster. Require an active linked session for detailed history and require an active target for shared views. Use explicit fields by audience for roster, sleep, strike and staff responses. Keep private reasons, pending plans, and task instructions within their authorized views. Keep personalized requests uncached, expire old offline roster formats, and clear private state on account switches, logout, and access loss. Preserve the offline app shell and the verified journal handoff.
- Verify enrollment against the community Discord guild or an Owner-approved admission for a verified Discord ID. Reconcile existing linked profiles before enforcement. Preserve history and identity links, define how returning users are rechecked, and fail closed for new admission during provider outages. Track access blocks independently of the member row so deleting a blocked profile cannot reopen enrollment. Keep account activation and any block removal distinct. Show verified Discord identity in promotion confirmation and bind the decision to the reviewed target, not its editable handle.
- Attribute community nag-assist writes to a verified active Member and deduplicate by sender, target, and sleep cycle. Preserve authorized historical counts, existing reminders, rate limits, and Sleep Shield behavior.
- **Exit and recovery.** Test signed-out, inactive, blocked, active, and staff reads across the old and new PWA. Test eligible and ineligible enrollment, outage, duplicates, deleted blocked profiles, similar display names, and an Owner-approved exception. Confirm a Moderator cannot lift a block by reactivating a Member. During recovery keep detailed data restricted and preserve recorded blocks.

**Phase 3 cutover.** Apply [the Phase 3 migration](supabase/migrations/20261211_privilege_privacy_and_admission.sql) after Phases 1 and 2. Set server-side `DISCORD_COMMUNITY_GUILD_ID` to the community server ID before deploying. Review the linked profile inventory and any existing blocks before applying the migration. The migration closes direct profile inserts by the application role, so an older app can still serve existing accounts during the database-first deployment. Enrollment resumes through the checked RPC when Phase 3 serves traffic. Confirm direct application-role inserts are denied before serving the new app. If an earlier rollout left legacy enrollment open after the inventory review, reconcile profiles created during that window against verified Discord membership or Owner exceptions and deactivate unverified accounts to revoke their sessions. Profiles linked before the verified cutover keep their admission. New and relinked profiles recheck guild membership on Discord sign-in unless the Owner approved an exception. Existing sessions expire under the Phase 2 policy. An Owner block deactivates a linked profile and revokes its sessions immediately. Lifting it restores admission eligibility, and a separate activation is required for an inactive profile. Recover with a release that preserves the roster restrictions, cookie-only claims, and durable blocks.

### Phase 4 — Database hardening and production signoff

- Review table, view, default, and RPC grants. Remove unnecessary anon and authenticated access alongside RLS. Preserve required server and worker access and verify every current overload. Enrich staff audits with verified actor, target, action, before/after or result where applicable, and a reason for sensitive corrections. Retain audit history, including Owner self-actions and Moderator status changes. Deliver appropriate private notifications without coupling their delivery to committed state.
- Recheck the inventory before removing credentialless legacy push rotation. The audit found zero active legacy bindings. Preserve signed-in repair, device-scoped background rotation, and exact retries. Validate subscribe, unsubscribe, installed-PWA restart, notification taps, and journal links with isolated delivery before production.
- **Production exit.** Use the [Phase 1 release checks](PUNISHMENTS_RELEASE_CHECKLIST.md#verify-privilege-hardening-phase-1) to match the app release and database migrations, verify sign-in and scheduler health, and check the Owner's existing task.
- **Recovery and handoff.** Pause the affected rollout step on an unexpected privilege or ledger change. Restore only a known safe app path or minimal database grant, and preserve role, task, request, session revocation, and block history. Record production evidence and next actions in [HANDOFF.md](HANDOFF.md). Update [PROJECT_SPEC.md](PROJECT_SPEC.md), [BACKEND_TZ_PWA_SPEC.md](BACKEND_TZ_PWA_SPEC.md), [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md), and the rollout checklists as behavior ships.

**Phase 4 cutover.** Apply [database grants and roster audit](supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql), [staff correction audit](supabase/migrations/20261213_privilege_staff_correction_audit.sql), and [push rotation cutover](supabase/migrations/20261214_privilege_push_rotation_cutover.sql) in that order after Phase 3. App tables, views, sequences, and RPC overloads in `public` use the server database role. The migration retains explicit server grants and tightens the defaults for objects created by the migration role. The audit includes verified actors and the affected state for roster, activation, and sleep changes. Sensitive corrections record a reason. Dated strike corrections can send a private notice after the write commits. The push migration repeats the active legacy binding count under a write lock before retiring credentialless rotation. The [Phase 4 checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#verify-privilege-hardening-phase-4) covers the legacy push inventory and production verification.

### Test suites to extend

| Area | Existing scripts |
| --- | --- |
| Schedules, dispatch and role races | test-schedule-cooldown.mjs, test-cron-dispatcher.mjs, test-dispatcher-ci.mjs, test-moderation-live-roles.mjs |
| Owner recovery and staff UI | test-moderation-owner-and-roles.mjs, test-moderation-drawer.mjs |
| Punishments, strikes, and Metastrikes | test-punishment-task-apis.mjs, test-punishment-deadline-rollover.mjs, test-punishment-strike-ledger.mjs, test-reviewed-metastrikes.mjs |
| Privacy, sessions, and enrollment | test-sleep-history-and-wakeup.mjs, test-private-strike-history.mjs, test-strikes-api-and-routes.mjs, test-login-and-auth.mjs, test-logout-flow.mjs, test-signup-and-profiles.mjs, test-oauth-redirect-host-validation.mjs |
| Assists, push, and handoff | test-discord-webhook-and-assists.mjs, test-push-subscription-rotation.mjs, test-push-unsubscribe-security.mjs, test-discord-journal-handoff.mjs |

[release]: https://github.com/KrishJdev/Z-Catchers/pull/143
[roster]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/src/app/api/members/route.ts
[mod]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/src/app/api/mod/route.ts
[dispatcher]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/src/lib/cronDispatcher.ts
[moderation-sql]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/supabase/migrations/20261127_moderation_live_roles.sql
[meta-roles]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/supabase/migrations/20261205_owner_metastrike_review.sql
[meta-approval]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/supabase/migrations/20261207_single_metastrike_approval.sql
[punishment-write]: https://github.com/KrishJdev/Z-Catchers/blob/9795e26/supabase/migrations/20261204_punishment_deadlines.sql
