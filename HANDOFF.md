# Project Handoff Document: Z Catchers (`HANDOFF.md`)

> **Last Updated:** 2026-12-24T22:36:55+05:30
> **Active working branch:** `krish` merging `main` at `f6635ce` into `ff275d1`. Local dev at `89c4de2`.
> **Verification:** Production matches tested #157 tree. `npx tsc --noEmit` and `npm run test:unit` (62 suites) passed on that tree. Both #158 build checks and Supabase smoke passed. CodeRabbit skipped main. Vercel deployed successfully.
> **Release branch:** `origin/main` at `f6635ce` from [PR #158](https://github.com/KrishJdev/Z-Catchers/pull/158).
> **Integration verification:** Node.js 22 passed `tsc --noEmit`, `npm run build`, and all 61 `npm run test:unit` suites on the final Phase 4 PR head `6ee59e6`. The Supabase dispatcher and push smoke test passed on the same head. The merge at `82a411c` has the same tree. [Build and unit checks](https://github.com/KrishJdev/Z-Catchers/actions/runs/48390018658/job/148610945754) · [Dispatcher and push smoke](https://github.com/KrishJdev/Z-Catchers/actions/runs/48390018651/job/148610947256)
> **Target Integration Branch:** `dev`  
> **Production Branch:** `main`  
> **Merged Integration Pull Requests:** [#14 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/14), [#16 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/16), [#17 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/17), [#18 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/18), [#19 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/19), [#21 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/21), [#23 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/23), [#25 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/25), [#27 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/27), [#44 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/44), [#49 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/49), [#51 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/51), [#53 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/53), [#54 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/54), [#55 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/55), [#56 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/56), [#57 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/57), [#58 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/58), [#60 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/60), [#72 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/72), [#73 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/73), [#74 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/74), [#75 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/75), [#77 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/77), [#78 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/78), [#80 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/80), [#82 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/82), [#84 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/84), [#85 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/85), [#86 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/86), [#87 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/87), [#89 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/89), [#90 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/90), [#91 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/91), [#92 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/92), [#93 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/93)  
> **Active integration:** Moderation Phases 0–4 merged into `dev`, ending with [PR #109](https://github.com/KrishJdev/Z-Catchers/pull/109). The `dev` → `main` release merged in [PR #110](https://github.com/KrishJdev/Z-Catchers/pull/110). Punishments Phase 6 [PR #103](https://github.com/KrishJdev/Z-Catchers/pull/103) merged at `33f2be5`.
> **Merged Production Release Pull Requests:** [#15 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/15), [#20 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/20), [#22 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/22), [#24 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/24), [#26 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/26), [#28 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/28), [#50 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/50), [#52 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/52), [#59 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/59), [#61 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/61), [#76 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/76), [#79 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/79), [#81 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/81), [#83 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/83)  
> **Punishments production release:** [PR #104](https://github.com/KrishJdev/Z-Catchers/pull/104) merged into `main` at `e72f3f6` on November 21, 2026.

---

## December 24 — Post-release branch sync

| Milestone | Status | Result |
| --- | --- | --- |
| Local branch sync | DONE | Fast-forwarded main and dev. Preserved both handoff histories and the krish documentation. Feature tip 20e6db9 is in both release branches. |

Only `HANDOFF.md` required conflict resolution. The other eleven files listed below came from #157. The migration is already live. Next verify the signed-in phone experience.

## December 24 — PR #157 review

| Task | Status | Result |
| --- | --- | --- |
| #153 Pardon | DONE | Staff can confirm the preset reason without typing or change it before submitting. |
| CodeRabbit audit finding | DONE | Store the actual previous status even when a Metastrike hold changes the queue label. |
| Integration | DONE | Hosted checks passed and #158 shipped. |

Updated `src/components/ModeratorPunishmentQueue.tsx`, `scripts/test-punishment-screens.mjs`, `scripts/test-reviewed-metastrikes.mjs`, `supabase/migrations/20261224170000_punishment_pardon.sql`, `supabase/schema.sql`, `PROJECT_SPEC.md` and `HANDOFF.md`. No live migration or deployment.

## December 24 — Pardon and monthly numbering

[PR #157](https://github.com/KrishJdev/Z-Catchers/pull/157) merged into dev and shipped via #158.

| Task | Status | Result |
| --- | --- | --- |
| #151 Monthly number | DONE | Queue and private history show the earned threshold number for that member and month. |
| #153 Pardon | DONE | Staff confirm with a written reason, including for held tasks. The audit retains the reason. Private history shows Pardoned. Strikes and requests remain independent. |
| Integration | DONE | Hosted checks passed and #158 shipped. |

Changed files including the new migration

- `BACKEND_TZ_PWA_SPEC.md`
- `PROJECT_SPEC.md`
- `scripts/test-dispatcher-ci.mjs`
- `scripts/test-punishment-screens.mjs`
- `scripts/test-punishment-task-apis.mjs`
- `scripts/test-reviewed-metastrikes.mjs`
- `src/app/api/mod/punishments/route.ts`
- `src/components/ModeratorPunishmentQueue.tsx`
- `src/components/PunishmentList.tsx`
- `supabase/migrations/20261224170000_punishment_pardon.sql`
- `supabase/schema.sql`
- `HANDOFF.md`

## December 24 — Local branch sync and cleanup

- Fast-forwarded local main and dev. Merged the main release into krish and retained local project documentation. Used the released PRIVILEGE_HARDENING_PLAN.md and reconciled HANDOFF.md. All non-Markdown files match main. Only HANDOFF.md was edited for the cleanup itself.
- Verified a private recovery bundle and file archive before removing 32 linked worktrees, old .worktrees snapshots, 23 local branches and three stashes. The bundle retains the four local handoff commits and all three stash commits. No GitHub branches changed.

| Milestone | Status | Next step |
| --- | --- | --- |
| Local cleanup and verification | DONE | Keep the local recovery archive private. The earlier branch audit below describes the pre-cleanup state. |
| Pardon and monthly numbering | DONE | #157 and #158 merged. #151 and #153 closed. Production serves the editable preset and monthly number. Only HANDOFF.md changed locally. |

## December 24 — Repository and backlog audit

- Checked all 26 local branches, 33 worktrees, three stashes and live GitHub heads. Five worktrees had local HANDOFF.md edits. The tour review also has untracked .tour-demo.cjs. Four local-only commits on codex/dev-to-main-release-handoff touch HANDOFF.md alone. No code pushed, merged or removed. Only HANDOFF.md edited for this audit.
- origin/dev and origin/main have identical trees. The older tour readiness note below is superseded by #156. Local krish matches origin/krish but lacks 124 commits from main.

| Milestone | Status | Next step |
| --- | --- | --- |
| Repository audit | DONE | Preserve stashes and worktree edits before any cleanup. Review draft #141 against src/lib/pushActions.ts. |
| Production release | DONE | Applied 20261224170000_punishment_pardon.sql once to Z-Catchers as 20261224165244 punishment_pardon before merging. Do not replay. 75 tasks, 52 open, 143 actions and grants unchanged. Zero ledger issues. Backup access unavailable. Home returned 200 and both private punishment endpoints returned 401 signed out. Next verify the signed-in Mod Panel and My Sleep on a phone without modifying live tasks. |
| Live verification | TODO | Check signed-in tour replay and Phase 4 device signoff per PUNISHMENTS_RELEASE_CHECKLIST.md. |
| Local verification | TODO | Recheck scripts/test-strikes-system.mjs on current dev before diagnosing the older krish fixtures. |

## Guided tour deployment readiness — IN PROGRESS

PR #150 checks pass on the older f9fa4ab. Local bb7de7b includes origin/dev. Review remains at step 2. Publish the ten-step change for review and verify full CI and preview on that revision before dev and main. No migration. Only HANDOFF.md changed in both worktrees for this status check. No test rerun.

## December 22 — Guided tour production release DONE

Merged #155 to dev 0e2ad83 and #156 to main caafab1. Identical trees to 449deb7. Release CI 51033139452 passed typecheck, build and 62 suites, dispatcher 51033139420 passed, main CI 51034485615 passed. CodeRabbit skipped. Vercel production READY, HTTP 200 and verified tour bundle. No SQL. Only local HANDOFF.md changed in both worktrees during release. Next verify signed-in replay from Account settings on production. No signed-in production test performed.

## Guided tour fixes DONE — ready to merge into dev

449deb7 on codex/guided-tour-content fixes target replacement, returning member offers and initial scroll capture. Modified src/app/page.tsx, src/components/GuidedTour.tsx, src/lib/guidedTourProgress.ts, scripts/test-guided-tour.mjs, scripts/test-unified-pwa-push-onboarding.mjs and local HANDOFF.md in both checkouts. Local tsc and focused suites passed. CI 51030665288 passed typecheck, production build and 62/62 suites. Smoke 51030665321 and Vercel preview passed. Three threads resolved, CodeRabbit rerun skipped for quota. Next merge #155 into dev then release dev to main after authorization.

## Guided tour checks DONE — release IN PROGRESS

Pushed bb7de7b to codex/guided-tour-content for #155 into dev, superseding #150. Local TypeScript and tour test passed. CI 51023392769 passed typecheck, build and 62/62 suites. Dispatcher 51023392735, Vercel and CodeRabbit passed. Only HANDOFF.md updated in both worktrees this task. No merge. Review the three minor #155 comments on member target changes, setup completion and scroll restoration before dev then main.

## Guided tour review — Step 1 DONE, step 2 IN PROGRESS

Restarted the local sample preview for check-in bar review. Only HANDOFF.md changed in both worktrees. No TypeScript or unit rerun for navigation.

## December 21 — Optional ten-step tour ready for local review

- Local commit bb7de7b on codex/guided-tour-content builds on #150 f9fa4ab. No push, merge, deployment or migration. Local worktree D:/Projects/Z Catchers - tour review 150. Run node .tour-demo.cjs there for http://127.0.0.1:3152/ with sample data only.
- Changed scripts/test-guided-tour.mjs, scripts/test-smart-status-bucket-folding.mjs, scripts/test-unified-pwa-push-onboarding.mjs, src/app/page.tsx, src/components/GuidedTour.tsx, src/components/Header.tsx, src/components/MemberCard.tsx, src/components/ResponsiveDialog.tsx, src/components/SleepCalendarModal.tsx, src/components/UnifiedOnboardingCard.tsx, src/lib/guidedTourProgress.ts, src/lib/guidedTourSteps.ts. Both worktrees updated HANDOFF.md locally. Updated untracked .tour-demo.cjs for port 3152. No deletions.
- Added two onboarding choices, contextual friend or example, dual star and filter highlights, read-only Details and My Sleep panels, revised copy and compact positioning. TypeScript (npx tsc --noEmit) and git diff --check passed. npm run test:unit passed 62/62 during implementation. Guided tour and bucket tests and TypeScript passed after the final compact layout fix.
- Browser checks covered desktop, 390×844 and 320×568 emulation, opt-out, all ten steps, Back, Skip, Escape, filter restoration, completion, reload and Account settings replay. Real devices and live Discord sign-in remain unchecked.

| Milestone | Status | Next |
| --- | --- | --- |
| Tour implementation | DONE | Step 1 approved. Review step 2 (Your nightly routine) in src/lib/guidedTourSteps.ts next. |
| Guided tour release | IN PROGRESS | After joint review, reconcile the local commit with #150, correct the obsolete migration notes and rerun CI before release through dev. |

## December 20 — Guided tour content review

- DONE review only. Compared f9fa4ab src/lib/guidedTourSteps.ts with PROJECT_SPEC.md and UI labels. Recommend prioritizing check-in, clarifying the ten-minute deadline, Sleep Shield, reminder types and reviewed passes. Tour remains IN PROGRESS pending feedback and visual QA.
- HANDOFF.md only. No implementation changes or local TypeScript or unit rerun. If accepted, revise the steps and scripts/test-guided-tour.mjs together, then verify both layouts.

## December 20 — Guided tour preview

- Approved the single fork deployment f9fa4ab. Vercel completed and the hosted sign-in page loaded. Live OAuth untested.
- Created untracked .tour-demo.cjs in the separate detached Z Catchers - tour review 150 worktree. Run node .tour-demo.cjs there for http://127.0.0.1:3150/ with simulated member and roster responses. No production writes. Only HANDOFF.md changed in krish.
- Focused tour test passed. TypeScript and full unit results remain from PR CI, no rerun. Desktop setup to all 8 steps, Done, reload and replay passed. Dark Reader injected SVG styles in Brave causing a hydration warning. Review colors without the extension, check small screens, Skip/Escape and member switching next.

## December 20 — Guided tour release review

- Reviewed #150 at f9fa4ab against dev 82a411c. No unresolved review threads. CI passed TypeScript, build, unit tests and dispatcher smoke. No local rerun for this review. Only HANDOFF.md modified locally.
- src/lib/guidedTourProgress.ts stores completion per member per browser, including existing users. The PR description is stale. No SQL or backfill required.
- Vercel initially required team authorization for the fork preview. Check all eight steps on phones and desktop, including Done, Skip, Escape, reload, account switching and replay. Use isolated fixtures for signed-in checks if offline Preview cannot exercise them. Release through dev then main.

## December 20 — Privilege hardening live

- Merged #154. Vercel production READY on e2381a9, identical tree to 82a411c. [Build, TypeScript and unit checks](https://github.com/KrishJdev/Z-Catchers/actions/runs/50651959543) and [dispatcher smoke rerun](https://github.com/KrishJdev/Z-Catchers/actions/runs/50651959532) passed. No local test rerun. The older authorization check linked to #149. HANDOFF.md only changed locally.
- User explicitly skipped backup and restore rehearsal. No verified database restore point. Use a session-aware forward fix for recovery. Applied the seven dev SQL files 20261208–14 in order as one Supabase migration 20261220170725 with a roster grant assertion and schema reload. Do not replay the individual files. Counts unchanged immediately across migration for members, sleep logs, strike history, requests, tasks, actions and devices. Owner tasks and history present, zero orphan actions, zero exposed browser app tables or RPCs, direct service roster insertion denied.
- Home and service worker 200, worker hash matched main. Anonymous roster and unauthenticated cron 401, session private and empty. Discord redirect includes guild membership scope and HttpOnly state cookie. Scheduled dispatcher at 17:09 UTC returned HTTP 200, success and zero errors.

| Milestone | Status | Next action |
| --- | --- | --- |
| Production release #154 | DONE | Existing browsers require fresh Discord sign-in. |
| Live user and device signoff | TODO | Follow PUNISHMENTS_RELEASE_CHECKLIST.md Phase 4 for signed-in roster, staff audit, session revocation, installed PWA restart and isolated push delivery. |

## December 20 — Privilege release preparation

- Opened [release PR #154](https://github.com/KrishJdev/Z-Catchers/pull/154) from dev 82a411c to main 9795e26. Only HANDOFF.md edited on krish 5c467ee. No merge, database writes or deployment. Prior TypeScript and 61 unit suites passed as recorded above. No local rerun. PR build, TypeScript and unit checks passed on run 50651959543. Smoke rerun 50651959532 passed setup after port collision and entered integration checks. Vercel verified dev 82a411c Preview READY and main 9795e26 production READY. The older Vercel authorization failure references #149.
- Read-only Supabase checks confirmed the object owner, December 7 index, settlement column and all 11 function bodies ignoring whitespace. All profiles linked to one journal guild, one active Owner, no admission block table yet.

| Milestone | Status | Next action |
| --- | --- | --- |
| Production release #154 | IN PROGRESS | Vercel connected. Set DISCORD_COMMUNITY_GUILD_ID for production only using the common journal guild. Verified all listed project variables production-only and the prior main deployment READY. Recheck PR checks. Complete backup and isolated restore. Recheck inventory and apply 20261208–14 in sequence per PUNISHMENTS_RELEASE_CHECKLIST.md before merge. Verify sign-in, roster, audit, dispatcher and installed devices. |

## December 20 — Unreleased feature review

- Reviewed main 9795e26 (Vercel success), dev 82a411c and live Supabase metadata. Only HANDOFF.md changed on krish 5c467ee. No deployment or database writes. No local npx tsc --noEmit or npm run test:unit rerun for this inventory. Prior dev checks above.
- Supabase returned an empty migration history. Key functions from 20261208–13 and the 20261214 push retry change were absent. Zero active legacy push bindings at review time.

| Milestone | Status | Next action |
| --- | --- | --- |
| Release inventory | DONE | Reconcile draft #141 with actions already on main. |
| Privilege rollout | TODO | Verify baseline through 20261207 and backup restore, then follow PUNISHMENTS_RELEASE_CHECKLIST.md including isolation, Discord configuration, migration order and device checks. |
| Guided tour #150 | IN PROGRESS | Review local bb7de7b, reconcile with #150, check member switching and update release notes. |
\n## December 13 — Production migration planning

- PostgreSQL tools DONE. Installed checksum-verified EDB 18.7 clients and runtime DLLs in the user Programs directory, updated user PATH and verified all five versions. Created D:\Backups\Z-Catchers\Backup-ZCatchers.ps1 outside Git and checked PowerShell syntax. HANDOFF.md only in repo. No app changes, tsc or unit reruns.
- Backup IN PROGRESS. Waiting for production Session pooler credentials. Run the local script to dump public and available migration history, check archive readability and test restore in isolation before cutover.

- Clarified dashboard CSV exports versus a restorable database backup. Backup and restore test still TODO. Only HANDOFF.md edited. No database changes or test reruns.

- Pushed and verified annotated GitHub tag rollback/pre-privilege-hardening-20261213 at main 9795e26da5b0f75c33886f2495a6caa8dcbf3a42. Provided manual database backup instructions. Only HANDOFF.md edited locally. No deployment or database changes.
- Git rollback point DONE. Database backup TODO. Test restore in isolation before migration and check app compatibility before rollback.

- Compared fetched main (9795e26) and dev (82a411c) against the release checklist and privilege plan. Only HANDOFF.md changed. No production access, SQL execution or deployment. Did not rerun npx tsc --noEmit or npm run test:unit for this documentation review.

| Milestone | Status | Next action |
| --- | --- | --- |
| Production migration review | DONE | Verify the live ledger through 20261207 and a restore point. |
| Production cutover | TODO | Set DISCORD_COMMUNITY_GUILD_ID. Apply pending 20261208–20261214 migrations in order from dev. Review linked profiles and blocks before 20261211, use the object owner for 20261212 and require zero active legacy push bindings before 20261214. Verify Discord sign-in, roster, audit, dispatcher and device delivery per PUNISHMENTS_RELEASE_CHECKLIST.md. |

## December 13 — PR #150 Follow-up Review Findings Implemented and Pushed

- Reset `isOnboardingResolved` in `clearPrivateView` and keyed `UnifiedOnboardingCard` by the current member identity. This clears the page latch on account switches and remounts the card so its one-time resolution-report ref is fresh for the next member.
- Extracted `GuidedTourTooltipCard` so its test can render an explicit non-center placement. The regression now confirms the caret exists and, in the actual React element tree, is not nested under the scroll region.
- Verified the existing resolution-latch regression for older comment [4900123829](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4900123829) and resolved that GitHub thread.
- Added identity-change and positioned-caret assertions in `scripts/test-guided-tour.mjs`. Focused guided-tour and onboarding checks, `npx tsc --noEmit`, `git diff --check`, and all 62 unit suites pass (474.56s).
- Modified files: `HANDOFF.md`, `scripts/test-guided-tour.mjs`, `src/app/page.tsx`, and `src/components/GuidedTour.tsx`. No files were created/deleted; no migration or schema changes were made.
- Committed the follow-up fixes as `c6e1baf` and pushed them to `origin/feat/guided-tour`. GitHub reports both new threads [4900407800](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4900407800) and [4900407803](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4900407803) resolved.

| Milestone | Status | Next action |
| --- | --- | --- |
| Older resolution-latch thread 4900123829 | DONE | Verified existing fix and resolved the thread. |
| Caret-rendering test finding 4900407800 | DONE | Real non-center caret renders and containment is covered. |
| Identity-scoped onboarding finding 4900407803 | DONE | Latch resets and card remounts on member identity changes. |
| Full verification | DONE | TypeScript, focused suites, and all 62 unit suites pass. |
| Resolve the two new GitHub threads | DONE | Both threads report resolved after commit `c6e1baf` was pushed. |

---

## December 13 — PR #150 Guided Tour Review Fixes

- Kept onboarding resolution latched in the dashboard and passed that state into `UnifiedOnboardingCard`, preventing automatic setup resolution from reversing and making the card reappear above a ready/deferred tour.
- Added temporary, non-persisting expansion for the selected member’s status bucket only during the member-card and card-details tour steps. The bucket’s existing `sessionStorage` preference remains untouched and resumes when the tour leaves those steps.
- Reset tour open state, step index, progress, and the per-member auto-start ref synchronously when `clearPrivateView` runs, so an identity switch cannot carry an open tour into the next private view.
- Fixed the tooltip’s Shift+Tab boundary from the dialog container and from outside focus; constrained tooltip height to the viewport, made long content scroll while keeping the caret outside the scroller, and clamped coordinates after every placement calculation.
- Added focused regression tests for all four placement edges, oversized centered tooltip coordinates, focus wrapping, target-bucket selection/temporary expansion, onboarding-resolution latching, and identity-clear wiring.
- No database/API/schema changes or migrations were added. No files were created or deleted. Modified files: `HANDOFF.md`, `scripts/test-guided-tour.mjs`, `src/app/page.tsx`, `src/components/GuidedTour.tsx`, `src/components/StatusBucket.tsx`, `src/components/UnifiedOnboardingCard.tsx`, and `src/lib/guidedTourSteps.ts`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Address five open PR #150 guided-tour findings | DONE | Fixes are pushed; follow-up findings are tracked in the newer December 13 entry. |
| Address account-switch residual on outdated PR #150 thread | DONE | Tour state is cleared synchronously with private identity. |
| TypeScript and focused feature verification | DONE | All checks listed in header passed. |
| Complete unit-suite verification | DONE | All 62 `npm run test:unit` suites passed in 463.64 seconds. |

---

## December 12 — Guided Tour + Unified Onboarding Card Implementation

**Goal:** Present the Unified Onboarding Card first, then launch the Guided Tour without overlapping UI or a production database migration.

- Added **Continue to guided tour** to `src/components/UnifiedOnboardingCard.tsx`; dismissing the card, continuing, a recent saved dismissal, or complete PWA + push setup resolves the onboarding stage. Users do not have to install the PWA or enable push to proceed.
- Gated first-run tour startup in `src/app/page.tsx` until onboarding resolves and member completion state is loaded. Done, Skip, and Escape persist completion in member-scoped `localStorage`. Account Settings replay remains available through `src/components/MyScheduleModal.tsx`.
- Added `src/lib/guidedTourProgress.ts` for safe browser-storage access and testable member-scoped completion/gating. Completion is browser/device-local; existing production users without a marker see the tour once per browser.
- Removed the unshipped `first_tour_status` field from `supabase/schema.sql`, `src/lib/db.ts`, and `src/lib/rosterPrivacy.ts`; deleted `supabase/migrations/20261211_guided_tour_flag.sql`, `src/app/api/members/tour/route.ts`, and `scripts/seed-first-tour-done.mjs`. No add-column or compensating drop migration was created or applied.
- Updated `scripts/test-guided-tour.mjs` and `scripts/test-unified-pwa-push-onboarding.mjs` for card-first gating, local completion, storage failures, Account Settings replay, and absence of the retired DB path.
- Files changed: `HANDOFF.md`, `scripts/test-guided-tour.mjs`, `scripts/test-unified-pwa-push-onboarding.mjs`, `src/app/page.tsx`, `src/components/UnifiedOnboardingCard.tsx`, `src/lib/db.ts`, `src/lib/rosterPrivacy.ts`, `supabase/schema.sql`.
- File created: `src/lib/guidedTourProgress.ts`.
- Files deleted: `scripts/seed-first-tour-done.mjs`, `src/app/api/members/tour/route.ts`, `supabase/migrations/20261211_guided_tour_flag.sql`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Card-first onboarding and guided-tour sequence | DONE | Verify first-run and Account Settings replay behavior on a deployed preview. |
| Remove unreleased `first_tour_status` schema path | DONE | No production migration is needed; the disposable database may be discarded/reset. |
| Automated regression coverage | DONE | Focused tour tests and all 62 `npm run test:unit` suites pass. |

---

## December 12 — PR #150 Review Triage and Remaining Fix Plan

- Resolved the outdated, no-longer-applicable CodeRabbit threads for the deleted backfill pagination path ([comment 4899820561](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820561)) and removed tour-status POST retry path ([comment 4899820573](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820573)) through GitHub’s review-thread resolution action. The migration/backfill signup-race thread ([comment 4899820558](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820558)) was already resolved.
- Five open findings remain: temporarily reveal the selected member bucket for tour card steps ([4899820577](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820577)); keep Shift+Tab within the tooltip ([4899820581](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820581)); make oversized tooltip content scrollable ([4899820604](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820604)); clamp tooltip coordinates on every placement branch ([4899820607](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820607)); and latch onboarding-card resolution so setup cannot reappear over a deferred tour ([4900123829](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4900123829)).
- One GitHub-outdated thread still has a valid residual: `clearPrivateView` does not close/reset the tour or reset its step when identity changes ([4899820564](https://github.com/KrishJdev/Z-Catchers/pull/150#discussion_r4899820564)). The member auto-start ref is reset, but an open tour state can survive the account switch.
- Implementation plan: (1) latch card resolution for the component/page session and report it once; (2) add a non-persisting temporary expansion override to `StatusBucket`, apply it only to the selected member’s bucket during tour steps 5–6, and restore the user’s saved state automatically when those steps end; (3) reset tour open/index/member-ref state inside `clearPrivateView`; (4) treat the tooltip container as a Shift+Tab wrap boundary; (5) constrain tooltip height and scroll the content while keeping its caret outside the scrollable area; (6) clamp top/left coordinates to `[margin, max]` for all placements; (7) add focused regression coverage and run TypeScript plus the complete unit suite. No migration or DB-backed tour state is planned.

| Milestone | Status | Next action |
| --- | --- | --- |
| Resolve no-longer-applicable PR #150 review threads | DONE | Backfill pagination and removed POST retry threads are resolved; verify thread state if needed. |
| Address five open guided-tour findings | DONE | Resolution latch, temporary bucket reveal, and tooltip keyboard/scroll/position fixes are implemented and covered. |
| Address account-switch residual on outdated thread | DONE | Tour open state, index, progress, and auto-start member ref reset in `clearPrivateView`. |
| Full verification | DONE | `npx tsc --noEmit`, all focused suites, and all 62 `npm run test:unit` suites passed. |

---

## December 11 - Guided Tour Production Wiring, `first_tour_status`, and Backfill Script

- Added `first_tour_status BOOLEAN NOT NULL DEFAULT FALSE` in `supabase/migrations/20261211_guided_tour_flag.sql`, mirrored it in `supabase/schema.sql`, and added `first_tour_status` to `Member` and `getExistingMemberColumns()` baseline in `src/lib/db.ts`.
- Added `POST /api/members/tour` (`src/app/api/members/tour/route.ts`) with same-origin + async revocable Discord session checks (`getRequestSession` + `ownsDiscordProfile`) to persist `first_tour_status = true` on Done/Skip/Escape.
- Exposed `first_tour_status` only to the authenticated viewer via `privateMemberFields` in `src/lib/rosterPrivacy.ts`, leaving `sharedRosterMember` free of private tour state.
- Created `scripts/seed-first-tour-done.mjs` (`seedFirstTourStatus`, supporting `--dry-run`) to idempotently backfill all existing members to `first_tour_status = true`.
- Added a **Guided tour** row to **Account settings** in `src/components/MyScheduleModal.tsx` so all users can launch/replay the tour anytime.
- Wired `<GuidedTour />` into `src/app/page.tsx` (`currentUser.first_tour_status === false` auto-start guard, persistent Done/Skip completion, `data-tour` targets with `tour-primary-card` fallback across all status buckets), extracted `RosterIntro` (`src/components/RosterIntro.tsx`), added `Tab` focus trapping in `src/components/GuidedTour.tsx`, removed the temporary `/tour-prototype` route, and added `scripts/test-guided-tour.mjs`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Guided tour tooltip UI & card-first production wiring | IN PROGRESS | Implementation is in place; finish the full unit run and verify onboarding/replay on a deployed preview. |
| Unreleased `first_tour_status` migration, API, and backfill path | DONE | Removed from this branch before production; no add-column or compensating drop migration was created. |

---

## December 9 — Privilege hardening Phase 4

- [PR #147](https://github.com/KrishJdev/Z-Catchers/pull/147) merged Phase 3 into `dev` at `baad8d7`. Phase 4 builds from that merge in [PR #148](https://github.com/KrishJdev/Z-Catchers/pull/148).
- The database grants migration restricts current and default browser privileges on application relations and RPC overloads. Explicit server grants, extension objects, and RLS remain in force. Roster and account activation audits capture the verified actor and affected state in the transaction.
- Staff sleep, pass and destructive corrections capture the supplied reason in the restricted audit. The Mod Panel collects reasons before submitting. Dated strike corrections can notify the affected member’s personal devices after the response. The notice contains generic copy, respects Sleep Shield, and uses the correction ID to deduplicate retries.
- The December 9 read-only production inventory found **zero** active legacy push bindings. The cutover migration repeats that inventory under a write lock and rejects a nonzero result. Device repair and exact retries use device credentials. The worker directs devices that need repair to sign in.
- **Created** `supabase/migrations/20261212_privilege_database_grants_and_roster_audit.sql`, `supabase/migrations/20261213_privilege_staff_correction_audit.sql`, `supabase/migrations/20261214_privilege_push_rotation_cutover.sql`, `src/lib/staffCorrectionNotice.ts`, `scripts/test-privilege-database-grants.mjs`, and `scripts/test-staff-correction-notice.mjs`.
- **Updated application** `public/sw.js`, `src/app/api/members/cancel-pending/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/app/api/members/wake-up/route.ts`, `src/app/api/mod/route.ts`, `src/app/api/push/subscribe/route.ts`, `src/components/ModDrawer.tsx`, `src/lib/moderation.ts`, and `src/lib/strikes.ts`.
- **Updated checks** `scripts/run-tests.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-push-subscription-rotation.mjs`, `scripts/test-push-worker-repair.mjs`, and `scripts/test-ui-normalization-and-button-wrapping.mjs`.
- **Updated release references** `supabase/schema.sql`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PRIVILEGE_HARDENING_PLAN.md`, `PROJECT_SPEC.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 4 grants, roster audit, and sensitive corrections | DONE | Review PR #148 into `dev`. |
| Private correction notice and legacy push retirement implementation | DONE | Review PR #148 and its isolated dispatcher and worker checks. |
| Production rollout and signoff | TODO | Follow the Phase 4 checklist for the ordered migrations, live grants, Owner task, Discord sign-in, scheduler and ledger, isolated push delivery, and installed PWA verification. |

## December 9 — Privilege hardening Phase 3

- Marked [PR #147](https://github.com/KrishJdev/Z-Catchers/pull/147) ready for review into `dev` at `d4d644d`. This status update changed `HANDOFF.md`.
- [PR #146](https://github.com/KrishJdev/Z-Catchers/pull/146) merged Phase 2 into `dev` at `e039882`. Phase 3 branched from that merge.
- The roster and individual sleep calendars require a current linked session. Shared views keep the active schedule, day status, and Discord journal handoff. Pending schedules, exact check-in and wake times, and punishment details stay within their authorized views. The app removes older persisted rosters and clears private state on account changes and access loss.
- Discord onboarding checks the configured community guild or an Owner exception for the Discord ID. Existing linked profiles retain admission at cutover. New and relinked profiles recheck at sign-in. Blocks deactivate linked profiles, revoke sessions, and survive profile deletion. Staff confirm promotion against the reviewed Discord ID and access version. Nag assists use the verified session and recipient's sleep cycle and keep historical counts.
- **Created** `src/components/CommunityAdmissionControls.tsx`, `src/lib/communityAdmission.ts`, and `supabase/migrations/20261211_privilege_privacy_and_admission.sql`.
- **Updated application** `public/sw.js`, `src/app/api/auth/claim-profile/route.ts`, `src/app/api/auth/discord/callback/route.ts`, `src/app/api/auth/discord/route.ts`, `src/app/api/members/nag-assist/route.ts`, `src/app/api/members/route.ts`, `src/app/api/members/sleep-history/route.ts`, `src/app/api/mod/route.ts`, `src/app/join/page.tsx`, `src/app/page.tsx`, `src/components/MemberCard.tsx`, `src/components/ModDrawer.tsx`, `src/components/RosterRoleAction.tsx`, `src/components/SleepCalendarModal.tsx`, `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/pushClient.ts`, `src/lib/rosterPrivacy.ts`, and `src/lib/sleepEngine.ts`.
- **Updated checks and fixtures** `scripts/fixtures/discord-oauth-smoke.mjs`, `scripts/test-discord-deep-links.mjs`, `scripts/test-discord-journal-handoff.mjs`, `scripts/test-dispatch-recovery.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-moderation-drawer.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-moderation-owner-and-roles.mjs`, `scripts/test-phase1-pwa-push.mjs`, `scripts/test-phase35-pwa-phone-robustness.mjs`, `scripts/test-private-strike-history.mjs`, and `scripts/test-sleep-history-and-wakeup.mjs`.
- **Updated rollout references** `.env.example`, `supabase/schema.sql`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PRIVILEGE_HARDENING_PLAN.md`, `PROJECT_SPEC.md`, and `HANDOFF.md`.

### CodeRabbit follow-up

- Addressed the 11 inline findings and the moderation fixture note on [PR #147](https://github.com/KrishJdev/Z-Catchers/pull/147). The migration closes direct application-role inserts while the older app is serving, and onboarding checks the reviewed Discord ID against the HttpOnly claim. The cutover notes cover any earlier legacy enrollment window.
- Roster and nag assists share durable check-in evidence. Shared check-ins expire after two minutes without exposing exact check-in time. Nag assists use the staff lock order and distinguish a missing profile from a database failure. Reconnect revalidates the account and refreshes roster and push status, and delayed assist responses respect a newer roster count.
- **Created** `src/lib/rosterSleep.ts`.
- **Updated** `.env.example`, `BACKEND_TZ_PWA_SPEC.md`, `HANDOFF.md`, `PRIVILEGE_HARDENING_PLAN.md`, `PROJECT_SPEC.md`, `src/app/api/auth/claim-profile/route.ts`, `src/app/api/members/nag-assist/route.ts`, `src/app/api/members/route.ts`, `src/app/join/page.tsx`, `src/app/page.tsx`, `src/components/MemberCard.tsx`, `src/lib/db.ts`, `src/lib/sleepEngine.ts`, `supabase/migrations/20261211_privilege_privacy_and_admission.sql`, and `supabase/schema.sql`.
- **Updated regressions and fixtures** `scripts/test-discord-journal-handoff.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-private-strike-history.mjs`, and `scripts/test-sleep-history-and-wakeup.mjs`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 3 privacy and community admission | DONE | PR #147 merged into `dev` at `baad8d7`. |
| Phase 3 CodeRabbit follow-up | DONE | Review the verified fixes on PR #147 and confirm the hosted rerun. |
| Phase 3 production release | TODO | Review the linked account and block inventory with the Owner. Apply the ordered migration chain through `20261211_privilege_privacy_and_admission.sql` and set `DISCORD_COMMUNITY_GUILD_ID` before a separately authorized release. Verify real Discord eligibility and the installed PWA. |

## December 9 — Privilege hardening Phase 1

- Updated the plan to use the current project and its existing CI and offline fixtures. A data-enabled hosted Preview and separate test Discord application are outside the rollout requirements. Phase 0 landed in `dev` at `bf74402` in [PR #144](https://github.com/KrishJdev/Z-Catchers/pull/144).
- Made both roster reads write-free, including rollover strike count reads. The app displays an already-due schedule while the dispatcher is catching up. The dispatcher checks the locked profile, schedule revision and reviewed fields before promotion. Member schedule requests still use the 48-hour queue. Staff approval and all pending cancellations check the reviewed version, including cancellation that also clears sleep evidence.
- Enabled explicit Owner actions in the staff controls for self-approval, immediate schedule edits and sleep corrections. Moderator peer and Owner accountability uses the same live role rules for queues and transactional writes. The Owner's own items are marked in staff queues. Existing task IDs, history, Metastrike holds, quota and settlement attribution are preserved.
- Added `supabase/migrations/20261208_privilege_schedule_safety.sql` and `supabase/migrations/20261209_privilege_staff_accountability.sql` and mirrored them in `supabase/schema.sql`. Updated `src/app/api/auth/me/route.ts`, `src/app/api/members/route.ts`, the member cancel-pending, in-bed, nag-assist, nag-notif, sleep-history, strikes, update-schedule and wake-up routes, and `src/app/api/mod/route.ts`. Updated `ModDrawer.tsx`, both staff accountability queues, `MyScheduleModal.tsx`, and the auth, dispatcher, moderation, pending schedule, sleep engine and strike libraries. Extended the existing dispatcher, moderation, punishment, Metastrike and state synchronization test scripts. Updated `AGENT_RULES.md`, `PRIVILEGE_HARDENING_PLAN.md`, and this handoff.

- Addressed all 13 CodeRabbit findings in [PR #145](https://github.com/KrishJdev/Z-Catchers/pull/145) at `6a721e3`. Staff sleep actions now use the version confirmed by the reviewer. Members can undo a check-in while an already-due schedule is still queued, and a new schedule request promotes the prior due schedule within the same transaction. The bedtime nag checks the original cycle when a timezone change moves an open check-in to a different date.
- Review changes touched the `cancel-pending`, `in-bed`, `nag-notif`, `update-schedule`, and `wake-up` member API routes, `src/components/ModDrawer.tsx`, `src/lib/sleepEngine.ts`, `supabase/migrations/20261208_privilege_schedule_safety.sql`, and `supabase/schema.sql`. Expanded `scripts/test-dispatch-recovery.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-punishment-task-apis.mjs`, and `scripts/test-reviewed-metastrikes.mjs`. Aligned `AGENT_RULES.md`, `PRIVILEGE_HARDENING_PLAN.md`, `PROJECT_SPEC.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and this handoff with the rollout and role rules.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 0 environment isolation | DONE | Repository safeguards are merged into `dev`. Legacy credential retirement is separate operations work. |
| Phase 1 schedules and accountability implementation | DONE | Merged into `dev` at `76ec022` after [PR #145 checks](https://github.com/KrishJdev/Z-Catchers/pull/145/checks). |
| Phase 1 release on the current project | TODO | Verify `20261207_single_metastrike_approval.sql` is installed and apply it first if missing. Apply the two Phase 1 migrations in order before deploying the updated app. |

## December 8 — Privilege hardening Phase 0

- Added startup isolation for development and Preview. Removed application credentials and implicit environment-file loading from automated tests. CI build uses offline fixtures, and the dispatcher smoke uses disposable Supabase, a synthetic OAuth provider and local push transport. Added inactive Member and Moderator sign-in checks to its existing active role, schedule, punishment and Metastrike fixtures.
- Rehearsed the application-side effects of service-key replacement with generated credentials. With derived signing and PIN settings, the existing session, onboarding claim and PIN hash stop verifying. When independent settings were already configured, all three continued verifying. The provider-side key replacement and revocation remain pending.
- The hosted dispatcher passed its first two authenticated Cron runs and encrypted push checks, then hit an existing race in the smoke assertion. A concurrent nag request can sample its time before the request that wins the database lock. The smoke now checks concurrency against the actual race duration and verifies the five-minute bound in a separate retry.
- Restricted the nine shared Vercel variables to Production and verified the resulting scopes. Vercel still serves release `9795e26` on the canonical alias. The inventory includes 428 ready previews, 32 ready production deployments and 47 aliases. Existing deployments retain their build-time environment. Their credential retirement requires a coordinated cutover. The local inventory found one active production env file among linked worktrees. It was moved from `.env.local` to the ignored `.env.production-operator.local` archive in the main checkout.
- Production's Discord OAuth entry redirected to Discord and the one-minute Supabase job recorded four successful recent runs. Aggregate inventory shows one active Owner, two active Moderators, 12 active Members and two inactive Members. The management token could list the production project and read role and scheduler aggregates. It received HTTP 403 for organization access and the Vault view read did not succeed. A full production Discord login, hosted synthetic Supabase, and legacy credential revocation are pending.
- Files changed in `0ef5531` include `.env.example`, `.github/workflows/ci.yml`, `.github/workflows/cron-dispatcher.yml`, `PRIVILEGE_HARDENING_PLAN.md`, `README.md`, `next.config.mjs`, `src/lib/auth.ts`, `src/lib/environmentIsolation.mjs`, `scripts/run-tests.mjs`, `scripts/seed-demo-members.mjs`, `scripts/test-cron-dispatcher.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-e2e-api-endpoints.mjs`, `scripts/test-environment-isolation.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-phase1-pwa-push.mjs`, `scripts/test-phase1-security.mjs`, `scripts/test-signup-and-profiles.mjs`, `scripts/test-sleep-history-and-wakeup.mjs`, `scripts/test-strike-persistence-and-alias-reconciliation.mjs`, and `scripts/test-strikes-system.mjs`. This handoff records the rollout evidence.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 0 repository safeguards | DONE | Local and hosted verification passed. Draft PR #144 is waiting on the hosted cutover coordination. |
| Phase 0 hosted isolation and credential retirement | IN PROGRESS | Provision synthetic Supabase and Discord applications and configure the Preview-only credentials. Verify the isolated dispatcher. Coordinate retirement or rotation for credentials held by older deployments and confirm live sign-in and scheduler health. |
| Phase 1 schedules and accountability | TODO | After the Phase 0 prerequisite merges, branch from updated `origin/dev`. Start with the write-free roster routes and version-guarded dispatcher promotion, then align staff APIs and database authorization with the plan. |

## December 4 — Metastrike application and approval

| Milestone | Status |
| --- | --- |
| Personal application and eligibility on mobile and desktop | Done |
| One-tap approval and automatic settlement after cutoff | Done |
| Production migration and deployment | Pending |

My Sleep shows the application and the selected night's eligibility above the calendar. The member's own profile opens My Sleep. A moderator can approve directly from the queue. An unresolved late approval keeps one slot reserved and records the original reviewer and decision time. Dispatch settles against the cycle's original month, including after a retry or restart. The reviewed Metastrike tests now cover those transitions. The moderator balance fixture uses the review month so it also runs correctly after November.

### Changed files

- Project documents — `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, `HANDOFF.md`
- scripts — `test-dispatch-recovery.mjs`, `test-dispatcher-ci.mjs`, `test-member-profile-and-overflow-fix.mjs`, `test-punishment-screens.mjs`, `test-reviewed-metastrikes.mjs`, `test-strikes-system.mjs`
- src/app — `page.tsx`
- src/components — `MemberMetastrikeHistory.tsx`, `MetastrikeModal.tsx`, `ModeratorMetastrikeQueue.tsx`, `SleepCalendarModal.tsx`
- src/lib — `cronDispatcher.ts`, `metastrikeScreens.ts`
- supabase/migrations — `20261207_single_metastrike_approval.sql`
- supabase — `schema.sql`

### Release

Review the feature branch against `dev`. Apply `supabase/migrations/20261207_single_metastrike_approval.sql` before rolling out the application and dispatcher. Follow the controlled approval and dispatch checks in `PUNISHMENTS_RELEASE_CHECKLIST.md`.

## December 1 - PR #137 notification journal fixes

- Validate journal URLs at the cron, manual nag, and test push call sites. The service worker rejects malformed journal targets on notification body and action taps, including notifications delivered by an older version. Same-origin actions such as “I’m in Bed” keep their own route.
- Focus a live client before sending the journal message and focus the recovered client after navigation. Fall back to opening the journal entry point if focus or recovery fails.
- Installed PWAs now offer real “Open Discord” and “Open in browser” links for a notification handoff. When the browser provides page activation, the handoff also tries the Discord app immediately. Ordinary browsers navigate to the original validated HTTPS URL, including PTB and Canary hosts and message IDs.
- Preserve the previous contributor fix that waits for focus after a bare blur. Release the probe listeners when the page becomes hidden during recovery.
- Created `src/components/DiscordJournalHandoff.tsx`. Updated `public/sw.js`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/api/members/nag-notif/route.ts`, `src/app/api/push/test/route.ts`, `src/lib/cronDispatcher.ts`, `src/lib/discordJournal.ts`, `src/lib/discordLinks.ts`, `src/lib/openDiscordJournal.ts`, `scripts/test-discord-deep-links.mjs`, `scripts/test-discord-journal-handoff.mjs`, and `HANDOFF.md`.

| Review item | Status | Result / next action |
| --- | --- | --- |
| Notification routing and fallback fixes | DONE | All 58 unit suites, TypeScript, the build and a local Edge smoke test passed. The Edge smoke test simulated installed mode and checked a trusted tap, exact HTTPS navigation, cold and warm handoff, and invalid target rejection. |
| Physical Android and iOS checks for #131 | TODO | Use the installed PWA to exercise body and action taps while it is open, backgrounded, and closed. Confirm the native app opens the exact thread or message, then verify “Open in browser” with Discord absent. |

**Immediate next steps**

- Check PR #137’s hosted preview. If the fork deployment check requires authorization, use an authorized test preview for the installed-phone matrix before release.

## November 30 - CodeRabbit review follow-up for PR #137

- Validated the initial 5 and subsequent 2 CodeRabbit review comments against the current code and issue #131 behavior; all 7 code findings are addressed. The base implementation is committed as `ddb3959` (`fix(pwa): harden Discord journal push handoff`); the two newest findings are committed as `cacb338` (`fix(pwa): acknowledge journal push handoffs`).
- `public/sw.js` now routes notification-body taps on valid journal links through the same `OPEN_DISCORD_JOURNAL` bridge as the `open_journal` action. For a cold start it opens the app entry point with an encoded `action=open-journal` and validated `journal_url`; `src/app/page.tsx` consumes and removes those parameters before handing off.
- `src/lib/openDiscordJournal.ts` now uses a same-tab canonical HTTPS fallback after the Discord-scheme probe. The previous delayed `window.open` depended on user activation and could be blocked, especially after a service-worker message. If Discord opens, blur/visibility still suppresses the fallback.
- `src/components/MemberCard.tsx` sets `keepalive: true` on the nag-assist POST so navigating to the journal does not cancel the recording request.
- `src/lib/pushActions.ts` now requires the journal URL and removes only journal actions when it is empty or invalid; eligible `in_bed` actions remain. Updated all push call sites and covered invalid-URL combinations.
- Updated `scripts/test-discord-deep-links.mjs` and `scripts/test-discord-journal-handoff.mjs` for body taps, cold starts, no-popup fallback, keepalive, and valid/invalid action URLs.
- Follow-up review: `public/sw.js` now waits up to 500 ms for an `OPEN_DISCORD_JOURNAL_ACK` over `MessageChannel` before focusing/reusing a page. Missing acknowledgements navigate the client to the validated `action=open-journal` entry point, falling back to `clients.openWindow` if navigation fails. `src/app/page.tsx` acknowledges only after the journal helper accepts the message.
- Follow-up review: `src/lib/openDiscordJournal.ts` now attempts the Discord app scheme on iOS as well as other platforms, then uses the canonical HTTPS thread after the 1200 ms probe if the page remains visible. Tests cover the simulated notification-click → page bridge → app-scheme → HTTPS fallback path and the unacknowledged-client route. Real iOS device verification is still required.
- Revalidated the repeated cold-start finding at `public/sw.js`: it is already satisfied. With no window clients, the worker opens an app-origin `action=open-journal` URL carrying the validated journal target; `src/app/page.tsx` consumes it and invokes the existing platform-aware handoff. D9 in `scripts/test-discord-deep-links.mjs` asserts the cold-start URL and journal target, while `scripts/test-discord-journal-handoff.mjs` covers the page bridge and HTTPS fallback. No runtime code change was needed.
- This follow-up reran `npm run test:unit` (58/58 passed) and `npx tsc --noEmit` (passed). The repository was clean at review baseline `398d573`; only this handoff entry is changed for the repeated comment.
- Resolved PR #137 merge conflicts by merging parent `dev` at `eb2b75f` into `feat/discord-deeplinks`. Kept the CodeRabbit/journal review handoff alongside the upstream notification timing Phase 1/2 records. In `src/app/api/members/nag-notif/route.ts`, retained upstream URL validation while using `''` rather than `'/'` for a missing journal, so a notification cannot silently open the dashboard. In `src/components/MemberCard.tsx`, kept upstream's valid-journal guard together with the PR's native Discord handoff and nag-assist behavior. Updated `scripts/test-discord-journal-handoff.mjs` J4 to assert the validated URL and safe empty fallback.
- Merge conflict files resolved: `HANDOFF.md`, `src/app/api/members/nag-notif/route.ts`, and `src/components/MemberCard.tsx`. The merge also retains upstream's notification timing changes and tests documented in the Phase 1/2 handoff entries.
- Post-merge validation: `npm run test:unit` passed (58/58), `npm run build` passed, and `npx tsc --noEmit` passed. The resolved branch includes parent `dev` at `eb2b75f`; merge commit `3a77435` is pushed, and GitHub reports PR #137 OPEN and MERGEABLE. Hosted check completion remains to be reviewed.
- Follow-up CodeRabbit finding at `public/sw.js`: after `client.navigate(launchUrl)` succeeds, the worker now awaits `focus()` on the returned client. If navigation returns null or throws, the existing `clients.openWindow(launchUrl)` recovery remains. D16 asserts navigate-then-focus and openWindow recovery.
- Follow-up CodeRabbit finding at `src/lib/openDiscordJournal.ts`: a bare `blur` is ambiguous, so HTTPS fallback stays pending until the page regains focus; the probe still suppresses fallback when the page became hidden. C8 covers blur → elapsed probe → focus recovery. `MemberCard` still prevents the anchor default only when `openDiscordJournal()` accepts the handoff (E7).
- The latest follow-up validation passed both Discord-specific suites, all 58 unit suites, `npm run build`, and `npx tsc --noEmit`. Files changed for this follow-up: `public/sw.js`, `src/lib/openDiscordJournal.ts`, `scripts/test-discord-deep-links.mjs`, `scripts/test-discord-journal-handoff.mjs`, and `HANDOFF.md`.
- Files modified for the original review fixes: `public/sw.js`, `src/app/page.tsx`, `src/lib/openDiscordJournal.ts`, `src/lib/pushActions.ts`, `src/components/MemberCard.tsx`, `src/lib/cronDispatcher.ts`, `src/app/api/members/nag-notif/route.ts`, `src/app/api/push/test/route.ts`, `scripts/test-discord-deep-links.mjs`, `scripts/test-discord-journal-handoff.mjs`, and `HANDOFF.md`.

| Review item / milestone | Status | Result / next action |
| --- | --- | --- |
| PR #137 CodeRabbit findings and follow-ups | DONE | Original fixes and the D16/C8 follow-ups are covered by regression tests. Physical iOS verification remains in the manual matrix. |
| Discord journal deep links (#131) | IN PROGRESS | Verify iOS app-scheme handoff and HTTPS fallback on device; also test a ready app client and a stale `/join` client. |
| PR #137 merge conflicts | DONE | Merged parent `dev` at `eb2b75f`; resolved three content conflicts. Merge commit `3a77435` is pushed and GitHub reports MERGEABLE. |
| PR #137 integration | IN PROGRESS | Vercel check requires deployment authorization; resolve that repository integration issue, then complete the iOS journal-handoff device matrix and merge when approved. |

**Immediate next steps:** Authorize the Vercel deployment check for PR #137 and rerun it. On iOS Safari and installed PWA, verify `discord://` opens Discord from both notification taps and cold-start handoffs, and that the canonical HTTPS thread opens when Discord is absent. Verify notification clicks reuse an acknowledging dashboard client and route a non-acknowledging `/join` or stale client through `action=open-journal`; then merge PR #137 into `dev` when approved.

## November 28 - Push journal actions per notification audience

- Fixed push notifications resolving "Nag in Discord" to the app website instead of a journal. The service worker hardcoded one action set onto every notification and fell back to `url: '/'` (the dashboard) whenever a payload carried no journal URL; `src/app/api/push/test/route.ts` sent exactly that `'/'`.
- Added `src/lib/pushActions.ts`. `pushActionsFor(kind)` is the single source of the action strings and the label now matches who receives the notification: personal wind-down, bedtime, and strike alerts get "Open My Journal", community nags get "Nag in Discord", and wake-up nags and test pushes get "Open My Journal". The test push targets the tester's own journal instead of `'/'`.
- `public/sw.js` now renders `data.actions` verbatim with no fallback set and stores `data.url || ''` instead of `'/'`. A journal action with no valid URL focuses the app rather than silently opening the dashboard. Removed a stray `console.log(rawUrl)` left over from the journal deep-link work that logged member journal URLs to the device console.
- Chrome renders at most two notification actions and iOS Safari renders one, so the primary action is always ordered first. Documented in `pushActions.ts`.
- No automated suite was added at the time, consistent with the deferred-test decision on the journal deep links. That coverage now exists — see the milestone table below. The `test-phase35-pwa-phone-robustness` service-worker assertion was retargeted from "defines open_journal" to "renders actions from the payload and hardcodes no default".
- Updated `src/lib/pushActions.ts` (new), `src/lib/pushServer.ts`, `src/lib/cronDispatcher.ts`, `src/app/api/members/nag-notif/route.ts`, `src/app/api/push/test/route.ts`, `public/sw.js`, `scripts/test-phase35-pwa-phone-robustness.mjs` and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Push journal actions per audience | IN PROGRESS | Verify on a device with push enabled: test push, personal bedtime alert, community nag, and a member with an empty journal URL. Then open the PR into `dev`. |
| Automated regression test | DONE | `scripts/test-discord-deep-links.mjs` covers `parseJournalUrl`, `pushActionsFor` (all six kinds), regex parity across the SW and the eight inline copies, the service worker `push` renderer, and every `notificationclick` branch. Registered in `scripts/run-tests.mjs`. |
| Stale-notification back-compat | TODO | Notifications already sitting in a device tray carry the legacy `open_journal` id. The click handler still accepts it; confirm on a device that upgraded without clearing its tray. |

## November 28 - Discord journal deep links (issue #131)

- Journal affordances opened a new browser tab at `https://discord.com/channels/...`, which lands on Discord's web login wall on Android and inside the installed PWA. Every tap now hands off to the native app.
- Added `src/lib/discordLinks.ts` with `parseJournalUrl` as the single source of truth for journal URLs. It accepts `discord.com`, `ptb.` and `canary.` hosts (the existing validation regexes already allow them) and emits a normalized canonical web URL plus the `discord://-/channels/{guild}/{channel}` app URL.
- Added `src/lib/openDiscordJournal.ts`. All platforms now attempt the `discord://` scheme and, if the page never loses focus within 1200 ms, fall back to the canonical web URL. This avoids relying on scripted HTTPS navigation to trigger an iOS Universal Link.
- Wired left-click interception into `MemberCard.tsx` (card and Details sheet), `SleepCalendarModal.tsx`, `ModDrawer.tsx` and the `MyScheduleModal.tsx` test link. The anchor keeps `href={canonical}` and `target="_blank"`, so middle-click, copy-link and keyboard activation still produce the web URL. The nag-assist POST still runs before the hand-off.
- Push notifications now bridge to the page: `public/sw.js` posts `OPEN_DISCORD_JOURNAL` to a live app window instead of calling `openWindow` on the raw Discord URL, and `src/app/page.tsx` routes that message through `openDiscordJournal`. Push payloads still carry `https://`.
- Known limitation: inside an installed iOS Home Screen web app, a cross-origin tap opens in the in-app browser, which does not always resolve Universal Links. The member still lands on the correct thread, just in the in-app browser rather than the app.
- Updated `src/lib/discordLinks.ts` (new), `src/lib/openDiscordJournal.ts` (new), `src/components/MemberCard.tsx`, `src/components/SleepCalendarModal.tsx`, `src/components/ModDrawer.tsx`, `src/components/MyScheduleModal.tsx`, `public/sw.js`, `src/app/page.tsx`, `scripts/test-compact-member-cards.mjs`, `scripts/test-discord-deep-links.mjs` (new), `scripts/test-discord-journal-handoff.mjs` (new), `scripts/run-tests.mjs` and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Discord journal deep links (issue #131) | IN PROGRESS | Verify on a desktop browser, an Android device and iOS Safari, then open the PR into `dev`. |
| Automated regression test | DONE | `scripts/test-discord-journal-handoff.mjs` covers `openDiscordJournal` platform routing (SSR, iOS, iPadOS, Android, desktop, all probe outcomes), the four journal surfaces, nag-assist ordering, the page message bridge, and push payload plumbing. Registered in `scripts/run-tests.mjs`. |
| Installed-device verification | TODO | On Android and desktop, confirm the app opens; with Discord absent, confirm the web thread loads with no dead tap. On iOS confirm no "cannot open page" dialog, and on iOS standalone PWA confirm the thread still renders in the in-app browser. |

### Discord deep-link QA coverage (November 28)

Two new suites, both passing and both registered in `scripts/run-tests.mjs`:

- `scripts/test-discord-deep-links.mjs` — suites A/B/D/I: `parseJournalUrl` input matrix (17 criteria), regex parity between `discordLinks.ts`, `public/sw.js` and the eight inline `DISCORD_JOURNAL_REGEX` copies, `pushActionsFor` audience matrix (6 kinds × 10 criteria), the service worker `push` renderer (payload actions verbatim, `[]` when absent, `''` url), and all eight `notificationclick` branches via `runInNewContext`.
- `scripts/test-discord-journal-handoff.mjs` — suites C/E/F/G/J: `openDiscordJournal` platform routing with stubbed `window`/`document`, the four-surface click wiring plus its `href`/`target`/`rel` fallback contract, nag-assist ordering and rollback, the page message bridge, and push payload plumbing across `push/test`, `nag-notif` and `cronDispatcher`.

The full manual device matrix (iOS Safari, iOS Home-Screen PWA, Android Chrome with and without the app, Android PWA, desktop Chrome/Firefox/Safari, plus each push audience) is in the QA plan and still needs executing on hardware.

**Open findings from QA (not fixed by the test work):**

| ID | Severity | Finding |
| --- | --- | --- |
| D-F2 | High | The 1200 ms fallback calls `window.open` from a `setTimeout`, outside the user-activation stack. Chrome tolerates this; Safari may block it, turning the fallback into a dead tap when Discord is absent. Needs device confirmation. |
| D-F3 | High | `handleJournalClick` fires the nag-assist `fetch` with `void` and no `keepalive`, then immediately `preventDefault()`s and (on iOS) `location.assign`s. Page teardown can abort the POST, so the nag is never recorded and the optimistic count rolls back. |
| D-F7 | High | Tapping a notification **body** (no action) bypasses the handoff: `openJournalInApp` stays false, so the external branch calls `clients.openWindow(canonical)`. Every audience push carries a Discord `url`, so a body tap on Android hits the web login wall even with the app open. Only the `open_journal` action gets the handoff. |
| D-F6 | Medium | The cold-start journal action (no live window) still opens the canonical web URL, so the Android login wall remains on that path. |
| D-F4 | Low | `openDiscordJournal` has no cancellation handle; an unmount during the probe still fires `window.open`. |
| D-F5 | Info | `parseJournalUrl` normalizes `ptb.`/`canary.` hosts to `discord.com`. Intentional and now asserted, so a future change is caught. |
| D-F9 | Info | An empty-journal member's `community_nag` push carries `url: ''`, so a body tap focuses the app with no journal target. Fails safe, but worth an explicit device pass. |

## November 30 - Notification timing phase 2

- Manual bedtime nags open an hour before the recipient’s scheduled bedtime. Pushes round the remaining minutes up at send time, show their local bedtime, and stop queuing at bedtime. The details panel offers the Discord journal when no push device is available.
- Bedtime and wake-up reminders use one five-minute claim per sender, recipient, and sleep cycle. The migration accounts for existing stage claims, and failed-send cleanup is guarded by the claim timestamp. The card uses a shared browser timer and the server’s remaining seconds.
- Updated `src/app/api/members/nag-notif/route.ts`, `src/components/MemberCard.tsx`, `src/lib/sleepEngine.ts`, and `supabase/schema.sql`. Added `src/lib/discordJournal.ts` and `supabase/migrations/20261206_manual_nag_cooldown.sql`.
- Extended `scripts/test-nag-notifications.mjs`, `scripts/test-wake-up-nag.mjs`, `scripts/test-dispatch-recovery.mjs`, `scripts/test-nightly-strike-transaction.mjs`, and `scripts/test-dispatcher-ci.mjs`. Updated `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 2 manual nags and optional improvements | DONE | Covered by route, database, and browser checks. |
| Phase 2 integration into dev | IN PROGRESS | Review the feature PR and its build and Supabase dispatcher checks, then merge into `dev`. |
| Phase 2 deployment | TODO | Apply `20261206_manual_nag_cooldown.sql` to the target Supabase database before deploying the app. Verify a reminder on a subscribed physical device and confirm retries across bedtime respect the shared cooldown. |

## November 30 - Notification timing phase 1

- The card and dispatcher share a 10-minute cutoff. At bedtime, the card shows 10 minutes left. At +5:00 it shows five and at +9:59 it shows one. At +10:00 it shows overdue. Details shows **Strike recorded** once the roster includes the nightly record.
- Aligned the roster clock to the next 30-second boundary. Current-cycle evaluation, catch-up, the strike write, and reviewed Metastrike cutoff calculations use the shared cutoff.
- Updated `src/app/page.tsx`, `src/components/MemberCard.tsx`, `src/lib/sleepEngine.ts`, `src/lib/cronDispatcher.ts`, `src/lib/strikes.ts`, `src/lib/metastrikes.ts`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, and `HANDOFF.md`.
- Extended `scripts/test-compact-member-cards.mjs`, `scripts/test-cron-dispatcher.mjs`, `scripts/test-strikes-system.mjs`, and `scripts/test-metastrike-overflow-fix.mjs`. Coverage includes repeated dispatch, cross-midnight catch-up, a check-in at +9:59, and an approved Metastrike.

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 1 grace countdown and strike deadline | DONE | Review the feature PR against `dev`. |
| Phase 1 integration | DONE | [PR #138](https://github.com/KrishJdev/Z-Catchers/pull/138) merged into `dev` at `2ff42d5`. |

## November 30 - Owner Metastrike requests

- The Owner can submit through the existing member flow when Metastrike intake is open. Moderators see those requests in **Mod Panel → Metastrikes** and can approve or decline them. The Owner continues reviewing Moderator requests, and self-review is blocked.
- The decision function locks the Owner row before the Moderator row when a Moderator reviews an Owner request. It then checks live roles and uses the existing quota, nightly strike, and audit transaction.
- Added `supabase/migrations/20261205_owner_metastrike_review.sql` and mirrored it in `supabase/schema.sql`. Updated `src/app/page.tsx` and `src/components/MetastrikeModal.tsx`.
- Extended `scripts/test-reviewed-metastrikes.mjs` and `scripts/test-dispatcher-ci.mjs`. Updated `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `PUNISHMENTS_FIX_PLAN.md`, `PUNISHMENTS_IMPLEMENTATION_PLAN.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Owner submission and independent review | DONE | Local regressions cover the queue, permission failures, pass charging, and decision retry. |
| Integration into dev | IN PROGRESS | Review the build and disposable Supabase checks and merge [PR #135](https://github.com/KrishJdev/Z-Catchers/pull/135). |
| Production release | TODO | Apply `20261205_owner_metastrike_review.sql` after `20261204_punishment_deadlines.sql` in the separate release. Verify Owner submission in My Sleep and a Moderator decision in the Metastrikes queue. |

## November 26 - UI/UX Phase 3 moderator drawer

- Added compact searchable roster rows and a dedicated member detail screen inside the phone sheet. Returning restores the search, list scroll, and focus. The roster and member detail share the dialog at 1280 px and wider.
- Grouped the existing schedule, journal, dated strike, pass, and account operations into three member sections. Kept the permission checks, added contextual confirmation for destructive actions, and close open editors when the target or permission is lost.
- Added a current-versus-requested comparison of the affected nights. It includes bedtime, wake time, local timezones, and the effective date. Kept the four views in the header and matched the Punishment and Metastrike queue layouts.
- Updated `src/components/ModDrawer.tsx`, `ModeratorStrikeReview.tsx`, `RosterRoleAction.tsx`, `ModeratorPunishmentQueue.tsx`, and `ModeratorMetastrikeQueue.tsx`. Added `src/components/ModeratorScheduleComparison.tsx` and `ModeratorQueueState.tsx`. Extended `scripts/test-moderation-drawer.mjs` and `test-ui-normalization-and-button-wrapping.mjs`, and updated `DESIGN_SYSTEM.md` and `HANDOFF.md`.
- Chromium passed at 360, 390, 430, 768, 1024, and 1440 px. Fixtures covered Member, Moderator, and Owner access, self and staff targets, roster focus and scroll restoration, schedule save, dated strike correction, role changes with an editor open, custom approval, queue read retries, Advanced, and Escape. The 390 px drawer displayed at least three member rows at once. [Browser run](https://github.com/KrishJdev/Z-Catchers/actions/runs/45826914773/job/139933321033) · [390 px and 1440 px screenshots](https://github.com/KrishJdev/Z-Catchers/actions/runs/45826914773/artifacts/15120796937)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 3 moderator drawer implementation and browser verification | DONE | Review [PR #126](https://github.com/KrishJdev/Z-Catchers/pull/126). |
| Installed iOS and Android PWA checks | TODO | Verify the native keyboard, safe areas, resume, and sheet close behavior on installed devices before release. |
| Phase 4 Profiles and My Sleep | TODO | After Phase 3 merges, branch `codex/ui-4-profiles-my-sleep` from current `dev`. Follow the Phase 4 plan for the identity header, Calendar and Schedule tabs, and My Sleep entry points. Start with `src/components/SleepCalendarModal.tsx`, `MyScheduleModal.tsx`, `StrikeHistory.tsx`, and `PunishmentList.tsx`. |

## November 26 - UI/UX Phase 2 member cards

- Consolidated the avatar and display name into one profile target. Each card shows the converted bedtime, status, star, labeled Details button, and state-specific journal action. The shared check-in panel carries the primary sleep actions across phone and desktop sizes.
- Moved role, streak, member-local schedule, pending changes, accountability information, and secondary controls into Details. The signed-in viewer's own Details opens their private Punishments tab when the open count is available. Details restores focus after dismissing the sheet by keyboard, backdrop, or close button.
- Updated `src/components/MemberCard.tsx`, `DESIGN_SYSTEM.md`, and `HANDOFF.md`. Updated `scripts/test-compact-member-cards.mjs`, `scripts/test-member-profile-and-overflow-fix.mjs`, `scripts/test-punishment-screens.mjs`, `scripts/test-state-sync-audit.mjs`, `scripts/test-ui-normalization-and-button-wrapping.mjs`, `scripts/test-wake-up-and-overflow.mjs`, and `scripts/test-wind-down-awake-fix.mjs`.
- Local TypeScript and focused tests passed. The full local run passed 54 of 56 suites. The strike-history and Owner/role HTTP fixtures returned 503. Hosted TypeScript, the production build, and all 56 unit suites passed on the final code. [Hosted checks](https://github.com/KrishJdev/Z-Catchers/actions/runs/45821428341/job/139914385187)
- Seeded Chromium verified layout at 360, 390, 430, 768, 1024, 1440, and 1600 px. It exercised long names, grace periods, a cross-timezone midnight bedtime, journal destinations and assist retries, stars, profile navigation, Details focus, Sleep Shield, private punishments, and roster read failures. The example overdue card went from 148 to 110 px at 390 px and from 212 to 110 px at 1440 px. [Browser check](https://github.com/KrishJdev/Z-Catchers/actions/runs/45822195353/job/139917029268) · [Screenshots](https://github.com/KrishJdev/Z-Catchers/actions/runs/45822195353/artifacts/15118352791)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 2 member card implementation and regression checks | DONE | Review the member-card feature branch against `dev`. |
| UI/UX Phases 1–2 production release | TODO | After Phase 2 merges, check the installed iOS and Android PWAs and promote both phases together. |
| Phase 3 moderator drawer | DONE | Implemented and verified in [PR #126](https://github.com/KrishJdev/Z-Catchers/pull/126). |

## November 26 - UI/UX Phase 1 roster dashboard and navigation

- Implemented the compact fox summary, All / Starred filter, and simpler counts for Overdue, Winding Down, Awake, and Sleeping. The summary uses the current filter. Filter and disclosure choices persist for the browser session. Saving the disclosure directly on click fixes a lost preference on immediate reload that the hosted preview reproduced.
- The same quick check-in component appears beside the roster heading on desktops and above the mobile navigation in a shared footer. The roster reserves the footer's measured height, including the safe area. The panel preserves wake-time drafts when resizing.
- Updated `src/app/page.tsx`, `src/app/globals.css`, `src/components/BottomNav.tsx`, `src/components/Header.tsx`, `src/components/PinnedSelfActionBar.tsx`, and `src/components/StatusBucket.tsx`.
- Extended `scripts/test-phase2-mobile-touch-ux.mjs`, `scripts/test-phase35-pwa-phone-robustness.mjs`, `scripts/test-pinned-self-action-bar.mjs`, and `scripts/test-smart-status-bucket-folding.mjs`. Updated `DESIGN_SYSTEM.md` and `HANDOFF.md` and added `UI_UX_IMPLEMENTATION_PLAN.md`.
- Local type checking and targeted roster/PWA tests passed. On both the baseline and feature branch, 54 of 56 suites passed locally. The private strike-history and Owner/role HTTP fixtures returned 503 where they expected 403. Hosted TypeScript, production build and all 56 unit suites passed after the disclosure fix. In the hosted Chromium comparison, the first overdue card moved about 120 px higher at 390 px. The fixture exercised 360, 390, 430, 768, 1024, and 1440 px, including scroll clearance, reload persistence, manual wake retry across the breakpoint, and undo. [390 px and 1440 px screenshots](https://github.com/KrishJdev/Z-Catchers/actions/runs/45813793086/artifacts/15113024901)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 1 roster dashboard and navigation implementation | DONE | [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124) merged into `dev` at `42d2adc`. |
| Phase 1 hosted build, unit tests, and responsive preview | DONE | Review PR checks and the before-and-after screenshots. |
| Installed PWA verification | TODO | Verify safe areas, resume, keyboard, and sheet close behavior on iOS and Android before the combined release. |
| Phase 2 member cards | DONE | See the Phase 2 implementation and verification above. |

## December 10 — Privilege hardening integration status

- Verified [PRs #144–#148](https://github.com/KrishJdev/Z-Catchers/compare/9795e26...82a411c) are merged into `dev`. Phase 4 is the last implementation phase in the plan. [PR #148](https://github.com/KrishJdev/Z-Catchers/pull/148) merged at `82a411c`.
- GitHub showed `main` at `9795e26` and no open PR targeting `main`. The live migration ledger and installed-device signoff still require operator verification.
- Updated `HANDOFF.md` locally with the integration and release status.

| Milestone | Status | Next action |
| --- | --- | --- |
| Privilege hardening Phases 0–4 implementation | DONE | Integrated into `dev` through PR #148. |
| Production rollout and Phase 4 signoff | TODO | Use the separate `dev` → `main` release and the [privilege rollout checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#verify-privilege-hardening-phase-4) for migration order and live verification. |

## December 9 — Privilege hardening Phase 2 continuation

- [PR #145](https://github.com/KrishJdev/Z-Catchers/pull/145) passed hosted CI and merged into dev. Phase 2 [PR #146](https://github.com/KrishJdev/Z-Catchers/pull/146) is ready for review into `dev` at `21e3011`. Its handoff records the passing local TypeScript, build, 59 unit suites, and Edge fixture checks. GitHub build, unit tests, Vercel and [Supabase dispatcher integration](https://github.com/KrishJdev/Z-Catchers/actions/runs/48261896403) also passed.

| Milestone | Status | Next action |
| --- | --- | --- |
| Privilege hardening Phase 1 integration | DONE | Merged at 76ec022. |
| Privilege hardening Phase 2 implementation | DONE | Review PR #146 before merging it into `dev`. |

## December 8 — Documentation commits and branch reconciliation

- Recorded the Discord sign-in and punishments documentation changes in `2fcdb75`. This updated `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, and `README.md`, and retired `PUNISHMENTS_BASELINE.md` and `PUNISHMENTS_PLAN.md`, which were also retired upstream.
- Added `NOTIFICATION_TIMING_PLAN.md` and `UI_UX_IMPLEMENTATION_PLAN.md` in `8f1ae27`. The notification changes shipped in PR #140. The UI plan matches the copy in `origin/dev`.
- Added `PRIVILEGE_HARDENING_PLAN.md` and updated `HANDOFF.md` in `d11b373`. The detailed production audit is stored locally. Local scratch worktrees are excluded through Git metadata.
- Merged the remote `krish` history, resolving documentation conflicts in `AGENTS.md`, `AGENT_RULES.md`, `BACKEND_TZ_PWA_SPEC.md`, `HANDOFF.md`, `PUNISHMENTS_IMPLEMENTATION_PLAN.md`, and `README.md`. The resulting application and automated test files match the remote parent.

| Milestone | Status | Next action |
| --- | --- | --- |
| Documentation and branch reconciliation | DONE | Use the reconciled `krish` for regular work and follow the feature plan for work based on `origin/dev`. |
| Strike test clock dependency | TODO | Make the moderator override fixtures in `scripts/test-strikes-system.mjs` independent of the date the suite runs. |

## December 8 — Privilege and accountability implementation plan

- Revised [PRIVILEGE_HARDENING_PLAN.md](PRIVILEGE_HARDENING_PLAN.md) and updated this handoff on `krish` at `ffff740`. The audit baseline remains main `9795e26` and dev `4aab5cd`. Refresh them before implementation.
- Combined the eight planned phases into five. The plan retains environment isolation, race-safe schedules, peer accountability, revocable sessions, verified admission, privacy, database grants and audits, and production release verification.
- The Owner can use explicit staff actions on their own Metastrike requests, punishments, dated strikes, schedules, and sleep records. Ordinary schedule submissions retain the cooldown, and the Owner's account protections remain in force. Moderators retain peer and Owner accountability and can activate or deactivate Member accounts only. Owner-imposed admission blocks, Moderator role assignment, and permanent deletion remain Owner-only.
- This update covers the plan and handoff. Verification covers the revised matrix, phase order, document links, and referenced test scripts. The privilege audit verification above remains the latest application test evidence.

| Milestone | Status | Next action |
| --- | --- | --- |
| Revised implementation plan | DONE | Use the five-phase sequence, target matrix, migration order and exit checks in the plan. |
| Environment isolation and rollout baseline | TODO | Start Phase 0 from current `origin/dev` on `codex/privilege-0-environment-isolation`. Inventory Vercel, Supabase and dispatcher credentials and rehearse separation with synthetic accounts. |
| Schedule safety and accountability | TODO | In Phase 1, guard schedule writes and align queue reads and transactional writes for Owner self-actions and Moderator peer accountability. Preserve the existing Owner task ID and history. |
| Member activation and deactivation | TODO | In Phase 2, ship Member-only Moderator controls with current-role checks, session revocation, and preservation of Owner-imposed admission blocks. |

## December 8 — Production privilege audit

- Completed the production review. The [hardening plan](PRIVILEGE_HARDENING_PLAN.md) records the agreed permissions, remediation phases, and release checks.

| Milestone | Status | Next action |
| --- | --- | --- |
| Production privilege audit | DONE | Use the five-phase hardening plan to track remediation and production signoff. |

## December 1 - Local worktree cleanup audit

- Checked the 22 linked worktrees shown in Explorer against their working status, ignored files, commit ancestry, and local reflogs. Eighteen can be removed with git worktree remove. Their checked-out commits are on GitHub, including the clean community bedtime actions checkout for open PR #141. The clean worktrees showed only generated build output and dependencies as ignored files.
- Preserve the uncommitted HANDOFF.md edits in bedtime countdown and PR 137 review. The dev to main release worktree is clean, but its local branch codex/dev-to-main-release-handoff preserves four unpublished handoff commits through e89d98c. Keep that branch or back up those commits before deleting the branch. The moderation 1 worktree has an older commit, 425eefd, visible only in its worktree reflog. Give that commit a durable ref before removing the worktree if its exact history is needed.
- Local krish is at ffff740ebbcb7058482fbc996ea58fdbbce27763. npx tsc --noEmit --incremental false passed. npm run test:unit passed 50 of 51 suites. scripts/test-strikes-system.mjs failed three moderator override assertions, which reproduced in isolation.
- Updated HANDOFF.md. The audit removed no worktrees or branches.

| Milestone | Status | Next action |
| --- | --- | --- |
| Worktree cleanup audit | DONE | Use git worktree remove for selected clean folders, preserve the two pending handoff edits and the detached historical commit first, and retain the local release handoff branch. |
| Local strike unit verification | TODO | Investigate the moderator override failures in scripts/test-strikes-system.mjs, including its use of the current date alongside November fixtures. |

## December 1 - Strike rollover, Metastrike holds, and pardon plan

- Inspected release source at `origin/main` commit `4c0d28c` and checked production Supabase with read-only queries. On December 1 at 12:17 a.m. IST, all nine members already in December had zero strikes. Seven members were still in November in their own time zones. All 16 monthly counts matched verified sleep-cycle records and dated corrections. One November 30 strike was recorded after its member entered December and remained attributed to November.
- Production showed 17 open November punishments. Eight were pending, four awaited assignment, and five were assigned. All eight held tasks were waiting on the Metastrike submission window, with no matching submitted request against their verified strikes. An open task stays visible after the month resets.
- Verified local `krish` at `ffff740ebbcb7058482fbc996ea58fdbbce27763` with `npx tsc --noEmit --incremental false` and all 51 suites in `npm run test:unit`. Updated `HANDOFF.md` only.

| Milestone | Status | Next action |
| --- | --- | --- |
| December strike rollover | DONE | If a current-month count still appears wrong after local midnight, capture the member and screen and compare the displayed count with the ledger. |
| Metastrike hold explanation | DONE | Pending tasks become assignable when enough strikes can no longer be excused. Approval can remove the punishment if the count falls below its threshold. |
| Pardon action for open punishments | TODO | Add Pardon to the Punishments tab for pending, awaiting assignment, and assigned tasks, including held tasks. Require confirmation and a reason. Keep existing punishment target permissions and enforce them under the database lock. Record actor, timestamp, and reason in a retry-safe transition to Pardoned. Remove the task from open counts, show Pardoned in private history, and keep the underlying strikes and any Metastrike request independent. Update reconciliation and ledger audits so a pardoned threshold stays closed. Cover authorization, repeat submission, concurrent updates, rollover, and reconciliation in the punishment API and screen suites. |

## November 30 - Notification timing production release

- Opened [PR #140](https://github.com/KrishJdev/Z-Catchers/pull/140) from `dev` into `main` for the 10-minute bedtime grace and manual nag timing changes. Updated this local handoff.
- Apply [20261206_manual_nag_cooldown.sql](https://github.com/KrishJdev/Z-Catchers/blob/eb2b75fc0277a32f1586d3a20b2e547b2ac2ae54/supabase/migrations/20261206_manual_nag_cooldown.sql) to production Supabase before merging. After deployment, verify a manual reminder on a subscribed device and a repeat attempt across bedtime.

| Milestone | Status | Next action |
| --- | --- | --- |
| Notification timing integration | DONE | PRs #138 and #139 merged into `dev`. |
| Production release PR | IN PROGRESS | Review checks and confirm the migration before merging PR #140. |
| Production migration and device verification | TODO | Confirm migration application and verify the released nag behavior. |

## November 30 - Notification timing plan

- Created [NOTIFICATION_TIMING_PLAN.md](NOTIFICATION_TIMING_PLAN.md) and updated HANDOFF.md on local krish at ffff740. The plan follows the dev implementation at 294f1a2.

| Milestone | Status | Next action |
| --- | --- | --- |
| Two-phase notification plan | DONE | Use the timing examples and boundary checks in the plan. |
| Grace and strike alignment | DONE | Merged into `dev` in PR #138. |
| Manual nags and cooldown | DONE | Merged into `dev` in PR #139. |

## November 30 - Notification feature inventory

- Reviewed the notification flows from GitHub main at `05e991b` while the local working branch remained `krish` at `ffff740`. Confirmed scheduled wind-down, bedtime, community nag, and strike alerts, manual bedtime and wake-up nags, journal assists, Sleep Shield, device controls, app badging, and configured Discord posts. The Starred filter applies to the roster. Updated `HANDOFF.md` only.

| Milestone | Status | Next action |
| --- | --- | --- |
| Notification feature inventory | DONE | No implementation follow-up for this inventory. |

## November 30 - Quick check-in countdown wording

- Confirmed that the quick check-in bar shows the current Awake status and a countdown to scheduled bedtime. Checking in via I’m in bed records the sleep state. Updated HANDOFF.md for this explanation.

| Milestone | Status | Next action |
| --- | --- | --- |
| Quick check-in wording review | DONE | If a copy change is requested, label the countdown Bedtime in the quick check-in bar and verify the pinned action bar unit suite. |

## November 30 - Early bedtime production release PR #133

- Compared `main` and `dev` before opening the release. GitHub reported two commits unique to `dev` and 19 unique to `main`. There were no open pull requests at that point.
- Opened [PR #133](https://github.com/KrishJdev/Z-Catchers/pull/133) from `dev` to `main`. GitHub reported the PR open and mergeable. The release includes a six-hour early bedtime check-in window across both action surfaces and the sleep-cycle logic, with boundary regression coverage.
- Updated the local `HANDOFF.md` only.

| Milestone | Status | Next action |
| --- | --- | --- |
| Six-hour early bedtime check-in integration | DONE | PR #132 is merged into `dev`. |
| Production promotion | IN PROGRESS | Review the PR #133 checks before any merge. After deployment, verify that the pinned action bar and member card offer check-in at the six-hour boundary. |

## November 27 - Moderator identity production release PR #130

- Opened [PR #130](https://github.com/KrishJdev/Z-Catchers/pull/130) from `dev` to `main` after confirming PR #129 was integrated. GitHub reports the release PR open and mergeable.
- Updated local `HANDOFF.md`. The release contains the moderator drawer username changes and requires no migration. Production Metastrike intake is already open.

| Milestone | Status | Next action |
| --- | --- | --- |
| Moderator identity integration | DONE | PR #129 is merged into `dev`. |
| Production promotion | IN PROGRESS | Review PR #130 checks and merge through the normal release flow. After deployment, verify Discord usernames distinguish same-name profiles in the moderator punishment queue. |

## November 27 - Reviewed Metastrike intake and moderator identities

- Opened production Metastrike intake at `2026-11-27T10:18:44Z` with review required. Both flags read true. The November and rolling punishment ledger audits returned zero issues. Three scheduled dispatches on each side of activation returned HTTP 200 with no errors or strike-write failures.
- Verified that the production request-list RPC reports open for a linked member and that the Owner queue RPC is readable. No live test submission was made. The Owner submission exception still requires operator review.
- Added Discord handles to Approvals, Roster, Punishments, and Metastrikes using the authorized roster and exact member IDs. Profiles with missing handles keep showing their display name.
- Changed `src/components/ModDrawer.tsx`, `ModerationMemberName.tsx`, `ModeratorMetastrikeQueue.tsx`, `ModeratorPunishmentQueue.tsx`, `PunishmentList.tsx`, `RosterRoleAction.tsx`, `src/lib/metastrikeScreens.ts`, `scripts/test-moderation-drawer.mjs`, `scripts/test-punishment-screens.mjs`, and `HANDOFF.md`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Production Metastrike intake | DONE | Confirm the first real request appears in Mod Panel > Metastrikes and is reviewable. |
| Moderator Discord usernames | DONE | [PR #129](https://github.com/KrishJdev/Z-Catchers/pull/129) merged into `dev`. Production promotion is tracked in PR #130. |


## November 26 - Production release PR #128

- Opened [PR #128](https://github.com/KrishJdev/Z-Catchers/pull/128) from dev at 75a038a9cf3b584e53b30a6fd009b46bfca7ef69 into main at a0cb0f9dbc495903591a30de598dc9f0976fca86. GitHub reported the PR open and mergeable. The release includes the four UI phases, punishment deadlines, and the monthly rollover fix.
- Confirmed the hosted dev type check, production build, and unit tests passed. The Supabase dispatcher and Chromium calendar checks passed on the final Phase 4 tree. Release PR checks had started when the PR was verified.
- Updated the local HANDOFF.md only. Before merging, verify the [release PR checks](https://github.com/KrishJdev/Z-Catchers/pull/128/checks), compare the production rollout flags with the pre-migration baseline, and finish the signed-in and installed PWA smoke checks. After deployment, verify the production member and moderator flows and scheduled dispatch.


## November 26 - Local dev preview for release checks

- Matched 207 files including all application files against the GitHub tree for `dev` at `75a038a9cf3b584e53b30a6fd009b46bfca7ef69`. Prepared the isolated snapshot `.worktrees/dev-local-yL3uys` with the existing ignored environment configuration. The release config points to the production Supabase project. The remote copy of the handoff was outside the runtime snapshot. Updated the root `HANDOFF.md`.
- Local TypeScript passed on the dev snapshot. Hosted TypeScript, build, and unit results are recorded above. Next.js reported ready on port 3010, but Brave timed out on localhost and 127.0.0.1. A direct loopback probe failed with EACCES in the managed terminal. Port 3000 opened HoldMeToIt in Brave. Stopped the failed preview attempts.
- Local preview verification is TODO. Use normal Windows PowerShell to start the prepared snapshot on port 3010, then verify the login screen and signed-in target flows. Use a controlled account for writes. Installed device checks are still TODO.


## November 26 - Production migration instructions

- Operator reported all five schema checks returned true after applying `20261204_punishment_deadlines.sql`. Production migration and schema readback are DONE based on the operator report. Post-migration rollout-flag comparison is TODO. Expect the saved activation timestamp and flag values true, false, false in the listed order. If either reviewed Metastrike switch now reads true, pause the release and inspect the rollout state before making changes.

- Operator supplied the rollout readback. `activated_at` is `2026-11-25 10:18:26.287602+00`, `screens_visible` is true, and `reviewed_metastrikes_required` and `metastrike_requests_open` are false. Use these values for the post-migration comparison. This was the preflight flag reference.

- Operator preflight returned both staff migration markers present and all three deadline markers absent. The pending production migration is `20261204_punishment_deadlines.sql`. These were the pre-migration schema results.

- Provided SQL Editor steps for the production operator. Check the project and restore point, capture the rollout flags, and use the installed column, view, and RPC signatures to identify pending work when CLI migration history is unavailable.
- Verified the read-only catalog query in disposable PostgreSQL with the migration history table absent, both release migrations absent, staff migration markers present, and both phases present. The rollout flag readback stayed identical. Application verification remains the hosted result recorded above.
- Apply any pending prerequisite first, then `20261203_staff_strikes_and_profile_history.sql` if absent and `20261204_punishment_deadlines.sql` if absent. If a migration's markers are mixed, reconcile its live definitions before applying anything. Rerun the query and confirm the flags match the preflight. The migration instructions are DONE. Updated `HANDOFF.md` only.


## November 26 - Dev to main release readiness

- All four UI phases and the punishment deadline and Metastrike rollover changes are merged to `dev` in PRs #123–#127. GitHub reports 33 commits on the dev side and 17 on the main side. The current main tree matches the merge base exactly, so the main-side history adds no file changes to reconcile. No open PR targets `main`.
- The exact dev push passed hosted TypeScript, the build, unit tests and the Vercel preview check. The final Phase 4 head has the same tree and passed [disposable Supabase dispatcher integration](https://github.com/KrishJdev/Z-Catchers/actions/runs/45859348018) and [Chromium interaction checks](https://github.com/KrishJdev/Z-Catchers/actions/runs/45860071429). The old PR #123 repeated-time thread is outdated and the current source retains future Luxon offset candidates.
- The production Supabase migration state and installed iOS and Android PWA checks remain unverified. `20261204_punishment_deadlines.sql` is the only new migration in the branch comparison. The previous release handoff still lacks production readback for `20261203_staff_strikes_and_profile_history.sql`.
- Updated `HANDOFF.md` only. Verified the production checkpoint `checkpoint/pre-ui-overhaul-main-2026-11-26` at the current main commit.

| Milestone | Status | Next action |
| --- | --- | --- |
| Integrated release candidate and hosted CI | DONE | Use the verified dev commit as the release PR head if it is still current. |
| Production migration and schema readback | DONE | Operator applied `20261204_punishment_deadlines.sql` and reported all five catalog markers present. |
| Production rollout flag readback | TODO | Compare the four values against the preflight baseline before merging. |
| Installed PWA verification | TODO | In the dev preview, verify safe areas, resume, wake-time keyboard behavior and sheet dismissal on installed iOS and Android. |
| Promotion to main | IN PROGRESS | [PR #128](https://github.com/KrishJdev/Z-Catchers/pull/128) is open. Verify its checks, compare rollout flags, and finish the device checks before merging. Smoke-test owner and member flows and scheduled dispatch after deployment. |


## November 26 - Phase 4 CodeRabbit follow-up

- Applied the review findings to [PR #127](https://github.com/KrishJdev/Z-Catchers/pull/127). Profiles opened by ID load the target's calendar month and authoritative sleep status. Explicit navigation survives late responses. The sleep engine supplies the local date and month.
- The selected-night inspector takes focus after a delayed read and clears pending focus on tab changes and close. Wake saves refresh the month currently on screen, and a failed refresh offers a history-only retry. Calendar controls meet the 44 px touch target at 320 px. Account settings shows both pending times when available.
- Updated `src/components/SleepCalendarModal.tsx`, `src/components/MyScheduleModal.tsx`, `src/app/api/members/sleep-history/route.ts`, and `src/lib/sleepEngine.ts`. Extended `scripts/test-member-profile-and-overflow-fix.mjs`, `scripts/test-profile-and-schedule-tab.mjs`, and `scripts/test-sleep-history-and-wakeup.mjs`. Updated the local `HANDOFF.md`.
- Local `npx tsc --noEmit --incremental false` and focused suites passed. Hosted TypeScript, the build, and all 56 `npm run test:unit` suites passed. [CI](https://github.com/KrishJdev/Z-Catchers/actions/runs/45859347858)
- Chromium verified 320 px controls in touch and desktop modes, late timezone resolution, explicit month selection, delayed focus, focus cancellation, history-only retry, and month changes during saves. [Browser verification](https://github.com/KrishJdev/Z-Catchers/actions/runs/45860071429)
- Dispatcher integration passed with disposable Supabase, HTTP, and push fixtures. [Dispatcher integration](https://github.com/KrishJdev/Z-Catchers/actions/runs/45859348018)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 4 review fixes | DONE | Review commit `e660287` in PR #127. |
| Phase 4 release checks | TODO | Verify the installed PWA interactions listed in the Phase 4 release handoff before production rollout. |

## November 26 - UI/UX Phase 4 profiles and My Sleep

- Added a compact member identity header with live local time, sleep status, Open journal, and the star action. My Sleep starts with the resolved Tonight schedule and has Calendar, Schedule, and Punishments views.
- Moved the month selector above the dates and the selected-night inspector directly below the grid on phones and beside it from 1024 px. Date selection brings focus to the inspector. Sleep, strike, Metastrike, today, and selection markers have distinct accessible states. The private request opens on the selected cycle and recorded history retains its own retry.
- Added the account identity and pending schedule status to Account settings. Clarified the monthly progress, open assignments with deadlines, and completed history in Punishments.
- Updated `src/components/SleepCalendarModal.tsx`, `MyScheduleModal.tsx`, `StrikeHistory.tsx`, `PunishmentList.tsx`, and `Header.tsx`. Extended `scripts/test-member-profile-and-overflow-fix.mjs`, `test-profile-and-schedule-tab.mjs`, `test-private-strike-history.mjs`, `test-punishment-screens.mjs`, `test-sleep-history-and-wakeup.mjs`, `test-logout-flow.mjs`, and `test-ui-normalization-and-button-wrapping.mjs`. Updated `DESIGN_SYSTEM.md` and `HANDOFF.md`.
- Local `npx tsc --noEmit --incremental false` and the focused screen suites passed. Local `npm run test:unit` passed 54 of 56 suites, with the two existing loopback database fixtures returning HTTP 503. Hosted CI passed `npx tsc --noEmit`, `npm run build`, and all 56 `npm run test:unit` suites. [Hosted CI](https://github.com/KrishJdev/Z-Catchers/actions/runs/45856210656)
- Seeded Chromium passed at 360, 390, 430, 768, 1024, and 1440 px. It covered roster entry points and the Mod drawer, keyboard focus, journal and star controls, shared and private history, month navigation and read retries, wake edit recovery, Metastrike date selection, pending schedule status, and an open punishment earned the previous month. [Browser run](https://github.com/KrishJdev/Z-Catchers/actions/runs/45857434712) · [390 px and 1440 px screenshots](https://github.com/KrishJdev/Z-Catchers/actions/runs/45857434712/artifacts/15136760974)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 4 profiles and My Sleep | DONE | Review [PR #127](https://github.com/KrishJdev/Z-Catchers/pull/127) into `dev`. |
| Installed PWA checks and release review | TODO | In the preview, verify safe areas, resume, the wake-time keyboard, and sheet close on installed iOS and Android. Then follow the existing `dev` to `main` release flow. |

## November 26 - Pre-overhaul rollback checkpoints

- Created and verified two GitHub checkpoint branches before the UI overhaul merge. `checkpoint/pre-ui-overhaul-dev-2026-11-26` points to `2d270611128342aa22fc463e540ce2a0ddfd3d67`. `checkpoint/pre-ui-overhaul-main-2026-11-26` points to `a0cb0f9dbc495903591a30de598dc9f0976fca86`.
- After creation, GitHub reported matching tips on `dev` and `main` and confirmed [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124) was still open. The only local file updated was `HANDOFF.md`. Local checkout was `krish` at `ffff740`.

| Milestone | Status | Next action |
| --- | --- | --- |
| Pre-overhaul checkpoints for `dev` and `main` | DONE | Keep both `checkpoint/pre-ui-overhaul-*` branches during merged-branch cleanup. Compare against the relevant checkpoint if a rollback is needed. |
| UI/UX Phase 1 integration | TODO | Review and merge [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124), then start the member card phase from the updated `dev`. |

## November 26 - UI/UX Phase 1 implementation

- Implemented the roster intro, All / Starred filter, four bucket disclosures, shared phone footer, and desktop check-in panel in [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124).
- Fixed disclosure restoration after the hosted fixture reproduced a lost preference on immediate reload. The toggle now writes the preference directly.
- The 390 px seeded fixture moved the first overdue card approximately 120 px higher. The 1440 px comparison and the 390 px screenshots are in the [browser artifact](https://github.com/KrishJdev/Z-Catchers/actions/runs/45814203912/artifacts/15114965771).
- Updated `src/app/page.tsx`, `src/app/globals.css`, `src/components/StatusBucket.tsx`, `src/components/Header.tsx`, `src/components/BottomNav.tsx`, and `src/components/PinnedSelfActionBar.tsx`. Extended the pinned action, bucket folding, mobile touch, and PWA phone robustness suites. Included the UI/UX plan and updated `DESIGN_SYSTEM.md` and `HANDOFF.md`.
- Local TypeScript and targeted tests passed. The full local run passed 54 of 56 on both the baseline and feature checkouts. Two HTTP fixtures returned 503. GitHub CI passed TypeScript, the production build, and all 56 unit suites on the updated Phase 1 implementation. [CI](https://github.com/KrishJdev/Z-Catchers/actions/runs/45813387332)

| Milestone | Status | Next action |
| --- | --- | --- |
| Phase 1 roster dashboard and navigation implementation | DONE | Review [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124). |
| Phase 1 hosted verification | DONE | Chromium passed at 360, 390, 430, 768, 1024, and 1440 px. It covered overflow, simulated safe-area clearance, reload persistence, check-in, wake and undo, manual wake error and retry while resizing, active navigation, and cached roster retry. [Browser checks](https://github.com/KrishJdev/Z-Catchers/actions/runs/45814203912) |
| Installed PWA verification | TODO | Verify safe areas, resume, keyboard, and sheet close behavior on installed iOS and Android before the combined release. |
| Phase 2 member cards | TODO | After Phase 1 merges, use `codex/ui-2-member-cards` from current `origin/dev` and apply Phase 2's card action hierarchy. |

## November 26 — Branch maintenance

- Fast-forwarded GitHub `krish` from `82104ed` to `2d27061` and verified it matches `dev`. Deleted `codex/punishment-deadlines` on GitHub before the request switched to CLI only. Verified that the eight remaining GitHub feature branch tips are ancestors of `dev`.
- The CLI could not connect to GitHub. The local `.git` directory rejected writes, and the local feature branches are checked out in linked worktrees. The four unpublished commits on local `krish` and existing working edits are preserved. Updated only `HANDOFF.md`.
- Retried with the saved `KrishJdev` GitHub CLI account. Both `github.com` and `api.github.com` failed DNS lookup, so the CLI could not validate the login or delete branches. Verified on GitHub that eight merged feature branches remain and `krish` still matches `dev` at `2d27061`. Local HEAD and the recorded application checks are unchanged.
- DNS diagnosis in the managed terminal resolved `localhost`, failed for `github.com`, `api.github.com`, and `microsoft.com`, and returned `Access is denied` from `Resolve-DnsName`. GitHub still reports eight feature branches and matching `krish` and `dev`. Use a CLI session with outbound network access before retrying the cleanup.
- The operator verified `github.com` resolves in regular Windows PowerShell. Rechecked that all eight GitHub feature tips are ancestors of `dev`. The CLI cleanup can run from regular PowerShell using the saved GitHub CLI account and an atomic deletion push guarded against changes to the verified branch tips.

| Milestone | Status | Next action |
| --- | --- | --- |
| GitHub `krish` sync | DONE | Verified `krish` and `dev` at `2d27061`. |
| GitHub merged feature branch cleanup | IN PROGRESS | With GitHub CLI access, fetch current refs and reverify the eight remaining feature branch tips against `origin/dev` before deleting them. Exclude `dev`, `main`, and `krish`. |
| Local branch sync and cleanup | TODO | With a writable `.git` directory, preserve the dirty worktree and four unpublished commits, integrate current `origin/dev`, then detach merged feature worktrees at their existing commits before deleting their branch refs. |


## November 26 · Mobile PWA and desktop visual review

- Reviewed the live signed-in roster, member profile, My Sleep, account settings, and moderator roster at 390 px phone width and at desktop widths. Cross-checked the newer UI source on `origin/dev` at `24a2e54`. Phone checks used a browser viewport. Standalone iOS and Android installs were outside this review.
- Prioritized a shorter roster header, compact state-specific cards, and a single fixed check-in and navigation area. The staff roster needs a compact searchable list with a focused member detail view. My Sleep and member profiles need clearer identity, shorter tabs, and a calendar visible earlier.
- Updated `HANDOFF.md` only. The audit used read-only production views.
- Created [the phased UI/UX implementation plan](UI_UX_IMPLEMENTATION_PLAN.md) and updated `HANDOFF.md`. Each phase has its own branch from current `origin/dev`, a separate PR into `dev`, and phone and desktop acceptance checks. Application checks above are from the preceding review.

| Milestone | Status | Next action |
| --- | --- | --- |
| Mobile PWA and desktop visual review | DONE | Prioritized changes to the roster, cards, moderator drawer, profiles, and My Sleep. |
| Phased UI/UX plan | DONE | [Workflow and acceptance checks](UI_UX_IMPLEMENTATION_PLAN.md) |
| Phase 1 · Roster dashboard and navigation | DONE | Implementation and review are tracked in [PR #124](https://github.com/KrishJdev/Z-Catchers/pull/124). |
| Phase 2 · Member cards | TODO | Start `codex/ui-2-member-cards` after Phase 1 merges. Define the time, status, and action hierarchy for each card state. |
| Phase 3 · Moderator drawer | TODO | Start `codex/ui-3-moderator-drawer` after Phase 2 merges. Create the compact staff roster, member detail, and approval comparison. |
| Phase 4 · Profiles and My Sleep | TODO | Start `codex/ui-4-profiles-my-sleep` after Phase 3 merges. Give member profiles, calendars, and account settings distinct layouts. |

## Release PR #122

- Opened [PR #122](https://github.com/KrishJdev/Z-Catchers/pull/122) from `dev` at `24a2e54` into `main` at `e910312`. It promotes the roster strike edits and shared profile calendars from PR #121. GitHub reports the branches are mergeable.
- The source PR passed TypeScript, all 55 unit suites, the production build, the desktop and mobile browser fixtures, and the disposable Supabase smoke test. Release checks were queued when the PR opened. [Release checks](https://github.com/KrishJdev/Z-Catchers/pull/122/checks)
- Updated this local `HANDOFF.md` to record the release PR.
- Confirmed `20261203_staff_strikes_and_profile_history.sql` is the only new migration in PR #122. Verified the operator's before-and-after readback in disposable PostgreSQL. The production SQL Editor run and readback are pending. The last recorded live state has Punishments active and visible and both reviewed Metastrike switches off.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Roster strike edits and shared calendars in `dev` | DONE | PR #121 merged at `24a2e54`. |
| Release PR and hosted verification | IN PROGRESS | PR #122 is open and release checks have started. |
| Production migration and deployment verification | TODO | Verify the recovery point, apply pending migrations through `20261203_staff_strikes_and_profile_history.sql` before deployment, compare rollout flags, and verify the staff and member flows. |

Follow the release checklist for migration order and controlled Owner, Moderator, and Member checks. [Strike editing and shared calendars release](https://github.com/KrishJdev/Z-Catchers/blob/dev/PUNISHMENTS_RELEASE_CHECKLIST.md#release-strike-editing-and-shared-calendars)

## Punishment deadline review on PR #123

- Validate deadline offset hours and minutes before calling the RPC. Require an explicit offset when both occurrences of a repeated local time are in the future and use the remaining occurrence when only one is available. Centralize deadline display and timing in the sleep engine.
- Use fixed GMT offsets consistently for staff and member deadline displays, default deadlines, and progress months. Refund older Metastrike replacements to the recorded charge month, using the pass date and then the legacy timestamp when necessary.
- Document the accepted deadline format and wait for the deadline-aware RPC in the disposable PostgREST smoke test using a null task ID.
- The first hosted smoke run hit `PGRST202` in the earlier shared strike-history fixture. Added a schema reload and a read-only RPC readiness check to `scripts/test-dispatcher-ci.mjs` before that fixture.
- Updated `BACKEND_TZ_PWA_SPEC.md`, `src/app/api/mod/punishments/route.ts`, `src/components/ModeratorPunishmentQueue.tsx`, `src/components/PunishmentList.tsx`, `src/lib/sleepEngine.ts`, `supabase/migrations/20261204_punishment_deadlines.sql`, and `supabase/schema.sql`. Updated `scripts/test-dispatcher-ci.mjs`, `scripts/test-punishment-deadline-rollover.mjs`, `scripts/test-punishment-screens.mjs`, `scripts/test-punishment-task-apis.mjs`, and this handoff.

| Milestone | Status | Next action |
| --- | --- | --- |
| CodeRabbit deadline and rollover fixes | DONE | Review commit `795ec59` on PR #123. |
| Hosted build and PostgREST verification | IN PROGRESS | Verify the standard unit run and the deadline assignment, extension, and completion smoke test. |
| Release verification | TODO | Follow the Punishments release checklist to apply migration `20261204_punishment_deadlines.sql` before deployment and verify the staff editor and member task list on phone and desktop. |

## Roster strike edits and shared calendars

- The Owner and eligible Moderators can add or remove dated strikes through **Mod Panel → Roster → Edit strikes** while punishments are closed. Inactive-rollout corrections preserve the legacy counter balance across retries, and a dated removal prevents the legacy dispatcher from reissuing that nightly strike. The live rollout and task cutover stay pending.
- Every signed-in Discord member can view dated strikes and Metastrikes on other active members’ calendars. Shared responses include available timestamps and event status. Reasons, request decisions, internal source IDs, replacement deadlines, and punishment details stay private.
- Added `supabase/migrations/20261203_staff_strikes_and_profile_history.sql` and mirrored it in `supabase/schema.sql`. Updated `src/app/api/members/strikes/route.ts`, `src/components/ModDrawer.tsx`, `src/components/ModeratorStrikeReview.tsx`, `src/components/SleepCalendarModal.tsx`, and `src/components/StrikeHistory.tsx`.
- Extended `scripts/test-moderation-live-roles.mjs`, `scripts/test-private-strike-history.mjs`, and `scripts/test-dispatcher-ci.mjs`. Updated `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PROJECT_SPEC.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and `HANDOFF.md`.
- Addressed the CodeRabbit findings. `src/components/ModDrawer.tsx` and `src/components/ModeratorStrikeReview.tsx` now refresh the drawer from the server after a save and discard superseded roster reads. `supabase/migrations/20261203_staff_strikes_and_profile_history.sql` and `supabase/schema.sql` use the effective timezone for dated corrections and rollover, allow pass-only edits above three strikes, and reverse nightly strikes in their legacy charge month. Older rows use the recorded issuance timestamp and timezone when available. `src/lib/db.ts` and `src/lib/strikes.ts` keep the charge month internal.
- Added automated coverage in `scripts/test-moderation-live-roles.mjs` for the pending timezone boundary, cross-month charges, retries and pass adjustment validation. Clarified the Owner and Moderator permissions in `PUNISHMENTS_RELEASE_CHECKLIST.md` and updated this handoff.
- The second review added a GET-only roster refresh retry in `src/components/ModDrawer.tsx` and a reconciliation warning in `src/components/ModeratorStrikeReview.tsx`. The migration and schema now refund the stored month, flag unknown charge months in the audit and staff response, preserve receipts after a timezone change, and project active balances using the clock after the member lock. Expanded `scripts/test-moderation-live-roles.mjs` and documented the exact request replay in `PUNISHMENTS_RELEASE_CHECKLIST.md`.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Strike corrections with punishment screens closed | DONE | Role, retry, counter, dispatcher and task-gate assertions plus desktop and mobile browser fixtures. |
| Shared profile strike and Metastrike calendars | DONE | Regular member browser flows and monthly access, event, redaction and legacy fixtures. |
| CodeRabbit fixes for PR #121 | DONE | `c46b664` and `c63c890`, PostgreSQL regressions and Edge fixtures for response ordering, GET-only retries and reconciliation warnings. |
| Integration into `dev` and production release | IN PROGRESS | [PR #121](https://github.com/KrishJdev/Z-Catchers/pull/121) is open. Migration and deployment verification remain for release. |
| Production punishment cutover | TODO | Deferred at the owner's request. |

## Roster strike permissions

- **Review strikes** is available to the Owner on every roster row, including their own. Moderators can correct strikes on other profiles, including other Moderators and the Owner. The server rejects a Moderator's own review and correction requests. Dated corrections continue to use the existing source and audit history.
- Added `supabase/migrations/20261202_roster_strike_permissions.sql` and mirrored it in `supabase/schema.sql`. Updated `src/app/api/mod/route.ts`, `src/components/ModDrawer.tsx` and `src/lib/db.ts` for the per-row permission.
- Updated `scripts/test-moderation-live-roles.mjs` for permission and live role checks, `scripts/test-dispatcher-ci.mjs` for PostgreSQL coverage including reciprocal Moderator corrections, and `scripts/test-reviewed-metastrikes.mjs` to verify its migration within the expanded schema. The fixture-based Edge browser checks exercised roster visibility, strike addition and strike removal for both roles at 390px and 1440px.
- The initial [Supabase rehearsal](https://github.com/KrishJdev/Z-Catchers/actions/runs/45344958341) passed. The review follow-up fixes the lock order for corrections during a Moderator promotion and adds a PostgreSQL regression for the race. [Review finding](https://github.com/KrishJdev/Z-Catchers/pull/119#discussion_r4676607464)
- Updated `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PUNISHMENTS_IMPLEMENTATION_PLAN.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md` and `HANDOFF.md`.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Roster strike permissions and local verification | DONE | Implementation `82020ec` and lock-order follow-up `9dc20f0`. |
| Integration into `dev` | DONE | [PR #119](https://github.com/KrishJdev/Z-Catchers/pull/119) merged at `8825238`. |
| Production release | TODO | Apply the ordered migrations and release through `dev` → `main`. |

Check the hosted results on PR #121. Follow the separate application release and migration order, then verify the Owner's own row and a Moderator's other and own rows with controlled Discord accounts. [Release checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#release-strike-editing-and-shared-calendars)

## Punishments Phase 6 reviewed Metastrike release

- Updated `scripts/test-dispatcher-ci.mjs` to apply `20261201_reviewed_metastrikes.sql` after the fixture dispatcher, instant pass and punishment flows. The rehearsal compares the upgrade's pass balances and assigned and completed task records, then exercises signed requests, the old-client fence, a completion hold, cross-month charges, retries, and the calendar history for a replaced strike.
- The first hosted run and [CodeRabbit finding](https://github.com/KrishJdev/Z-Catchers/pull/118#discussion_r4672708007) identified the reused assignment, which the November recovery rehearsal had already completed. Commit `3238532` creates a separate unfinished legacy task and preserves completed history. The [hosted Supabase rehearsal](https://github.com/KrishJdev/Z-Catchers/actions/runs/45276927638) passed with that fix.
- The recovery rehearsal pauses intake, hides the punishment screens, checks that the dispatcher and review still work, and restores visibility and intake after the ledger audit. The fixture includes requests already accepted on earlier cycle dates for deterministic past and cross-month reviews.
- Updated `PUNISHMENTS_RELEASE_CHECKLIST.md` with migration order, the guarded switch, controlled live checks and recovery SQL. Updated `HANDOFF.md` with branch, verification and release state. Phase 6 adds no migration after the Phase 4 reviewed Metastrike migration.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 6 rehearsal and operator checklist | DONE | Verified on `3238532` by the hosted build and tests and the disposable Supabase rehearsal. |
| Phase 6 integration | DONE | [PR #118](https://github.com/KrishJdev/Z-Catchers/pull/118) merged into `dev` at `a52e075`. |
| Reviewed Metastrike production cutover | TODO | Separate `dev` → `main` release, usable restore point, verified active and visible ledger, approved cutover and live member, staff, PWA and dispatcher checks. |

After the Phase 6 PR merges, follow the [reviewed release checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#reviewed-metastrike-release) for migration and application order. Use the verified November recovery first if the live ledger is inactive or hidden. After the separately authorized cutover, record the deployment commit, UTC switch time, controlled approvals, scheduler results and zero-row ledger audits. This integration work left the production deployment and flags untouched.

## Punishments Phase 5 Metastrike request and review screens

- Members open **Request Metastrike** from their own card or My Sleep. The date picker labels unavailable cycles, shows the selected month's used, reserved and remaining slots, and validates the reason inline. My Sleep lists private monthly requests and decisions and allows withdrawal while pending.
- **Mod Panel → Metastrikes** shows the scoped pending count, oldest-first requests and recent decisions. Approval uses the reviewed nightly source. Decline requires an explanation. The roster and monthly calendar refresh after decisions. Task lists display assignment and completion holds, and the staff queue keeps assigned instructions visible and editable during a hold.
- Shared roster responses and stored roster snapshots omit Metastrike reasons. Shared cards use the generic protection label. The service worker cache revision refreshes the app shell.
- Local desktop and 320 px Edge checks used signed sessions, the app's API routes and a disposable PostgreSQL ledger. They covered past approval, calendar replacement, canceled task eligibility, saved instructions during a hold, withdrawal, conflicting review, full quota, expired session and shared-view privacy. The mobile browser ran with the service worker active. The physical phone install check remains open.
- Added `src/components/MemberMetastrikeHistory.tsx`, `src/components/ModeratorMetastrikeQueue.tsx`, `src/lib/metastrikeScreens.ts` and `src/lib/rosterPrivacy.ts`.
- Updated `src/app/page.tsx`, `src/app/api/members/route.ts`, `src/components/MemberCard.tsx`, `src/components/MetastrikeModal.tsx`, `src/components/ModDrawer.tsx`, `src/components/ModeratorPunishmentQueue.tsx`, `src/components/PunishmentList.tsx`, `src/components/SleepCalendarModal.tsx`, `src/components/StrikeHistory.tsx`, `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/cronDispatcher.ts`, `src/lib/discordWebhook.ts` and `public/sw.js`.
- Updated `scripts/test-metastrike-overflow-fix.mjs`, `scripts/test-phase1-pwa-push.mjs`, `scripts/test-private-strike-history.mjs`, `scripts/test-punishment-screens.mjs`, `scripts/test-ui-normalization-and-button-wrapping.mjs`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md` and this handoff.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 4 integration | DONE | [PR #116](https://github.com/KrishJdev/Z-Catchers/pull/116) merged into `dev` at `cbeb275`. |
| Phase 5 request and review screens | DONE | Implementation in `44b2204` with desktop and phone-width browser verification on a disposable ledger. |
| Phase 5 integration | DONE | [PR #117](https://github.com/KrishJdev/Z-Catchers/pull/117) merged into `dev` at `a64a9bf` with hosted checks passing. |
| Phase 5 physical phone preview | TODO | Verify the installed PWA on a phone. |

## Punishments Phase 4 reviewed Metastrike transactions

- Linked members can read their private monthly requests and seven-cycle submission window, submit a dated request with a reason, and withdraw a pending request. Staff can review the scoped pending queue and decision history. PostgreSQL rechecks the live role, pending state, strike source and reservation before applying a decision.
- Submitting reserves a slot in the selected month. Approval charges that slot. Approval can protect a future cycle or replace the recorded nightly strike, even after the submission window closes. A confirmed no-strike cycle closes without charge. The existing history trigger preserves the original strike, the reconciler cancels ineligible open tasks, and completed history remains visible. Audited reversals credit the selected cycle's month.
- The reviewed-mode assignment guard accounts for pending requests and remaining quota. Around day rollover it conservatively includes the possible previous-night anchor on the fourth local date. The existing task write rejects assignment or completion during an applicable hold, and a held assignment retains its saved instructions.
- Read-only production verification on November 24 returned `activated_at = NULL` and `screens_visible = false`. Local verification used a disposable active ledger, and production still requires the recovery checklist. The migration defaults both reviewed-flow switches to false. Owner intake requires the authorized operator procedure in the release checklist.
- Added `supabase/migrations/20261201_reviewed_metastrikes.sql`, `src/lib/metastrikes.ts`, `src/app/api/members/strikes/metastrike/requests/route.ts`, `src/app/api/mod/metastrikes/route.ts` and `scripts/test-reviewed-metastrikes.mjs`. Updated `supabase/schema.sql`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, `.github/workflows/dispatcher-smoke.yml`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-private-strike-history.mjs`, `scripts/run-tests.mjs` and this handoff. The hosted fixture uses a Discord ID distinct from the November rollover fixtures.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 3 private strike history integration | DONE | [PR #115](https://github.com/KrishJdev/Z-Catchers/pull/115) merged into `dev` at `4faa676`. |
| Phase 4 reviewed Metastrike transactions | DONE | Implemented in `2ad1f88` and verified on a disposable ledger. |
| Phase 4 integration | DONE | [PR #116](https://github.com/KrishJdev/Z-Catchers/pull/116) merged into `dev` at `cbeb275` after the hosted checks passed. |

## Punishments Phase 3 private strike history

- My Sleep shows a separate strike marker, a monthly list, and day details with known issuance times, source, counting status and later changes. The November 30 sleep-cycle date stays in November even when the strike is issued on December 1. Older rows can explicitly show that issuance time is unavailable.
- The monthly read at `GET /api/members/strikes?month=YYYY-MM` rechecks the active Discord link in the database and sends private, no-store responses. The nightly trigger captures issuance and changes alongside both writer versions. The history uses live verified strike eligibility and dated corrections. The shared calendar keeps its sleep statuses. The production rollout awaits its separate release.
- Edge exercised the month list and day inspector, a standalone history retry, a late night without a strike, timezone labels, a replacement after roster refresh, and the shared calendar. Automated coverage exercised the additive migration and retry, real writer transitions, owner scope, rollback, and removal. The hosted smoke also exercises the migration on disposable Supabase and checks history after an overlapping writer retry.
- Added `src/components/StrikeHistory.tsx`, `supabase/migrations/20261130_private_strike_history.sql`, and `scripts/test-private-strike-history.mjs`. Updated `src/components/SleepCalendarModal.tsx`, `src/app/api/members/strikes/route.ts`, `src/app/api/members/sleep-history/route.ts`, `supabase/schema.sql`, `.github/workflows/dispatcher-smoke.yml`, `scripts/test-dispatcher-ci.mjs`, `scripts/run-tests.mjs`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and this handoff.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 3 private strike history | DONE | Implementation in `ec2b19f`, 54 local suites, TypeScript, build, and desktop and mobile browser fixtures. |
| Phase 3 integration | DONE | [PR #115](https://github.com/KrishJdev/Z-Catchers/pull/115) merged into `dev`. |

## Punishments Phase 2 dated staff corrections

- Mod Panel → Roster → Review strikes opens a member's dated sources by local month, including profiles with zero tasks. Additions require the cycle date and reason. Removals select the source and audit the actor, reason and original nightly snapshot when applicable.
- The roster correction RPC locks rollout, actor and target and reuses the existing reconciler. Exact retries reuse the correction ID. Corrections earn, cancel and reopen thresholds while preserving completed tasks. The roster and punishment queue refresh from the updated ledger. An open My Sleep punishment tab reloads its private summary when the existing roster sync delivers revised totals. Owner-only Metastrike balance and reversal controls remain available.
- The disposable PGlite route suite verified role and source checks, corrections with zero tasks, exact retries, and task history. Edge at 320 px and 1280 px verified month navigation, closed and retryable reads, a lost correction response, source removal, queue refresh, and an open My Sleep refresh with fixtures. The hosted dispatcher smoke exercises an overlapping exact retry in PostgreSQL and the task cancellation and reopening HTTP flow.
- Added `src/components/ModeratorStrikeReview.tsx` and `supabase/migrations/20261129_staff_strike_corrections.sql`. Updated `src/app/api/mod/route.ts`, `src/components/ModDrawer.tsx`, `src/components/SleepCalendarModal.tsx`, `src/lib/strikes.ts`, `supabase/schema.sql`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-strikes-system.mjs`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md`, and this handoff.
- The release checklist records the proposed Owner task exception. Release-owner approval and an independent authorized operator are required for the first such task. The Phase 2 review uses the existing production visibility gate and awaits the separate recovery and release steps.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 2 dated staff corrections | DONE | Implemented locally in `002e476` with verification in [PR #114](https://github.com/KrishJdev/Z-Catchers/pull/114). |
| Phase 2 integration | DONE | [PR #114](https://github.com/KrishJdev/Z-Catchers/pull/114) merged into `dev` at `8551589`. |

## Punishments Phase 1 diagnostics

- Member and moderator routes now return distinct closed-rollout and dependency codes with private, no-store responses. My Sleep and Mod Panel show closed, retryable, and empty states. The moderator queue can retry a failed page while keeping the tasks already loaded.
- The read-only operator audit uses each member's current and previous local-cycle months and reports missing tasks, ineligible open tasks, and missing or duplicate earned actions. The dispatcher reports an automatic strike write failure count to authenticated callers and logs the sanitized database error code.
- Edge passed the member and moderator flows at 320px and 1280px. The PGlite audit over 15 profiles and 450 nightly rows took 28.9 seconds, detected the four seeded findings across a local month boundary, and preserved the ledger. Tests verified that app roles cannot execute the audit.
- Changed `src/app/api/cron/dispatch-notifications/route.ts`, `src/app/api/members/punishments/route.ts`, `src/app/api/mod/punishments/route.ts`, `src/components/ModeratorPunishmentQueue.tsx`, `src/components/PunishmentList.tsx`, `src/lib/auth.ts`, `src/lib/cronDispatcher.ts`, `src/lib/db.ts`, `src/lib/punishments.ts`, `src/lib/strikes.ts` and `supabase/schema.sql`. Added `src/lib/punishmentAvailability.ts` and `supabase/migrations/20261128_punishment_diagnostics.sql`.
- Added `scripts/fixtures/rolling-punishment-audit.sql`. Updated `.github/workflows/dispatcher-smoke.yml`, `scripts/test-dispatch-recovery.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-moderation-live-roles.mjs`, `scripts/test-november-cutover.mjs`, `scripts/test-punishment-screens.mjs`, `scripts/test-punishment-task-apis.mjs`, `BACKEND_TZ_PWA_SPEC.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md` and this handoff.

| Milestone | Status | Evidence |
| --- | --- | --- |
| Phase 1 availability and restricted audit | DONE | Implementation, local verification and [PR #113](https://github.com/KrishJdev/Z-Catchers/pull/113). |
| Phase 1 integration | DONE | PR #113 merged into `dev` at `b6e573b`. |
| Production recovery and timed audit | IN PROGRESS | Restore point, approved live cutover and operator timing remain pending. |
| Phase 2 dated staff corrections | DONE | Implemented in [PR #114](https://github.com/KrishJdev/Z-Catchers/pull/114). |

## Punishments recovery Phase 0

- Verified Vercel production points to the inspected Supabase project and serves the role-only release at `3c0d55a`. The live database has one linked Owner and two linked Moderators. The guarded wake, ledger, November operator and live-role routines are present. Supabase returned an empty migration history, so the migration check used the installed database objects.
- The rollout is inactive and hidden, with zero tasks, actions or November pass archives. Read-only operator SQL completed the canonical preview in about 12 seconds and the audit in about 6 seconds. The preview counted 30 verified strikes across 15 profiles, eight used passes and seven expected Member tasks (four awaiting assignment and three pending at the snapshot). The audit returned seven `missing_task` rows.
- Two profiles differ from the legacy projection. Both show three legacy strikes, with two dated strikes for one profile and four for the other. Cross-checked stored nightly rows, pass replacements, sleep records and notification history for the discrepant or eligible profiles. Eleven late or missed sleep rows lacked a nightly strike. They need dated evidence of an eligible cutoff before an operator can use them for a correction. The exact snapshot is in the local shared Git directory as `punishments-recovery-operator.json`.
- The one-minute Cron job was active and Vault pointed to the production origin. Four consecutive recorded runs succeeded and each minute had a dispatcher-shaped HTTP 200 response with no reported errors. Some minutes had multiple matching responses. Correlate the response with the corresponding Vercel request during the live cutover.
- Supabase listed zero backups and no point-in-time recovery window. The activation, evidence import, seed and visibility switch await a restorable backup and live cutover approval.
- Added `PUNISHMENTS_IMPLEMENTATION_PLAN.md` and `PUNISHMENTS_FIX_PLAN.md` to the integration branch. Updated `AGENTS.md`, `AGENT_RULES.md`, `PUNISHMENTS_RELEASE_CHECKLIST.md` and this handoff. Expanded `scripts/fixtures/november-cutover-smoke.mjs` and `scripts/test-dispatcher-ci.mjs` for legacy-count mismatches, correction retries and role-only access before and after visibility.

| Phase 0 milestone | Status | Evidence |
| --- | --- | --- |
| Production preflight and read-only operator preview | DONE | Release, project, flags, scheduler, seven expected tasks and backup inventory checked. |
| Role-only disposable rehearsal | DONE | The [hosted Supabase run](https://github.com/KrishJdev/Z-Catchers/actions/runs/45073171639) verified the two seed passes, writer, visibility, and Owner and Moderator access. |
| Integration PR | DONE | [PR #112](https://github.com/KrishJdev/Z-Catchers/pull/112) merged into `dev` at `c2f2e65`. |
| Dated evidence review and live cutover | IN PROGRESS | A restricted snapshot exists. Confirm any additional dated evidence and a restorable backup before writing to production. |
| Phase 1 diagnostics | IN PROGRESS | Implemented and verified against disposable data in [PR #113](https://github.com/KrishJdev/Z-Catchers/pull/113). Live use depends on the recovered ledger. |

## 1. Executive Summary & Project Purpose

**Z Catchers** is a dual-experience application (lightweight mobile Progressive Web App on phones and expansive web dashboard on desktop) built for a cross-timezone Discord community. 

### The Problem Solved:
In an international Discord server with members spanning US, Europe, India, and Australia, members want to hold each other accountable for going to sleep on time. Because everyone is in different timezones, nobody knows when "11:30 PM" occurs for another person without mental math.

### The Core Loop:
1. **Self-Service / Onboarding (`/join`):** New members sign in with Discord to create a profile, set their local bedtime and provide their Discord Journal thread link. Returning members sign in with the Discord account linked to their profile.
2. **Dynamic Dashboard (`/`):** Community members open the app and see everyone's bedtime automatically converted into the **viewer's local timezone**, categorized into 4 live buckets:
   * 🚨 **Nag Now! (Bedtime Hit):** Within 0 to 60 minutes after their bedtime. Awake friends are prompted to open their Discord journal and nag them to sleep.
   * 🌙 **Winding Down:** Within 60 minutes before bedtime. Cozy wind-down state.
   * ☀️ **Wide Awake:** Daytime or well before wind-down.
   * 💤 **Asleep (Zzz):** Checked in early via Safe Button or sleeping past bedtime until explicit wake-up (with personal alerts muted during their 8-hour sleep shield window). Unchecked-in members transition directly to Wide Awake at scheduled wake time.
3. **Anti-Dodge Governance (48-Hour Cooldown):** Any self-service schedule change is queued for 48 hours. Authorized staff can edit eligible targets and approve reviewed pending changes early from the Mod Panel.
4. **Sleep Shield Guarantee & Early Check-In ("I'm In Bed" Safe Button):**
   * Members heading to bed early can tap `"I'm in Bed"` to safely silence outgoing community nag notifications and personal bedtime alarms for that night.
   * Awake members receive nag alerts to check on friends, but unchecked-in members remain eligible after bedtime. Open check-ins and completed cycles within the eight-hour quiet window suppress automated pushes.
5. **Sleep Consistency Streaks & Mascot Badges:** Consistent on-time bedtimes unlock celebratory Sleepy Fox milestone badges (Cozy Kit 🥉, Dream Fox 🥈, Night Guardian 🥇, Grand Slumber Fox 👑).
6. **Buddy Watchlist System:** Members can star their closest friends (`⭐`) to filter the den down to their core accountability circle.
7. **Automated Discord Channel Webhooks & Morning Slumber Digests:** Automated rich embeds dispatch directly into the community Discord channel at bedtime with sleep streaks, local times, and direct journal links, plus morning recap digests celebrating streak champions.
8. **"Nagged!" Community Assist Counter:** Live count of how many friends tapped into Discord to nag each sleeper tonight (`"👥 3 friends checked in tonight 🦊"`).
9. **Monthly Strikes & Metastrikes Accountability System:** Max 3 strikes and 3 excused passes per calendar month, 5-minute grace period, automatic missed-bedtime evaluation at +10 minutes, replacement before the next bedtime, and local monthly rollover.

---

## 2. Technology Stack & Architecture

| Layer | Technology | Details / Notes |
|---|---|---|
| **Framework** | Next.js 15 (App Router) + React 19 | Server & Client components, App directory structure |
| **Language** | TypeScript 5.7 (Strict mode) | Strict typing across all entities, calculations, and state machines |
| **Styling & Tokens** | Tailwind CSS 3.4 | Warm Dark low-blue-light palette (`#120F0D` night bg, `#1C1714` surface, `#F5EBE1` cream text) |
| **Icons** | Lucide React | Clean, minimalist icons matching dark aesthetic |
| **Timezone Math** | Luxon 3.5 | Strict IANA timezone math with DST resilience and midnight wrap-around support |
| **Database** | Supabase (PostgreSQL) | Managed tables: `members`, `push_subscriptions`, `notification_logs`, `nightly_strike_logs` |
| **Push Notifications** | Web Push API (`web-push` npm) | VAPID key pairs, multi-device support per member, service worker deep linking |
| **Discord Webhooks** | Discord Incoming Webhooks API | Rich embeds with Warm Dark color tokens, Sleep Shield notices, journal thread deep links |
| **Deployment & Cron** | Supabase Cron setup script, Vercel daily cron, GitHub Actions fallback | The one-minute Supabase job requires operator installation. The last inspected Actions run skipped dispatch. |
| **Issue Tracking** | Jira Software Cloud & GitHub | Project key `ZC`, two-way syncing and transition scripts |

---

## 3. Git Branching Model & Workflow

Per repository protocol established in `AGENT_RULES.md` and commit history:
* **Active Working Branch:** Follow [the repository branch protocol](AGENT_RULES.md#7-git--branching-protocol).
* **Target Integration Branch:** `dev`
  * Pull Requests opened from `krish` target `dev`.
* **Production Branch:** `main`
  * Merged from `dev` after QA.

---

## 4. Comprehensive Task Changelog

### November 25 · Restore punishments before PR #121

- The operator confirmed Punishments works. A read-only production check verified `screens_visible = true` with the existing activation timestamp and eight November tasks awaiting assignment. Both reviewed Metastrike switches are still off.
- [PR #121](https://github.com/KrishJdev/Z-Catchers/pull/121) at `417e5ab` is clean and mergeable into `dev`. Hosted build, Vercel preview and disposable Supabase checks passed. CodeRabbit posted open findings, including a legacy counter month issue in the inactive path and a stale roster count after overlapping saves. A production release needs the app migration and review follow-up. Updated `HANDOFF.md`.
- The operator reported clean Cron and scheduled HTTP results. A read-only check still shows eight November tasks awaiting assignment and screens closed. Once the two ledger audits return zero rows, run `show_verified_november_punishments()` and verify the staff queue and member view. Updated `HANDOFF.md`.
- Provided the read-only scheduled dispatcher check for the Supabase SQL Editor. Correlate three consecutive `zcatchers-dispatch` runs with Vercel requests and the pg_net HTTP responses. Require HTTP 200, `success: true`, empty `details.errors` and `strikeWriteFailures: 0`. Operator results and the visibility switch remain pending. Updated `HANDOFF.md`.
- The operator completed the seed batch. Read-only production checks show 16 November Metastrike balance archives for 16 profiles, eight November tasks awaiting assignment, and eight earned actions. Screens remain closed. The November and rolling audits and live dispatcher verification are the next operator checks before using the visibility function. Updated `HANDOFF.md`.
- Prepared a pasteable batch from the 16 operator-supplied seed statements, with a separate PostgreSQL transaction per profile. The first seed can be retried. The operator still needs to run the batch and verify both ledger audits and scheduled dispatch before opening screens. Updated `HANDOFF.md`.
- The first per-profile seed succeeded. A read-only production check showed one November punishment task, one November pass archive and 16 total profiles. Run the other 15 seed statements individually before the ledger audits. Updated `HANDOFF.md`.
- The operator activated the production ledger at `2026-11-25T10:18:26.287602Z`. A read-only confirmation found screens closed, zero November punishment tasks, zero November pass archives, and 16 member profiles. Seed one profile per transaction, check the November and rolling audits and dispatcher, and open the screens through the verified visibility function. Updated `HANDOFF.md`.
- Krish chose to skip the backup for this production cutover. The next step is the read-only November preview in the production Supabase SQL Editor, alongside migration and dispatcher verification. The Data API preview returned SQLSTATE `57014` again, and the ledger remains inactive with screens closed. PR #121 is still open and mergeable. Recorded this decision and read-only verification in `HANDOFF.md`.
- Rechecked the production database for the existing release at `e910312`. The ledger has no activation timestamp, both punishment screens and reviewed Metastrike intake are closed, and the punishment, action and November pass archive tables have zero matching rows.
- Confirmed [PR #121](https://github.com/KrishJdev/Z-Catchers/pull/121) is open into `dev`. The existing production release supports the [November cutover](https://github.com/KrishJdev/Z-Catchers/blob/e910312c4da6e2e6ba23c30be59804dcb6e317e6/PUNISHMENTS_RELEASE_CHECKLIST.md#apply-and-preview) before that PR merges.
- The next production step is verifying the restore point, installed migrations and Cron target, then saving the fresh SQL Editor preview and completing the dry run. Activation, per-member seeding, ledger audit, dispatcher verification and visibility remain pending. Production checks were read-only. Recorded this in `HANDOFF.md`. The header retains the verified checks for the current application commit.

### November 25 · Production punishments and profile calendar follow-up

- Confirmed PR #120 merged at `e910312`. Vercel reported a completed deployment for that commit, and the live site bundle contains the updated roster review and points to the checked Supabase project.
- Read-only production checks found `activated_at = NULL`, `screens_visible = false`, zero punishment tasks and actions, zero November pass archive rows, and both reviewed Metastrike switches off. The November preview through the Data API still returned SQLSTATE `57014`. The operator preview, restore point, exact installed migration inventory, and live dispatcher checks still need verification.
- The Punishments tab and the roster correction RPCs call the same visibility guard. The roster already has dated corrections for the Owner and Moderators in the released code. The visible plus and minus buttons adjust Metastrikes. Other profiles receive nightly status colors from sleep history, while the detailed month history is restricted to My Sleep by both the client and API.
- Recorded the diagnosis and implementation plan in `HANDOFF.md`. Production checks were read-only.

### November punishments and reviewed Metastrikes release

- Opened [PR #120](https://github.com/KrishJdev/Z-Catchers/pull/120) from `dev` at `8825238` into `main` at `3c0d55a`. The simulated merge was conflict-free and produced the `dev` tree. GitHub reported it mergeable. The [release build](https://github.com/KrishJdev/Z-Catchers/actions/runs/45347663527), Vercel preview and [Supabase smoke](https://github.com/KrishJdev/Z-Catchers/actions/runs/45347663557) passed.
- Added the pre-merge requirements to the PR. The last recorded production preflight found no backups or point-in-time recovery window and an empty migration-history table. The latest recorded rollout read showed activation unset and punishment screens hidden. The installed phone PWA check is still open.
- Verified the five ordered migration files against PR #120 and documented the operator preflight, migration-history reconciliation, and post-migration flag checks. The production migration status and restore point still need operator confirmation.
- The operator's SQL Editor screenshot shows that the migration-history table is absent and that the rollout table and November preview routine exist. The live-role lookup is outside the visible columns. Provided a read-only catalog check for the live-role prerequisite and the five release migration markers.
- The follow-up catalog result shows the `20261127` marker present and all five release markers absent. Once the operator confirms a restorable backup, the first pending file is `20261128_punishment_diagnostics.sql`. Provided the post-apply function and rollout-state check. Migration execution remains open.
- Provided the `20261129_staff_strike_corrections.sql` application and catalog checks, conditional on successful diagnostics verification. The operator has yet to report the post-apply result.
- Provided the `20261130_private_strike_history.sql` application and catalog checks for the history table, member read function, and capture trigger. Production application remains for the operator to verify.
- Provided the `20261201_reviewed_metastrikes.sql` application and catalog checks for the request table, member and staff functions, and both disabled review switches. The operator has yet to report the post-apply result.
- Provided the final `20261202_roster_strike_permissions.sql` application and verification of both changed routines and all four rollout fields. After the operator confirms the result, refresh the November preview and run the dispatcher dry run with the rollout still closed.
- Rechecked [PR #120](https://github.com/KrishJdev/Z-Catchers/pull/120) at `8825238` into `3c0d55a`. GitHub reports a clean merge and passing build, Vercel, and disposable Supabase checks. Production restore point, final schema check, refreshed preview, authenticated dispatcher dry run, and installed-phone preview still need operator confirmation before the release.
- Explained the final migration readback and the November preview fields, including dated evidence, earned thresholds, and the distinction between expected tasks and stored task records. The latest operator results are still pending.
- The operator reported that the release is ready to merge. Rechecked PR #120 as open and clean at the tested `8825238` head and `3c0d55a` base. Build, Vercel preview, and disposable Supabase smoke checks passed. The production merge is the next release action.
- Updated `HANDOFF.md` with the PR, verification, and production steps.

### Production punishment incident

- Confirmed the live Supabase rollout has `activated_at = NULL`, hidden screens, zero tasks, zero task actions and zero November pass archives. Verified that the public site's deployed bundle uses the checked database and that four recent dispatcher-shaped responses returned HTTP 200 with zero reported errors. The legacy strike writer is still active.
- Counted 27 dated November nightly strikes. Six members showing three strikes and one showing two have three dated strikes each. The expected starting backfill is seven tasks. One other profile shows two strikes with one dated source. The full Data API preview returned SQLSTATE `57014`. The operator preview, deadline and pass-balance verification remain open.
- Added [PUNISHMENTS_FIX_PLAN.md](PUNISHMENTS_FIX_PLAN.md) in `ef0e6e1` and updated `HANDOFF.md`. The production investigation used read-only queries. The next step is the canonical operator preview and dated discrepancy review before activation, seeding, audit and the checked visibility switch. The follow-up work covers error states, member-month staff corrections, and ongoing reconciliation checks.
- Expanded [PUNISHMENTS_FIX_PLAN.md](PUNISHMENTS_FIX_PLAN.md#3-add-strike-history-to-the-my-sleep-calendar) in `fcbfe14` and updated `HANDOFF.md`. The plan adds private strike history to My Sleep, with markers on the relevant sleep-cycle date, separate issuance timestamps, and the history of replacements and removals. The plan includes legacy data, access control and test coverage.
- Expanded [PUNISHMENTS_FIX_PLAN.md](PUNISHMENTS_FIX_PLAN.md#4-replace-instant-metastrikes-with-dated-requests) in `d177ab2` and updated `HANDOFF.md`. The Metastrike plan proposes three cycles back and ahead, a required reason, a Mod Drawer review queue, reservations in the selected month's quota, and atomic strike replacement and punishment reconciliation on approval. It covers pending-request holds, audit history, role restrictions and retirement of instant application.
- Added [PUNISHMENTS_IMPLEMENTATION_PLAN.md](PUNISHMENTS_IMPLEMENTATION_PLAN.md) and linked it from `PUNISHMENTS_FIX_PLAN.md` in `ffff740`. Updated `AGENTS.md` and `AGENT_RULES.md` to require one feature branch and one PR into `dev` for each phase. The new plan covers recovery, audit and errors, dated corrections, strike history, Metastrike transactions, review screens and release. Verified the plan links and anchors and updated `HANDOFF.md`.

### Moderation production readiness and Owner identity

- Confirmed all five moderation phases are on `dev`. Phase 4 CI, preview and disposable Supabase smoke passed, and the PR records an isolated installed Edge PWA upgrade rehearsal. [Post-merge CI](https://github.com/KrishJdev/Z-Catchers/actions/runs/45028586376) passed on `27f2323`. A simulated `dev` → `main` merge produced the same tree as `dev` without conflicts.
- Confirmed the private prepared bootstrap uses the member UUID and Discord ID from the verified operator record and an empty moderator carryover list. The bootstrap grants the existing linked profile the sole Owner role. Production bootstrap and live sign-in still need cutover verification.
- Updated `HANDOFF.md` with the release and Owner status.
- Rechecked the manual cutover steps for opening the release PR. Confirm Vercel can block legacy staff access on the public production domain and direct deployment URLs before running the bootstrap. Vercel's [All Deployments protection](https://vercel.com/changelog/protect-production-deployments-for-free-on-every-plan) can cover the full site during the change. Use the same verified Discord account for the live Owner check.
- Opened [release PR #110](https://github.com/KrishJdev/Z-Catchers/pull/110) from `dev` at `27f2323` to `main` at `e72f3f6`. GitHub reported a clean merge, release CI and Supabase smoke were queued, and auto-merge was disabled. Updated `HANDOFF.md`. The previously recorded verification applies to the same code commits.
- Rechecked PR #110 and laid out the operator steps from backup through live verification. Release CI and Supabase smoke were running, so production preparation starts with confirming the target project, recovery point and migration state. Updated `HANDOFF.md`.
- Krish reported completing production preparation (step 1). PR #110's release build and Supabase smoke passed. Provided instructions to apply only `20261126_moderation_owner_and_roles.sql` and verify the live roster. Application of this migration, legacy write isolation, and the Owner bootstrap remain unconfirmed. Updated `HANDOFF.md`.
- Krish reported the production roster loads after step 2. Provided step 3 instructions to protect legacy deployment URLs and save the pending queue snapshot. Legacy isolation and the snapshot still need operator confirmation before the private Owner bootstrap. Updated `HANDOFF.md`.
- The production queue query showed two pending requests. The operator still needs to save the full values privately and confirm legacy URLs are protected. Verified the prepared private bootstrap is available and provided the post-bootstrap Owner and Moderator checks. Updated `HANDOFF.md`.
- The operator's screenshot showed the result of the moderator count query, which was zero. The active Owner row and its identity still require verification. Provided the standalone Owner query and updated `HANDOFF.md`.
- A follow-up screenshot showed an Owner row. Verified the visible member UUID matches the private bootstrap. The screenshot did not show the full Discord ID or active status, so the operator must confirm both before applying `20261127_moderation_live_roles.sql`. Updated `HANDOFF.md`.
- Provided the read-only post-migration queue query and comparison instructions. The second migration and the result of the queue comparison still need operator confirmation before merging PR #110. Updated `HANDOFF.md`.
- The operator reported the post-migration pending queue matches the saved snapshot. GitHub reports PR #110 is open and mergeable with successful build, Supabase smoke and Vercel checks. The next step is the production merge while protection remains enabled, followed by verification of the new production deployment and Owner access. Updated `HANDOFF.md`.
- Verified PR #110 merged to `main` at `3c0d55a`. The operator confirmed the production Mod Panel shows the Owner badge, two approvals and the roster. Public-domain reopening with legacy URLs gated, the live moderator and PWA checks, legacy variable cleanup, and the next scheduled dispatcher HTTP 200 remain to be confirmed. Updated `HANDOFF.md`.
- Reviewed the Vercel variable screenshots against the released tree. `MOD_DISCORD_IDS` is the only visible retired variable. `MOD_SECRET_PASSCODE` can also be removed wherever present. The other pictured variables are used by the app. Variable removal remains for the operator to confirm. Updated `HANDOFF.md`.
- Deleted the four local and GitHub moderation feature branches after verifying their commits are reachable from `dev` and `main`. Preserved the worktree directories and existing `krish` edits. The documentation changes are in commit `1605891` on `codex/post-release-cleanup` and [PR #111](https://github.com/KrishJdev/Z-Catchers/pull/111). Removed `MODERATION_PLAN.md`, `PUNISHMENTS_PLAN.md` and `PUNISHMENTS_BASELINE.md` in that checkout, updated the specs and contributor guidance, and kept both recovery checklists. TypeScript and all 53 unit suites passed in the cleanup checkout. Updated `HANDOFF.md`.
- [PR #111](https://github.com/KrishJdev/Z-Catchers/pull/111) passed hosted CI, Vercel and CodeRabbit, then merged into `dev` at `dbed9ed`. Deleted the temporary cleanup branch locally and on GitHub. Verified `dev` retains both recovery checklists and that only `dev`, `krish` and `main` remain as branches locally and remotely. Existing `krish` edits and worktree directories were preserved. Updated `HANDOFF.md`.

### Post-release cleanup

- Deleted the four local and remote moderation phase branches after verifying each tip was reachable from both `dev` and `main`. Kept the existing worktree directories and used the Phase 4 checkout for this documentation branch to preserve the separate `krish` work in progress.
- Removed the superseded moderation plan, punishments plan and punishments baseline. Updated `AGENTS.md`, `AGENT_RULES.md`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md`, `README.md` and `HANDOFF.md` to point to current behavior and operator checklists.
- Production [PR #110](https://github.com/KrishJdev/Z-Catchers/pull/110) is merged and the operator verified the Owner badge and matching pending queue. Public-domain reopening, live moderator and PWA checks, Vercel variable cleanup and the next scheduled dispatcher HTTP 200 still need confirmation.

### Moderation Phase 4 · Release rehearsal and Owner recovery

- Added `supabase/recover_moderation_owner.sql`. The database owner can re-link the existing Owner to a verified, unclaimed Discord identity, with the Owner protection restored inside the transaction. Unit tests on the fresh schema cover rejected recovery, successful recovery and retry, and the old session losing access.
- Updated `scripts/test-dispatcher-ci.mjs` to create the Owner candidate and pending schedule before the two moderation migrations. The fixture uses canonical `HH:mm` strings. PGlite and disposable Supabase preserved the pending values and verified one active fixture Owner. The hosted run denied the former credential, allowed a promoted session to approve with the correct audit actor, denied its next request after revocation, and confirmed that recovery rejects the old Owner session and accepts the replacement identity. Updated the dispatcher smoke workflow path filters so drawer changes run these integration checks.
- Updated `public/sw.js` to replace the cached legacy shell. A local Edge rehearsal served the legacy and role-only production builds on the same loopback origin with fixture responses. It pruned the old cache and removed the passcode from an already-open tab on reload. At 390 px, the Owner promoted and revoked from the roster, and the fixture Moderator approved a schedule and received HTTP `403` after revocation.
- Installed the legacy PWA in an isolated Edge profile on Windows. Closed it, switched the same origin to the candidate, and relaunched the installed app. It used the new shell cache, showed the Owner badge and pending request, and completed an early approval without passcode controls. Removed the temporary installation. Live Discord sign-ins and the installed-device check on the production origin remain release checks.
- Updated `scripts/test-moderation-owner-and-roles.mjs`, `scripts/test-phase1-pwa-push.mjs`, `AGENT_RULES.md`, `MODERATION_PLAN.md`, `MODERATION_ROLLOUT_CHECKLIST.md` and this handoff. The rollout checklist covers legacy deployment isolation, queue comparison, credential retirement, scheduler verification and recovery. This rehearsal used fixture data and the production cutover remains pending.

### Moderation Phase 3 · Drawer and moderator assignment

- The Owner can confirm promotion or revocation in **Mod Panel → Roster**. Promotion requires an active Discord-linked member. The Owner can also remove a role from an inactive moderator. The drawer posts the reviewed role to `set_moderator` and refreshes the roster on success or conflict.
- The Warm Dark dialog and mobile sheet retain the Sleepy Fox, role badge and 44 px controls. The existing upgrade cleanup removes the old browser passcode entry. The dashboard refreshes the signed-in role through `/api/auth/me` and closes the panel when access is revoked.
- Desktop and mobile-width Chromium checks used fixture responses to exercise account confirmation, stale-role refresh, promotion, schedule approval and revocation while the moderator's drawer was open. The PGlite route tests used one signed Discord session across both role changes and verified the approval and audit actor. The installed PWA and live Discord rollout checks are part of Phase 4.
- Added `src/components/RosterRoleAction.tsx` and `scripts/test-moderation-drawer.mjs`. Updated `src/app/page.tsx`, `src/components/ModDrawer.tsx`, `scripts/run-tests.mjs`, `scripts/test-moderation-live-roles.mjs` and this handoff.

### Moderation Phase 2 · Live Discord roles and passcode retirement

- The active Discord-linked database profile supplies the role for staff routes and `/api/auth/me`. The shared passcode, its rate-limit path and the runtime Discord allowlist have been retired. The drawer uses the signed-in role and refreshes access after authorization errors.
- The staff transactions lock and recheck the actor and target. `edit_schedule` applies the immediate edit and `approve_cooldown` compares the reviewed queue with the current request. Self-service retains the 48-hour queue for every role. Punishment writes resolve the member from the task ID. Staff corrections and legacy owner-only actions record the signed-in actor. Historical audit entries remain available.
- Replaced passcode fixtures with signed Discord sessions and coverage for role mismatch, same-session revocation, stale approvals, concurrent promotions, and the audit actor. The hosted dispatcher smoke includes real PostgreSQL lock overlap scenarios. The first run used a stale-approval timezone that could match the runtime fixture. The follow-up uses a different timezone from the queued value.
- Added `supabase/migrations/20261127_moderation_live_roles.sql`, `src/lib/moderation.ts`, `src/lib/pendingSchedule.ts` and `scripts/test-moderation-live-roles.mjs`.
- Updated `supabase/schema.sql`, `.env.example`, `BACKEND_TZ_PWA_SPEC.md`, `MODERATION_ROLLOUT_CHECKLIST.md` and this handoff.
- Updated `src/lib/{auth,db,rateLimit,strikes}.ts`, `src/app/api/auth/{claim-profile,discord/callback,me}/route.ts`, `src/app/api/members/{cancel-pending,in-bed,strikes/metastrike,update-schedule,wake-up}/route.ts`, `src/app/api/mod/route.ts`, `src/app/api/mod/{punishments,webhook}/route.ts`, `src/app/page.tsx` and `src/components/{ModDrawer,ModeratorPunishmentQueue}.tsx`.
- Updated `scripts/run-tests.mjs` and `scripts/test-{cancel-pending-and-subscribe-rate-limiting,dispatch-recovery,dispatcher-ci,login-and-auth,moderation-owner-and-roles,punishment-task-apis,strikes-api-and-routes,strikes-system}.mjs`. Removed `scripts/test-update-schedule-mod-rate-limit.mjs`.

#### Moderation Phase 2 CodeRabbit follow-up

- Verified the [full review on PR #107](https://github.com/KrishJdev/Z-Catchers/pull/107#pullrequestreview-6012132521) against the Phase 2 branch. Immediate schedule edits compare the roster version the moderator opened and reject invalid flat schedules. Legacy flat approvals synchronize the affected weekly entries. Malformed authorities fail the same-origin check.
- Self-service and staff cancellation lock the member before changing receipts and history. Staff wake corrections compare the evidence used to build the entry with the evidence under lock. Tests cover a successful wake without a prior check-in, a stale wake conflict and rollback of both deletes when a cancellation fails.
- Moved the elapsed 48-hour deadline into the sleep engine. The hosted smoke seeds the complete reviewed pending schedule before replacing it under lock and checks a self-service cancellation racing a staff wake.
- Updated the cutover checklist to verify that the recorded pause prevents writes from older deployments before staff access resumes. Added recovery steps for open tabs and installed PWAs. Replaced the old allowlist instruction in the active hosting setup with the Owner bootstrap.
- Updated `src/lib/{auth,moderation,sleepEngine}.ts`, `src/app/api/mod/route.ts`, `src/app/api/members/{cancel-pending,in-bed,update-schedule,wake-up}/route.ts`, `src/components/ModDrawer.tsx`, `supabase/migrations/20261127_moderation_live_roles.sql` and `supabase/schema.sql`.
- Updated `scripts/test-{dispatcher-ci,moderation-live-roles,state-sync-audit}.mjs`, `BACKEND_TZ_PWA_SPEC.md`, `MODERATION_ROLLOUT_CHECKLIST.md` and `HANDOFF.md`.

### Moderation Phase 1 · Owner bootstrap and role assignment

- Added `supabase/migrations/20261126_moderation_owner_and_roles.sql`, mirrored it in `supabase/schema.sql`, and added the guarded operator transaction in `supabase/bootstrap_moderation_owner.sql`. The database enforces one active, Discord-linked Owner at most and protects that account's role, active status, IDs and deletion. The operator copy uses the verified Phase 0 identity and zero carryovers. It is stored privately in the shared Git directory. Production remains on the existing rollout state.
- Updated `src/lib/db.ts`, `src/lib/auth.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/auth/claim-profile/route.ts` and `src/app/api/auth/discord/callback/route.ts` so the stored Owner retains legacy moderator capabilities during the rollout.
- Updated `src/app/api/mod/route.ts` with the same-origin, signed Owner action `set_moderator`. The database verifies both actor IDs and the target's expected role under row locks and writes the audit record in the same transaction. Generic edits reject role fields, and `src/components/ModDrawer.tsx` omits the old role selector. The Owner's schedule uses self-service, with a guard against legacy overrides in `src/app/api/members/update-schedule/route.ts`.
- Added `scripts/test-moderation-owner-and-roles.mjs`, registered it in `scripts/run-tests.mjs`, and extended `scripts/test-dispatcher-ci.mjs` with disposable Supabase coverage. Local tests exercised a fresh schema and an upgrade with pending schedule data, owner protection, bootstrap retries, authorization, concurrent requests and audit rollback.
- The first hosted smoke run exposed a duplicate Discord ID in the new fixture. Assigned the Owner fixture its own ID and added a uniqueness check for all smoke accounts.
- The hosted smoke run showed that Next.js can rewrite the request URL hostname. Origin verification now uses the incoming Host and the request protocol, with regression tests for rewritten hosts and cross-origin requests.
- Updated `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `MODERATION_ROLLOUT_CHECKLIST.md` and this handoff with the roles, endpoint contract, operator steps and Phase 2 entry point.

### Moderation Phase 0 · [PR #105](https://github.com/KrishJdev/Z-Catchers/pull/105) review fix

- Applied [CodeRabbit’s review](https://github.com/KrishJdev/Z-Catchers/pull/105#discussion_r4654737671) to `PROJECT_SPEC.md`. The endpoint description now records the linked-profile cooldown path, the current shared-passcode override and its retirement at the role-only cutover.
- Updated `HANDOFF.md` with the review and verification. TypeScript and all 51 unit suites passed.

### Moderation Phase 0 · Access inventory

- Matched Krish’s signed-in production Discord identity with the active database row. Supabase contains zero database moderators. Krish confirmed he is the sole production allowlist entry and that there are no moderators to carry over. The member UUID and Discord ID are in the private local Git-directory file `moderation-phase-0-private.md`.
- Added [the moderation plan](https://github.com/KrishJdev/Z-Catchers/blob/27f23235efc57a6cbca757f497357d7b86fbd017/MODERATION_PLAN.md) and [rollout checklist](MODERATION_ROLLOUT_CHECKLIST.md). The checklist maps the shared-passcode paths and fixtures, covers production and production-connected previews, and records the order for the owner bootstrap, role-only cutover, old deployment retirement and smoke tests.
- Updated `AGENTS.md`, `AGENT_RULES.md`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `DESIGN_SYSTEM.md` and `HANDOFF.md` for the rollout branch workflow and explicit staff schedule actions. Phase 0 changes documentation only.
- Local type check, all 51 unit suites and production build passed. The Phase 0 PR targets `dev` from `krish`.

### Merged Punishments branch cleanup

- Deleted `codex/punishments-0-baseline`, `codex/punishments-1-discord-auth`, `codex/punishments-2-strike-ledger`, and `codex/punishments-3-task-apis` locally and on GitHub after verifying the tips were included in `origin/dev` and `origin/main` through PRs #97–#100. Verified that `main`, `dev`, and `krish` are the only remaining branches in both locations.
- Detached the four clean linked worktrees at their existing commits and kept their directories and files in place. Updated `HANDOFF.md`.
- Next step is [Moderation Phase 0](https://github.com/KrishJdev/Z-Catchers/blob/82104ed/MODERATION_PLAN.md#phase-0--confirm-the-owner-and-inventory-current-access). Verify the owner and current moderators, then inventory live passcode callers and deployments with production database access.

### Passcode-free owner and moderator plan

- Created [`MODERATION_PLAN.md`](https://github.com/KrishJdev/Z-Catchers/blob/82104ed/MODERATION_PLAN.md) with the Member, Moderator and Owner permissions, owner-only moderator assignment in the existing roster, passcode removal and the phased rollout.
- Updated `HANDOFF.md` to replace the broader role proposal and track the simplified implementation. Planning is done. Implementation remains pending.
- Updated `MODERATION_PLAN.md` and `HANDOFF.md` to require a fresh feature branch and pull request into `krish` for each phase. The complete change goes through `dev` and `main` after all five phase branches are integrated.

### Punishments documentation cleanup

- Removed `PUNISHMENTS_PLAN.md` and the pre-implementation `PUNISHMENTS_BASELINE.md`. Both are available in Git history. The current product, backend, and design specifications describe the implemented behavior.
- Updated `README.md` to link the [cutover and recovery checklist](PUNISHMENTS_RELEASE_CHECKLIST.md) and point to the Discord setup. Updated `PROJECT_SPEC.md` and `BACKEND_TZ_PWA_SPEC.md` to remove retired member PIN guidance.
- Updated `HANDOFF.md` with the release merge and removed superseded rollout instructions, duplicate backlog entries, and the copied legacy migration SQL.

### Punishments production release PR

- [PR #104](https://github.com/KrishJdev/Z-Catchers/pull/104) released the merged `dev` commit `33f2be5` to `main` at `e72f3f6`. The description covers the seven phase PRs, verification, migration order, activation, and recovery. Build and Supabase smoke checks passed on the PR.

### Punishments Phase 6 · Cutover verification and recovery

- Added an operator-only audit for mismatched ledger thresholds, replacement windows, missing earned actions, and missing November pass archives. The visibility function takes the rollout lock and verifies November before opening screens. Completed records remain valid history after a strike correction. Both functions exclude public, authenticated, and service-role execution.
- Added `supabase/migrations/20261125_verify_punishment_cutover.sql` and mirrored it in `supabase/schema.sql`. Updated `scripts/test-november-cutover.mjs`, `scripts/test-guarded-active-wake.mjs`, and `scripts/test-dispatcher-ci.mjs` to exercise permissions, rejection of unseeded data, successful retry, a visibility check waiting on active seeding, and reopening after recovery. The wake test now locates its migration within the full schema.
- Updated the cutover checklist with backup and target identification, ordered migrations, preview and seed evidence, scheduled HTTP verification, controlled member and moderator checks, and recovery with the active writer.

#### Phase 6 CodeRabbit follow-up

- Addressed the [single review finding](https://github.com/KrishJdev/Z-Catchers/pull/103#discussion_r4653373699). The ledger audit now uses one wall-clock timestamp taken during the audit, after the visibility function acquires the rollout lock. A task can become assignable while the visibility function waits without triggering a false rejection. Tasks with genuinely future deadlines still fail verification if marked assignable.
- Updated `supabase/migrations/20261125_verify_punishment_cutover.sql`, `supabase/schema.sql`, `scripts/test-november-cutover.mjs`, and this handoff. The new deadline regression reproduced the error before the fix and passed afterward.

### Punishments Phase 5 · November cutover rehearsal

- The disposable Supabase smoke starts with legacy rows and applies the ledger while inactive. It verifies the 0/2/3/6-strike preview, the counter-only anomaly and capped legacy counter, the dated correction, one open replacement window, and preservation of two used Metastrikes.
- The production server starts with punishment screens hidden. The smoke exercises the authenticated dry run, activation, the pre-launch cutoff, two November seeds during scheduled dispatch, and repeated Cron calls without duplicate strikes or pushes. It also covers both moderator roles, rollback by hiding the screens, and November tasks across the Los Angeles and Tokyo month boundaries.
- The hosted rehearsal recorded two scheduled HTTP 200 responses, one new live strike, no strike for the pre-launch miss, and three seeded tasks with one earned action each after both seed passes. The relay accepted four encrypted scheduled pushes and received none for the protected recipients.
- Created `scripts/fixtures/november-cutover-smoke.mjs`, `scripts/test-november-cutover.mjs`, and `PUNISHMENTS_RELEASE_CHECKLIST.md`. Updated `.github/workflows/dispatcher-smoke.yml`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-cron-dispatcher.mjs`, and `scripts/run-tests.mjs`.
- The owner asked to skip the live Discord and physical device checks. The rehearsal uses test identities at the Discord API boundary and an encrypted Web Push receiver.

#### Phase 5 CodeRabbit follow-up

- Addressed both findings in the [CodeRabbit review](https://github.com/KrishJdev/Z-Catchers/pull/102#pullrequestreview-6005499050). Updated `PUNISHMENTS_RELEASE_CHECKLIST.md` to separate additions from removals and document the effect of `p_void_source`. Updated `scripts/test-dispatcher-ci.mjs` to verify the response month and strike count against the member's configured timezone before and after task completion. A request spanning local midnight can report either month within its measured request window.

### Punishments Phase 4 · Mobile and desktop screens

- Added the compact Profile sheet, session-based moderator navigation, the device notification bell, and the My Sleep calendar, timetable and punishment views. The roster badge links the signed-in member to their own list. Monthly totals and progress toward the next punishment use separate labels. Task and history reads use the existing visibility-gated APIs.
- Moved check-in, wake now, manual wake time, and undo into the pinned mobile action bar. Desktop shows Sleep Shield status. The full schedule editor and pending change timing remain accessible from Profile.
- Organized the moderator drawer into Approvals, Roster and Punishments, with webhook tools in Advanced. The punishment queue displays eligible work first and verifies assignment, editing, and completion against the returned status and open count.
- Production browser verification used isolated member, database-role moderator, and Discord-ID moderator fixtures at 320, 375 and 1280 px with a registered service worker and emulated 24 px top and 34 px bottom safe-area insets. It covered Profile and pending schedule timing, focus restoration, notification settings, My Sleep, the direct roster badge, unavailable data, both wake modes, undo, desktop indicator, and moderator assignment, edit, completion, and Advanced. Run the installed-PWA and real subscribed-device checks during the disposable dev rehearsal.
- The previous local planning edits are preserved in the Git stash named `Preserve pre-Phase-4 local handoff and punishment plan`.
- Updated `src/app/page.tsx`, `BottomNav.tsx`, `Header.tsx`, `MemberCard.tsx`, `ModDrawer.tsx`, `MyScheduleModal.tsx`, `PinnedSelfActionBar.tsx`, `PushModal.tsx`, `SleepCalendarModal.tsx`, `DESIGN_SYSTEM.md`, `PROJECT_SPEC.md`, and this handoff. Added `ModeratorPunishmentQueue.tsx`, `PunishmentList.tsx`, and `ResponsiveDialog.tsx` under `src/components`.
- Added `scripts/test-punishment-screens.mjs` to `scripts/run-tests.mjs`. Updated the compact member card, sign-out, member profile and overflow, mobile navigation, phone PWA, pinned action bar, profile and schedule, sleep history and wake-up, state synchronization, UI normalization, and wake-up and overflow suites.

#### Phase 4 CodeRabbit follow-up

- [CodeRabbit](https://github.com/KrishJdev/Z-Catchers/pull/101#pullrequestreview-6004592559) completed its first review. The fixes keep the tablet clock visible, show active Metastrike and completed-cycle Sleep Shield protection, remove cached private badge counts, preserve queue rows after a pagination failure, and restore keyboard focus after canceling or saving. The member details focus loop excludes mobile-hidden controls. The touch-target test now checks the actual Save wake time button.
- The two suggestions to restore the monthly `x/3` limit and “Out of Strikes” message conflict with Phase 4’s stacked-threshold behavior. The design specification now documents the monthly total and the separate three-segment threshold meter.
- Quick wake binds the request to the check-in that opened the action. A changed or previously completed check-in returns HTTP 409. The new service-role RPC commits the sleep log, member marker, and wake receipt together. Calendar corrections still use the dated manual path.
- Added `supabase/migrations/20261124_guard_active_wake.sql` and `scripts/test-guarded-active-wake.mjs`. Updated `supabase/schema.sql`, the wake API, `sleepEngine.ts`, the roster page, Header, MemberCard, ModeratorPunishmentQueue, PinnedSelfActionBar, the unit runner, task-API schema test, touch-target test and hosted dispatcher fixture. Updated the backend, design, and rollout documentation.
- Browser checks passed at 320, 375, 800, and 1280 px, including stale manual wake, focus recovery on the member and moderator flows, and visible task rows after a pagination error. The hosted disposable Supabase fixture checks that an overlapping manual wake leaves the first recorded wake intact.

- The final production browser run also verified offline cache cleanup for existing snapshots and the mobile safe-area layout. The hosted smoke confirmed overlapping database wake-up writes preserve the first result. All 10 inline CodeRabbit threads were resolved. [CodeRabbit rate-limited the follow-up review](https://github.com/KrishJdev/Z-Catchers/pull/101#issuecomment-7061042753).

### Punishments Phase 3 · Member and moderator APIs

- Added authenticated member progress, open tasks, and completed history. The roster performs one targeted count for the verified viewer and keeps task details private.
- Added the moderator queue, assignment, editing, completion, and dated strike corrections. Task mutations serialize with strike writes, record the moderator and action time, and return the updated item and all-month open count. Task APIs and the badge are unavailable until the rollout is visible.
- Removed obsolete application vote state and response fields. Preserved the disabled POST response and stored vote history for legacy consumers.
- Added `src/app/api/members/punishments/route.ts`, `src/app/api/mod/punishments/route.ts`, `src/lib/punishments.ts`, `supabase/migrations/20261123_punishment_task_apis.sql`, and `scripts/test-punishment-task-apis.mjs`. Mirrored the migration in `supabase/schema.sql`.
- Updated `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `HANDOFF.md`, `src/app/api/members/route.ts`, the two strike routes, `src/app/page.tsx`, `MemberCard.tsx`, `MetastrikeModal.tsx`, `ModDrawer.tsx`, and the database, rate limit, sleep engine, and strike libraries. Updated `.coderabbit.yaml`, `.github/workflows/dispatcher-smoke.yml`, the hosted smoke script, the unit runner, and the existing ledger, strike, and wake-up suites.
- Local endpoint tests cover both Discord moderator types, owner-only task reads, unavailable versus zero, pending assignment denial, edits, correction retries, and completed history. The hosted smoke exercises separate PostgreSQL transactions for concurrent completion and assignment racing a dated correction.

- [CodeRabbit](https://github.com/KrishJdev/Z-Catchers/pull/100#pullrequestreview-6004263221) found one issue. After an elapsed cooldown, monthly progress now uses the effective timezone. The regression checks the November/December boundary before and at the effective time.

### Punishments Phase 2 · Strike ledger and migration

- Added an immutable ledger activation time and a separate screen visibility flag. The migration leaves both off and creates no punishment records. Apply the migration before deploying the compatible app.
- The active writer keeps one automatic strike per stored cycle date and continues past three. Dated nightly rows and audited moderator corrections qualify thresholds at 3, 6, 9, and so on. Strikes reconcile in the cycle's month and Metastrikes debit the local month of use. The current-month counter aliases are projections. Stored legacy pass balances carry forward.
- Strike posting, replacement, corrections, seed, check-ins and wake evidence serialize on the same member row. Assignment checks the replacement deadline on the server. A correction cancels an open threshold when it falls below eligibility. Re-earning reuses the canceled item. Completed work and its audit history remain available.
- Created `supabase/migrations/20261122_punishment_strike_ledger.sql` and `scripts/test-punishment-strike-ledger.mjs`. Mirrored the migration in `supabase/schema.sql`.
- Updated `src/lib/strikes.ts`, `src/lib/db.ts`, `src/lib/cronDispatcher.ts`, `src/lib/discordWebhook.ts`, `src/app/api/members/strikes/metastrike/route.ts`, `src/app/api/mod/route.ts`, and `src/components/ModDrawer.tsx`.
- Updated `scripts/run-tests.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-dispatch-recovery.mjs`, `scripts/test-nightly-strike-transaction.mjs`, `scripts/test-push-and-cron.mjs`, and `scripts/test-strikes-system.mjs`. Disposable PostgreSQL tests covered the upgrade with existing data, strikes 3/6/9, duplicate seed, check-in evidence, rollback and retry, cross-month writes, reopening, and completed history. The GitHub smoke adds overlapping transactions in separate PostgreSQL sessions. The first hosted run passed the inactive app rehearsal and then failed because it tried to remove the cron fixture a second time. The smoke now reuses the existing scheduler cleanup.

- [CodeRabbit's first Phase 2 review](https://github.com/KrishJdev/Z-Catchers/pull/99#pullrequestreview-6001955282) identified the duplicate smoke cleanup and six related correctness points. Cron now verifies the fetched schedule revision under lock and labels both new and recovered Discord notices with the month they count. Rollover archives outgoing legacy pass usage. Preview and seed share the pass fallback, and unassigned thresholds refresh their dates after a correction.
- [Hosted Supabase smoke after the first review fixes](https://github.com/KrishJdev/Z-Catchers/actions/runs/44853169161) passed and recorded the overlapping database sessions. The review fixes add coverage for stale schedules, archived and dated passes, earning dates after corrections, and cross-month alert totals. [The follow-up CodeRabbit review](https://github.com/KrishJdev/Z-Catchers/pull/99#pullrequestreview-6003967744) completed after the rate limit reset. The fixes preserve the issuance month when a legacy strike write crosses midnight and signal the smoke barrier only after the first PostgreSQL statement finishes. GitHub checks for the current head are on the Phase 2 PR.

- The [cutover checklist](PUNISHMENTS_RELEASE_CHECKLIST.md) gives the verified migration, preview, seed, and recovery sequence.

### Punishments Phase 1 · Discord-only authentication and role handling

- Preserved new and returning Discord profiles, rolling sessions, and the 48-hour schedule queue. Retired PIN writes, prototype claims, manual member creation, and the unused login modal. The compatibility login and registration redirects point to `/join`.
- Member writes require the active linked Discord account. Moderator routes verify active database-role or Discord-ID authorization. Early schedule approvals and direct schedule changes require the master passcode.
- Push enrollment stores a device-owned rotation credential in the worker before enabling it on the server. The SQL function rotates a single row atomically, protects preferences and ownership, and accepts an exact retry. A staged worker preserves the last confirmed binding and exposes repair in Notification Settings.
- Local verification passed for TypeScript, 46 unit suites, and the production build. The new suites run the migration in PostgreSQL and exercise service worker repair on network and HTTP failures. The expanded GitHub smoke test covers onboarding with Discord fixtures, both moderator types, anonymous and cross-account failures, schedule gating, and device rotation on disposable Supabase. Live Discord consent and a physical device are rehearsal checks.

- Created `scripts/test-push-subscription-rotation.mjs`, `scripts/test-push-worker-repair.mjs`, `supabase/migrations/20261121_push_subscription_rotation.sql`.
- Updated `HANDOFF.md`, `.github/workflows/dispatcher-smoke.yml`, `AGENT_RULES.md`, `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, `README.md`, `public/sw.js`, `scripts/run-tests.mjs`, `scripts/test-cancel-pending-and-subscribe-rate-limiting.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-oauth-redirect-host-validation.mjs`, `scripts/test-phase1-pwa-push.mjs`, `scripts/test-push-unsubscribe-security.mjs`, `scripts/test-state-sync-audit.mjs`, `scripts/test-strikes-api-and-routes.mjs`, `scripts/test-update-schedule-mod-rate-limit.mjs`, `scripts/test-wake-up-and-overflow.mjs`, `src/app/api/auth/claim-profile/route.ts`, `src/app/api/auth/discord/callback/route.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/auth/register/route.ts`, `src/app/api/members/cancel-pending/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/app/api/members/strikes/metastrike/route.ts`, `src/app/api/members/update-schedule/route.ts`, `src/app/api/members/wake-up/route.ts`, `src/app/api/mod/route.ts`, `src/app/api/push/subscribe/route.ts`, `src/app/api/push/test/route.ts`, `src/app/api/push/unsubscribe/route.ts`, `src/app/join/page.tsx`, `src/app/page.tsx`, `src/components/Header.tsx`, `src/components/ModDrawer.tsx`, `src/components/MyScheduleModal.tsx`, `src/components/PushModal.tsx`, `src/components/UnifiedOnboardingCard.tsx`, `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/pushClient.ts`, `supabase/schema.sql`.
- Deleted `src/components/LoginModal.tsx`.

### Punishments Phase 1 · CodeRabbit review fixes

- The [manual review](https://github.com/KrishJdev/Z-Catchers/pull/98#issuecomment-7054237618) found gaps in moderator passcode throttling, active Discord identity checks, onboarding validation, and push-device recovery. Applied the substantive fixes on the Phase 1 feature branch and expanded regressions for concurrent passcode attempts, stale profile reads, lost rotation responses, legacy upgrade, and worker deadlines.
- Conditional owner writes guard against changed profile identity. The existing multi-write sleep cancellation can still race with deactivation between its separate database operations. The review identified atomic sleep cancellation as a follow-up.
- Session verification failures offer a retry and leave the cached roster available without an authenticated profile. The profile editor retains unsaved drafts, and push enrollment only submits explicit preference edits.
- The rollout requires the updated push rotation migration, which also installs the atomic moderator passcode limit. Check for unlinked active profiles before deploying.
- Updated `HANDOFF.md`, `PROJECT_SPEC.md`, `README.md`, `public/sw.js`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-oauth-redirect-host-validation.mjs`, `scripts/test-push-subscription-rotation.mjs`, `scripts/test-push-unsubscribe-security.mjs`, `scripts/test-push-worker-repair.mjs`, `scripts/test-state-sync-audit.mjs`, `scripts/test-update-schedule-mod-rate-limit.mjs`, `src/app/api/auth/claim-profile/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/members/cancel-pending/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/app/api/members/strikes/metastrike/route.ts`, `src/app/api/members/update-schedule/route.ts`, `src/app/api/members/wake-up/route.ts`, `src/app/api/mod/route.ts`, `src/app/api/push/subscribe/route.ts`, `src/app/api/push/test/route.ts`, `src/app/api/push/unsubscribe/route.ts`, `src/app/page.tsx`, `src/components/ModDrawer.tsx`, `src/components/MyScheduleModal.tsx`, `src/components/PushModal.tsx`, `src/lib/auth.ts`, `src/lib/db.ts`, `src/lib/pushClient.ts`, `src/lib/pushServer.ts`, `src/lib/rateLimit.ts`, `supabase/migrations/20261121_push_subscription_rotation.sql`, `supabase/schema.sql`.

### Punishments Phase 0 · PR #97 review follow-up

- Updated `.github/workflows/dispatcher-smoke.yml` so changes to the exercised auth, member, moderator and push routes trigger disposable Supabase coverage.
- Documented device-scoped background push rotation, compatibility through device upgrade, and visible recovery for HTTP and network failures in [PR #97](https://github.com/KrishJdev/Z-Catchers/pull/97).

### Punishments Phase 0 · Baseline and inventory

- [PR #97](https://github.com/KrishJdev/Z-Catchers/pull/97) recorded the approved plan and Phase 0 inventory of auth callers, moderator entry points, strike writers, scheduler, and pre-existing access gaps.
- Updated `scripts/test-dispatcher-ci.mjs` and `.github/workflows/dispatcher-smoke.yml`, and added `scripts/fixtures/discord-oauth-smoke.mjs`. The expanded test runs Discord fixture sign-ins and member flows alongside the existing real Supabase Cron and encrypted push checks. Updated `HANDOFF.md`.

| Punishments milestone | Status | Verification |
| --- | --- | --- |
| Phase 0 local baseline and inventory | DONE | TypeScript, 44 unit suites, production build and source inventory on the latest `dev` baseline |
| Phase 0 expanded disposable Supabase baseline | DONE | Member and moderator flows, two authenticated minute-job responses, encrypted push, and strike replacement passed on `9ad991b` |
| Phase 0 CodeRabbit changes | DONE | Rotation requirements specified for Phase 1 and workflow filters checked against all 14 exercised API routes |
| Phase 1 Discord-only authentication | DONE | TypeScript, 46 unit suites, and production build passed |
| Phase 1 CodeRabbit fixes | DONE | TypeScript, 46 unit suites, and production build passed |
| Phase 1 disposable Supabase smoke test | DONE | [PR #98 dispatcher integration](https://github.com/KrishJdev/Z-Catchers/actions/runs/44843350966) |
| Phase 2 strike ledger and migration | DONE | Merged to dev at `6a96815`. |
| Phase 3 member and moderator APIs | DONE | [PR #100](https://github.com/KrishJdev/Z-Catchers/pull/100) contains the verified implementation and the CodeRabbit fix. |
| Phase 4 member and moderator screens | DONE | Implemented on `krish` from the merged Phase 3 baseline. |
| Phase 4 hosted checks and CodeRabbit review | DONE | PR checks passed and the first review is complete. |
| Phase 4 integration | DONE | [PR #101](https://github.com/KrishJdev/Z-Catchers/pull/101) merged into dev at `bfec72c`. |
| Phase 5 disposable dev rehearsal | DONE | Local and hosted checks passed on [PR #102](https://github.com/KrishJdev/Z-Catchers/pull/102). |
| Phase 5 CodeRabbit fixes | DONE | Both findings addressed in the checklist and rollover smoke assertions. |
| Phase 5 integration into dev | DONE | [PR #102](https://github.com/KrishJdev/Z-Catchers/pull/102) merged at `f759dbb` and the merged CI build passed. |
| Phase 5 live Discord and device checks | TODO | Skipped at the owner's request during this session. |
| Phase 6 cutover tooling and checklist | DONE | Operator audit, checked visibility switch, regression coverage, and release checklist on `krish`. |
| Phase 6 CodeRabbit fix | DONE | Fixed the stale deadline comparison and verified the regression. |
| Phase 6 integration into dev | DONE | [PR #103](https://github.com/KrishJdev/Z-Catchers/pull/103) merged and dev CI passed at `33f2be5`. |
| Phase 6 production release PR | DONE | [PR #104](https://github.com/KrishJdev/Z-Catchers/pull/104) merged into `main` at `e72f3f6`. |
| Phase 6 production cutover and live verification evidence | IN PROGRESS | Production migrations and inactive flags verified. The canonical operator preview, activation, seed, audit, visibility switch and controlled live checks are pending. |
| Production punishment incident diagnosis and recovery plan | DONE | Read-only production evidence and a seven-task starting backfill are in [the fix plan](PUNISHMENTS_FIX_PLAN.md). |
| Phased Punishments implementation plan and Git workflow | DONE | [Phases 0–6](PUNISHMENTS_IMPLEMENTATION_PLAN.md) have branch names, dependencies and completion checks. Implementation starts with Phase 0 on `codex/accountability-0-recovery`. |
| Punishment diagnostics and dated roster corrections | DONE | Shipped with PR #120. The production visibility gate still blocks the dated corrections. |
| Private My Sleep strike history | DONE | The self-only monthly API and calendar shipped in PR #120. Shared profile history is tracked below. |
| Dated Metastrike requests and moderator review | DONE | Application code shipped in PR #120. Both production rollout switches remain off. |
| PR #120 production gate diagnosis | DONE | Verified inactive ledger, hidden screens, zero task records, and a Data API preview timeout. |
| PR #120 November production cutover | DONE | Operator reported clean scheduled dispatch and confirmed the live feature works. Production readback verified screens visible and eight November tasks awaiting assignment. |
| Roster strike correction follow-up | TODO | Verify the released Owner and Moderator flows after cutover, clarify the roster action, and test dated corrections and threshold reconciliation. |
| Shared profile strike and Metastrike calendars | TODO | Add a monthly history view for every signed-in member, with date and status details and coverage for cross-profile access. |
| Punishments documentation cleanup | DONE | Retired the implementation plan and Phase 0 inventory. The README links to the cutover and recovery checklist. |

### Phase 126 · Consolidated PR #95 review

- Reviewed all 17 open inline conversations and the findings in the review summaries. Confirmed the older promotion, lease fencing, error isolation, and month rollover fixes. Updated the CodeRabbit rule to reflect the documented Sleep Shield behavior for overdue members.
- Made cron stage completion and audit insertion atomic. Lease renewal now merges receipts while updating the stored lease. Wind-down and strike device pushes recheck current Sleep Shield evidence, and resumed strike webhooks use fresh counts.
- Required an active authenticated sender for manual push reminders. Wake-up nags use durable sleep history for cycle selection, and failed delivery reports the cooldown on the current claim when another request has replaced it.
- Kept members visible on both rosters when strike counts are unavailable. Pagination now follows short pages to the end. Checked the roster at 390px and 1440px with both available and unavailable counts.
- Updated `.coderabbit.yaml`, `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, `README.md`, `HANDOFF.md`, `src/lib/cronDispatcher.ts`, `src/lib/db.ts`, `src/app/api/members/nag-notif/route.ts`, `src/app/api/members/route.ts`, `src/app/api/mod/route.ts`, `src/components/MemberCard.tsx`, `src/components/ModDrawer.tsx`, `src/components/SleepCalendarModal.tsx`, and `supabase/schema.sql`. Added `supabase/migrations/20261120_cron_stage_completion.sql`. Expanded `scripts/test-dispatch-recovery.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-nightly-strike-transaction.mjs`, and `scripts/test-wake-up-nag.mjs`.

| Milestone | Status |
|---|---|
| Consolidated inline and review-summary fixes | DONE |
| PR #95 checks and merge into dev | IN PROGRESS |
| Production migrations and physical-device test | TODO |

### Phase 125 · Dispatcher lease and roster recovery review

- Verified the seven follow-up findings on PR #95. The dispatcher now checks each captured lease before delivery and uses that lease for receipt writes and stage completion. Failed receipt persistence leaves the stage pending and other stages continue.
- Rechecks the target’s current sleep evidence before outstanding bedtime pushes and community broadcasts. A new check-in closes the stage as suppressed and retains existing receipts. An evidence read failure leaves the stage pending.
- Roster queries use a primary-key cursor, and public and moderator rosters report and omit the individual member if strike counts cannot be resolved. Strike-alert resumption reports the same failure and continues with the other members.
- Manual nag cleanup retries the guarded claim deletion and returns a cooldown if release is uncertain. Wake-up nags check durable wake evidence for the selected cycle.
- Updated `src/lib/cronDispatcher.ts`, `src/lib/db.ts`, `src/app/api/members/route.ts`, `src/app/api/mod/route.ts`, and `src/app/api/members/nag-notif/route.ts`. Added regressions in `scripts/test-dispatch-recovery.mjs` and `scripts/test-push-and-cron.mjs`, and updated `BACKEND_TZ_PWA_SPEC.md` and `HANDOFF.md`.

| Milestone | Status |
|---|---|
| Follow-up lease, pagination, roster isolation, and manual nag fixes | DONE |
| PR #95 review and merge into dev | IN PROGRESS |
| Production rollout and physical-device test | TODO |

### Phase 124 · Dispatcher and migration review fixes

- Rechecked the review findings on PR #95. Kept community nags available to overdue members who have not checked in, as required by the Sleep Shield spec. A fresh check-in, a completed cycle within quiet hours, or the 15-minute pre-bedtime period still blocks community pushes.
- The dispatcher now isolates failed schedule promotions, reloads the stored schedule on a conditional miss, calculates TTL against fixed delivery deadlines, and rechecks recipients before each community push. Delivery receipts retry under the owning lease, and pending strike alerts resume from persisted receipts without adding another strike.
- Monthly rollover returns zero only after a confirmed reset, reloads authoritative counts on a competing write, and surfaces database errors. The strike transaction rejects older months, and the Metastrike endpoint returns a retryable conflict for that case.
- Added a versioned conversion for legacy text sleep-history keys. Conversion stops for invalid or orphan IDs and retains those rows for reconciliation. Production rollout uses the targeted migrations listed below.
- Updated verification in `scripts/test-dispatch-recovery.mjs`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-nightly-strike-transaction.mjs`, and `.github/workflows/dispatcher-smoke.yml`. Code changes covered `src/lib/cronDispatcher.ts`, `src/lib/db.ts`, `src/lib/pushServer.ts`, `src/lib/strikes.ts`, and the manual nag and Metastrike routes. Database and docs changes covered `supabase/schema.sql`, the new `20261118_sleep_logs_member_uuid.sql`, `20261119_dispatch_accountability.sql`, `PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `README.md`, and `HANDOFF.md`.

| Milestone | Status |
|---|---|
| Dispatcher delivery, rollover, migration, and workflow review fixes | DONE |
| PR #95 review and merge into dev | IN PROGRESS |
| Production rollout and physical-device test | TODO |

### Phase 123 · Isolated dispatcher verification for PR #95

- The Supabase API could read the production project but returned HTTP 403 when creating a staging project. The owner chose isolated GitHub Actions verification. The new check uses a disposable Supabase stack, generated credentials, synthetic members and a local test push receiver.
- Added `.github/workflows/dispatcher-smoke.yml` and `scripts/test-dispatcher-ci.mjs` to verify the current schema and migration, authenticated requests sent by the one-minute cron job, encrypted push delivery, Sleep Shield, duplicate suppression, concurrent manual nag cooldown and Metastrike conversion.
- Two scheduled callbacks returned HTTP 200. The second callback sent zero duplicate pushes. The protected Vercel preview also built successfully. PR #95 was moved out of draft after the checks passed.
- Fixed `scripts/test-wake-up-durability-and-times.mjs` to freeze the Luxon instance used by the API route. The prior test relied on the real date and started failing once the fixed sleep cycle fell outside the seven-day edit window.
- Changed files were `.github/workflows/dispatcher-smoke.yml`, `scripts/test-dispatcher-ci.mjs`, `scripts/test-wake-up-durability-and-times.mjs`, and `HANDOFF.md`.

| Milestone | Status |
|---|---|
| Deterministic wake-up regression test and 44-suite unit run | DONE |
| Isolated Supabase Cron and Web Push integration | DONE |
| PR #95 review and merge into dev | IN PROGRESS |
| Hosted production scheduler and physical-device smoke test | TODO |

### Phase 122 · Review for integration into dev

- Compared `krish` with `origin/dev` and opened [draft PR #95](https://github.com/KrishJdev/Z-Catchers/pull/95).
- Inspected Vercel and Supabase through their APIs. The protected Vercel preview built successfully. The Vercel project had no `CRON_SECRET` and the accessible Supabase project was production, with no test branch, `cron_locks`, `nightly_strike_logs`, dispatcher RPCs, `pg_cron`, or `pg_net`. The token returned HTTP 403 for organization access. Cloud inspection was read-only.
- Updated `supabase/migrations/20261119_dispatch_accountability.sql` to create missing tables idempotently with RLS and service-role permissions. Updated `scripts/test-nightly-strike-transaction.mjs` to cover upgrades from the older schema, service-role writes, denied public reads, and the two scheduler header configurations.
- Updated `supabase/schedule_dispatch.sql` and `README.md` for deployment access on a protected preview. Updated `.github/workflows/cron-dispatcher.yml` so scheduled fallback dispatch waits for the two GitHub secrets and manual runs surface missing configuration.
- Verified the dashboard locally at 390 px and 1,440 px with fixture schedules in Kolkata, Tokyo, London, and New York. Both showed the Fox mascot without horizontal overflow. The roster displayed one column on mobile and three on desktop.
- Files changed during the review were `.github/workflows/cron-dispatcher.yml`, `README.md`, `scripts/test-nightly-strike-transaction.mjs`, `supabase/migrations/20261119_dispatch_accountability.sql`, `supabase/schedule_dispatch.sql`, and `HANDOFF.md`.

| Milestone | Status |
|---|---|
| Legacy Supabase upgrade and automated verification | DONE |
| Integration PR and Vercel preview build | DONE |
| Isolated Supabase staging setup and authenticated scheduler smoke test | TODO |
| Subscribed-device reminder, strike, and Sleep Shield verification | TODO |

### Production project references

- Production site [z-catchers.vercel.app](https://z-catchers.vercel.app/) · Vercel project ID `prj_VRuKjjYf82CbGSVmx2pycP86mgtl`.
- Supabase project ref `shmcmieqytyegbeyemkn` · Organization ID `yoekbzhlsbvynmsxpiua`. [Project dashboard](https://supabase.com/dashboard/project/shmcmieqytyegbeyemkn)
- On this Windows account, the encrypted API credentials are at `%LOCALAPPDATA%\ZCatchers\rollout-credentials.xml`. Use `Import-Clixml` to load `VercelToken` and `SupabaseToken` without printing their values. Both tokens require live permission checks before rollout.
- This update modified only `HANDOFF.md` in Git. Local credential storage was verified. Production rollout remains TODO, and the previously recorded implementation checks still apply.

### Rollout clarification

- Confirmed that the implementation and its previous handoff remain local to `krish` at `9160512` and `f0aadaa`. Reviewed the migration, scheduler, and deployment credentials. Live activation and device verification are still TODO.
- The existing production projects can host the rollout if the owner approves. Use the normal branch release flow, verify the migration and authenticated dry run, then enable the live job. Vercel REST access and a project-scoped Supabase Management API token can automate these steps. Production verification remains TODO.
- GitHub access can push `krish` and open the test PR once authorized. Before automating the rest, confirm the test Vercel project and Supabase project ref and obtain authenticated access to their settings and SQL Editor. The test device owner verifies alert delivery.
- Updated `HANDOFF.md` with test rollout checks. The existing TypeScript and 44-suite unit verification still applies to the implementation commit.

### Phase 121 · Strike and reminder reliability review

- The latest inspected fallback run exited successfully without calling the dispatcher because the repository lacked the `APP_URL` secret. Neither `APP_URL` nor `CRON_SECRET` appeared in the repository Actions secret list. The twelve inspected runs on November 15–19 were hours apart. Vercel's checked-in trigger runs daily at 00:00 UTC. [Skipped Actions run](https://github.com/KrishJdev/Z-Catchers/actions/runs/44459359981)
- Added an installable one-minute Supabase schedule and made configuration, authentication and dispatch errors visible to callers. Temporary push failures retain successful device receipts for retry within the notification window.
- Strikes, passes, conversions and moderator removals now change the nightly record and monthly counters together in PostgreSQL. Catch-up checks use dated sleep and wake evidence and the member's exact creation time. A failed strike write leaves the cycle eligible for retry.
- Confirmed with the owner that an unchecked-in member may receive reminders and nags after bedtime. An open check-in silences alerts. A completed sleep cycle remains protected through its eight-hour quiet window. Community recipients also have the existing 15-minute pre-bedtime quiet period. Manual nags claim their cooldown atomically and report complete delivery failures.
- Closed direct public reads of active member rows containing PIN hashes and direct public subscription inserts. Roster reads and subscription binding go through the application APIs. Reapplying the installation schema no longer adds another copy of the demo profiles.
- Created `scripts/test-dispatch-recovery.mjs`, `scripts/test-nightly-strike-transaction.mjs`, `supabase/migrations/20261119_dispatch_accountability.sql`, `supabase/schedule_dispatch.sql`.
- Modified `.github/workflows/cron-dispatcher.yml`, `AGENTS.md`, `AGENT_RULES.md`, `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, `README.md`, `package-lock.json`, `package.json`, `scripts/run-tests.mjs`, `scripts/test-cron-dispatcher.mjs`, `scripts/test-wake-up-nag.mjs`, `src/app/api/cron/dispatch-notifications/route.ts`, `src/app/api/members/nag-notif/route.ts`, `src/components/PushModal.tsx`, `src/components/UnifiedOnboardingCard.tsx`, `src/lib/cronDispatcher.ts`, `src/lib/db.ts`, `src/lib/pushServer.ts`, `src/lib/strikes.ts`, `supabase/schema.sql`, `HANDOFF.md`.

### Phase 120: Missed-Bedtime Strike Flow Hardening for Daytime Dispatch
* **Active Working Branch:** `krish`
* **Latest Commit:** `f1e0946`
* **Integration Pull Request:** [#93 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/93) (`krish` -> `dev`)
* **Production Release Pull Request:** [#88 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/88) (`dev` -> `main`)
* **Objective & Context:**
  - Hardened missed-bedtime strike evaluation in `src/lib/cronDispatcher.ts` (Check 3b) for cases where cron dispatch resumes after scheduled wake time during the day.
  - Kept the wake-time boundary assigned to `yEnd` (`yEnd = ySched.wakeDateTime`) in `src/lib/sleepEngine.ts` strictly unchanged.
  - Verified and ensured the prior cycle is considered for missed-bedtime strikes only when:
    1. The member lacks any in-bed evidence across notification logs (`IN_BED_EARLY`), member columns (`is_in_bed`, `in_bed_at`), and durable `sleep_logs` (`getMemberSleepLogs`).
    2. The member lacks an excused metastrike pass for the cycle.
    3. The member has not already received an automatic bedtime strike for that cycle (enforced via in-memory lock, `dispatchedSet`, DB lookup, and distributed cron lock).
* **Verification & QA:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: All 42/42 test suites passed cleanly (100% in 57.98s).

### Phase 119: Checked-In Member Staleness Logic Reconciliation & Documentation Harmonization
* **Active Working Branch:** `krish`
* **Latest Commit:** `69653d7`
* **Integration Pull Request:** [#91 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/91) (`krish` -> `dev`)
* **Production Release Pull Request:** [#88 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/88) (`dev` -> `main`)
* **Objective & Context:**
  - Reconciled checked-in member state persistence and staleness behavior between `src/lib/sleepEngine.ts`, `BACKEND_TZ_PWA_SPEC.md`, `PROJECT_SPEC.md`, and `HANDOFF.md`.
  - Harmonized specification documentation with the authoritative requirement established in Phases 110 & 111:
    - Actively checked-in members remain in `SLEEPING` past scheduled `wake_time` until explicit "Wake Up" is logged (or a 16-hour staleness cap before the next cycle's wind-down is reached).
    - Unchecked-in members transition directly to `AWAKE` at scheduled `wake_time` without ever marking them asleep.
  - Added safeguard in `resolveActiveSleepCycle`: bounded `yEnd` with `DateTime.max(ySched.wakeDateTime, DateTime.min(stalenessLimit, todayWindDownStart))` to ensure `yEnd` for checked-in members never resolves earlier than scheduled `wake_time` under any edge-case schedule variation.
* **Scope of Changes:**
  1. `src/lib/sleepEngine.ts`: Updated `yEnd` calculation with `DateTime.max(ySched.wakeDateTime, ...)` lower bound and added authoritative architectural comments.
  2. `BACKEND_TZ_PWA_SPEC.md`: Updated Section 3 (`resolveActiveSleepCycle`) to document the distinct cycle termination behavior for checked-in, woken, and unchecked-in members.
  3. `PROJECT_SPEC.md`: Clarified Section 5.7 to document checked-in member persistence past wake time.
  4. `HANDOFF.md`: Updated Section 1 (`Executive Summary`) to reflect the reconciled asleep bucket definition.
* **Verification & QA:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 42/42 test suites passed cleanly (100% in 60.67s).

### Phase 118: Remediation of CodeRabbit Review Feedback on Production Release PR #88
* **Active Working Branch:** `krish`
* **Latest Commit:** `f49c807`
* **Integration Pull Request:** [#89 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/89) (`krish` -> `dev`)
* **Production Release Pull Request:** [#88 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/88) (`dev` -> `main`)
* **Objective & Context:**
  - Verified and addressed all 11 CodeRabbit review findings on Production Release PR #88 across routes, core engines, UI components, and unit test suites.
  - Applied minimal, robust fixes adhering strictly to Luxon timezone calculations, touch target accessibility guidelines ($\ge 44$px), and mutual exclusion in sleep state machines.
* **Scope of Remediations:**
  1. **Sleep Log Wakeup Test Isolation (`scripts/test-sleep-history-and-wakeup.mjs`):**
     - Recorded a pre-request Day D+1 sleep-log baseline count before calling cross-midnight wake-up.
     - Updated the post-request assertion to verify that zero additional Day D+1 rows were created by the wake-up request (`postDPlus1Count === preDPlus1Count`).
  2. **In-Bed Cancellation Guardrails (`src/app/api/members/cancel-pending/route.ts` & `scripts/test-state-sync-audit.mjs`):**
     - Updated `shouldCancelInBed` decision so requests omitting explicit action/type retain schedule-only cancellation behavior and do not clear active sleep sessions.
     - Updated integration tests to supply explicit `action: 'in_bed'` when testing in-bed check-in cancellation.
  3. **Bedtime Nag Eligibility for Woken Members (`src/app/api/members/nag-notif/route.ts`):**
     - Enforced early rejection in bedtime nag dispatch if target member has already woken up (`wokeUpLog` exists or `last_wake_cycle_date === cycleDate`), returning 400 even if Sleep Shield is inactive.
  4. **Stale In-Bed Flag Leak Prevention & Durable Log Precedence (`src/app/api/members/route.ts` & `src/app/api/auth/me/route.ts`):**
     - In `/api/members`, prevented memory cache logs from overwriting durable database entries in `checkinTimestampsByMemberAndDate`.
     - In both `/api/members` and `/api/auth/me`, bound `is_in_bed` acceptance to valid check-in evidence matching `localDateStr` so stale stored database flags from prior days do not leak into today's state.
  5. **Wake-Up Route Cycle Fallback Precedence (`src/app/api/members/wake-up/route.ts`):**
     - Tracked lookup cycle matches and executed calendar fallback (`if (canonicalCycle.bedtimeTimestamp > sleeperNow) activeCycleDate = yesterday`) only when neither lookup matched, ensuring waking up without check-ins resolves to yesterday's cycle rather than marking tonight complete.
  6. **Optimistic In-Bed Cancellation State Cleanup (`src/app/page.tsx`):**
     - Updated `handleCancelInBed` optimistic state update to clear `last_notified_stage` and `last_notified_cycle_date` when `prev.last_notified_stage === 'IN_BED_EARLY'`, matching server-side reset logic.
  7. **Touch Target Sizing & Safe Check-In Error Handling (`src/components/MemberCard.tsx`):**
     - Added `min-w-[44px]` to the compact Undo button's className so its touch target remains $\ge 44$px when text is hidden.
     - Inspected resolved value of `await onCheckIn(member.id)` in `handleCheckInClick`; cleared both optimistic overrides (`setOptimisticCheckedIn(false)` and `setOptimisticInBed(false)`) and displayed error feedback when explicitly returning `false`.
  8. **Cron Dispatcher WOKE_UP Log Prefetch & Prior-Cycle Strike Scoping (`src/lib/cronDispatcher.ts`):**
     - Included `'WOKE_UP'` in the notification prefetch query filter so `hasBeenDispatched` accurately recognizes logged wake-up notifications.
     - Scoped `isStrikeDue` so prior-cycle wake flags do not suppress tonight's strike (`diff >= 10 && !alreadyInBed && !isWokeUpForTonight && (state.isOverdue || (!state.isPastWakeTime && !state.hasLoggedWakeUp))`).
     - Added Check 3b to evaluate missed bedtime strikes for the prior cycle when cron resumes after scheduled wake during daytime.
  9. **Active Cycle Wake Evidence Scoping (`src/lib/sleepEngine.ts`):**
     - Scoped `hasCompletedCycle` and `hasLoggedWakeUp` to active cycle wake evidence (`!member.last_wake_cycle_date || member.last_wake_cycle_date === activeCycle.cycleEveningDate`).
* **Verification & QA Results:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: All 42/42 test suites passed cleanly (100% in 67.89s).
  - `npm run build`: Production build succeeded (28/28 routes prerendered).

### Phase 117: Production Release Pull Request #88 from `dev` to `main` & Manual CodeRabbit Review Trigger
* **Active Working Branch:** `krish`
* **Latest Commit:** `1efeed3`
* **Pull Request:** [#88 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/88) (`dev` -> `main`)
* **Objective & Context:**
  - Following the complete integration, state synchronization hardening, and verification of PRs #84, #85, #86, and #87 into `dev`, created Production Release Pull Request [#88](https://github.com/KrishJdev/Z-Catchers/pull/88) (`dev` -> `main`).
  - Promotes sleep engine persistence past wake time, overdue-to-awake transitions, early wake-up snap-back precedence, cross-midnight cycle anchoring, cancellation transactional safety, dynamic sleep state API responses, and optimistic UI resilience to production `main` (Phases 110–116).
  - Executed manual trigger for CodeRabbit review (`@coderabbitai review`) on PR #88 since auto-review is scoped to `dev` and `krish` base branches.
* **Verification & QA:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: All 42/42 test suites passed cleanly (100% in 56.21s).
  - `npm run build`: Production build succeeded (28/28 routes prerendered).
  - `git merge-tree origin/main origin/dev`: Clean 3-way merge, 0 conflicts.

### Phase 116: Merged Feature Branch Cleanup & Repository Hygiene (`fix/cross-midnight-cycle-anchoring`)
* **Active Working Branch:** `krish`
* **Latest Commit:** `324dc03`
* **Objective & Context:**
  - Audited local and remote branches against `dev` following the successful merge of Integration PR #87 (`krish` -> `dev`) and Integration PR #85 (`fix/cross-midnight-cycle-anchoring` -> `dev`).
  - Confirmed all commits across all branches are fully merged into `dev` (`git branch --no-merged origin/dev` returned empty).
  - Safely deleted the stale local feature branch `fix/cross-midnight-cycle-anchoring` while strictly retaining core branches (`dev`, `krish`, and `main`).
* **Deleted Branches:**
  1. `fix/cross-midnight-cycle-anchoring` (Local - fully merged into `dev` via PR #85).
* **Retained Core Branches:**
  - `krish` (Active working branch, up to date with `origin/krish` and fully merged into `origin/dev`)
  - `dev` (Active integration branch, synced with `origin/dev`)
  - `main` (Production release branch)
* **Verification & Test Results:**
  - `git branch -a`: Only `krish`, `dev`, `main` and their respective remote tracking branches remain.
  - `npx tsc --noEmit`: 0 errors.
  - `npm run test:unit`: 42/42 test suites passed cleanly (100% in 56.21s).

### Phase 115: Cancellation Flow Transactional Safety & Partial Failure Reconciliation (PR #87 Review Audit)
* **Active Working Branch:** `krish`
* **Latest Commit:** `5b80e8d`
* **Objective & Context:**
  - Addressed code review feedback on PR #87 covering cancellation retry path preservation, dynamic sleep status responses, optimistic UI updates, and partial failure reconciliation.
  - Verified and resolved four distinct review items across `/api/members/cancel-pending`, `/api/members/in-bed`, and `src/app/page.tsx`.
* **Scope of Changes & Key Enhancements:**
  1. **Cancellation Retry Path Preservation (`src/app/api/members/cancel-pending/route.ts` & `src/app/api/members/in-bed/route.ts`):**
     - Relocated `if (cleanupError)` check to execute BEFORE `updateMemberSafe` in both `/api/members/cancel-pending` and `/api/members/in-bed`.
     - Ensures that when sleep log or notification log deletion fails, the member's database record (including `is_in_bed`, `in_bed_at`, `last_notified_stage`, and `last_notified_cycle_date`) is left intact rather than prematurely wiped, preserving a clean retry path for clients.
  2. **Dynamic Sleep State Response Flags (`src/app/api/members/cancel-pending/route.ts`):**
     - Replaced hard-coded `is_in_bed: false, is_woke_up: false` in `/api/members/cancel-pending` response with dynamically resolved `resolvedIsInBed = Boolean(updatedMember.is_in_bed)` and `resolvedIsWokeUp = Boolean(updatedMember.is_woke_up)`.
     - Preserves active check-in behavior (where fields are cleared by the update) while properly reflecting existing sleep flags for schedule-only cancellations.
  3. **Partial Cancellation Reconciliation in In-Bed Flow (`src/app/page.tsx`):**
     - Updated failure path of `handleCancelInBed` to refresh authoritative member state via `await fetchRoster()` when encountering server errors (e.g. 500) where cancellation may have been partially committed.
     - Separated 401 (unauthorized) and 403 (forbidden) status checks to prevent rejected requests from triggering unnecessary reconciliation.
  4. **Conditional Optimistic UI Update & Success-Path Error Handling (`src/app/page.tsx`):**
     - Updated `handleCancelPending` optimistic UI state to clear `is_in_bed`, `is_woke_up`, and `in_bed_at` only when the server will clear them (`!isScheduleOnly`). Retained captured sleep fields for schedule-only cancellations.
     - Refrained from copying `is_in_bed` or `is_woke_up` directly from response.
     - Added `try { await fetchRoster(); } catch { ... }` in the success path of `handleCancelPending` to restore captured sleep fields in `currentUser` if roster re-fetch fails, preventing UI desynchronization.
  5. **Test Suite Expansion & Verification (`scripts/test-state-sync-audit.mjs`):**
     - Added assertions confirming member `is_in_bed` is preserved in DB on cleanup failures.
     - Added assertions verifying dynamic sleep flags returned in cancel-pending responses for schedule-only cancellations.
     - Added AST/regex assertions verifying `page.tsx` conditional sleep field retention and roster re-fetch on partial failure.
* **Verification & Test Results:**
  - `npx tsc --noEmit`: 0 errors.
  - `node --import tsx scripts/test-state-sync-audit.mjs`: All assertions passed cleanly.
  - `npm run test:unit`: 42/42 test suites passed cleanly (100% in 66.20s).

### Phase 114: Cancellation Edge Case Hardening & Client State Recovery Resilience (PR Review Audit)
* **Active Working Branch:** `krish`
* **Latest Commit:** `e5e15a7`
* **Objective & Context:**
  - Addressed PR review audit findings across backend cancellation endpoints, test mocking, and frontend state synchronization.
  - Ensured schedule-only cooldown cancellations strictly preserve completed sleep history and wake metadata instead of erroneously treating lingering `in_bed_at` values as active check-ins.
  - Hardened cancellation cleanup across `/api/members/cancel-pending` and `/api/members/in-bed`, validating notification and sleep log deletion results and surfacing HTTP 500 without reporting success on partial failures, while keeping failures fully recoverable.
  - Eliminated recursive nested mock invocation in test suites and hardened optimistic rollback logic in `page.tsx`, `MemberCard.tsx`, and `PinnedSelfActionBar.tsx`.
* **Scope of Changes & Key Enhancements:**
  1. **HANDOFF.md Production Release Instruction Clarification (`HANDOFF.md`):**
     - Removed the conflicting "Release PR #86" reference from the production-release instruction in Section 7.
     - Clarified that the next production release PR from `dev` to `main` should be opened after active integration PR #86 merges.
  2. **Test State Sync Audit Non-Recursive Mocks & Expanded Coverage (`scripts/test-state-sync-audit.mjs`):**
     - Removed recursive nested `deleteSleepLog` calls in both `sleep_logs` mock builders, having them resolve `{ data: null, error: null }` directly.
     - Added unit tests for schedule-only cancellation preserving completed sleep history and wake metadata (`is_woke_up: true`, `in_bed_at`, `last_wake_cycle_date`, `last_woke_up_at`).
     - Added unit tests verifying HTTP 500 error reporting when cleanup operations fail in both `/api/members/in-bed` and `/api/members/cancel-pending`.
     - Added frontend component parity assertions verifying tick-reactivity, boolean result checking, and optimistic field rollback.
  3. **In-Bed Cancellation Condition & Robust Cleanup (`src/app/api/members/cancel-pending/route.ts`):**
     - Refined cancellation conditions: populated `member.in_bed_at` alone does not count as active check-in. In-bed cancellation requires an active, uncompleted check-in (`(is_in_bed || last_notified_stage === 'IN_BED_EARLY') && !is_woke_up`) or an explicit in-bed cancellation request (`isCancelInBedRequested`), and is disabled for schedule-only requests (`isScheduleOnly`).
     - Schedule-only cancellations preserve `is_woke_up`, `in_bed_at`, `last_wake_cycle_date`, `last_woke_up_at`, `notification_logs`, and `sleep_logs`.
     - Checks deletion results for `notification_logs` and `deleteSleepLog`, returning HTTP 500 without reporting success if cleanup fails.
  4. **In-Bed Route Deletion Result Validation (`src/app/api/members/in-bed/route.ts`):**
     - Added deletion result checking for `notification_logs` (both `IN_BED_EARLY` and `WOKE_UP`) and `deleteSleepLog`.
     - Surfaced HTTP 500 without reporting success if cleanup fails, keeping state updates idempotent and recoverable upon retry.
  5. **Pending Cancellation Recovery Flow (`src/app/page.tsx`):**
     - Expanded `priorPending` capture to include `is_in_bed`, `is_woke_up`, and `in_bed_at` before optimistic UI clearing.
     - Restored all three fields across both failure paths (request rejection and subsequent recovery roster fetch failure), ensuring `currentUser` and active Sleep Shield synchronization reflect server-rejected cancellations.
     - Updated `handleCancelInBed` to return `Promise<boolean>` reflecting true on success and false on failure.
     - Passed page `tick` value into `PinnedSelfActionBar`.
  6. **Transient Optimistic Override Cleanup (`src/components/MemberCard.tsx`):**
     - Updated `MemberCardProps` `onCancelInBed` signature to return `Promise<boolean | void>`.
     - Updated `handleCancelInBedClick` to inspect the boolean result of `onCancelInBed` and display an error card feedback when false.
     - Cleared transient optimistic overrides (`optimisticInBed: null, optimisticWokeUp: null`) in `finally` upon settlement, preventing members from being left shown as out of bed on cancellation failures.
  7. **Pinned Self Action Bar Clock Reactivity (`src/components/PinnedSelfActionBar.tsx`):**
     - Added `tick?: number` to `PinnedSelfActionBarProps`.
     - Added `tick` to the dependency array of `userState` (and `hasPendingCooldown`) `useMemo`, ensuring live status bucket and button labels recalculate when the page clock ticks.
* **Verification & Test Results:**
  - `npx tsc --noEmit`: 0 errors.
  - `npm run test:unit`: 42/42 test suites passed cleanly (100% in 56.51s).

### Phase 113: State Synchronization & Cancellation Audit across APIs and UI Controls (GitHub Issue #67)
* **Active Working Branch:** `krish`
* **Latest Commit:** `145217e`
* **Objective & Context:**
  - Audited and fixed state synchronization between `/api/members/in-bed`, `/api/members/cancel-pending`, `sleepEngine.ts`, and frontend status and action components (`PinnedSelfActionBar.tsx`, `MemberCard.tsx`, `StatusBucket.tsx`, `page.tsx`).
  - Resolved stale state fields on member records (`is_woke_up: true`, lingering `in_bed_at` timestamps, uncleaned `sleep_logs` / `notification_logs`) that caused members who checked in early and clicked "Undo / Cancel" to get permanently locked into `AWAKE` ("Wide Awake • Rested") instead of returning to their live schedule status (`WINDING_DOWN` or `OVERDUE`).
  - Guaranteed frontend and backend status parity across all 4 states (`awake`, `winding-down`, `overdue / bedtime-hit`, `sleeping`) for both `PinnedSelfActionBar.tsx` and compact `MemberCard.tsx`.
* **Scope of Changes & Key Enhancements:**
  1. **In-Bed API Route Cancellation Logic (`src/app/api/members/in-bed/route.ts`):**
     - Completely decoupled `action === 'cancel'` from `action === 'wake_up'`. On `cancel`, explicitly deletes `IN_BED_EARLY` and `WOKE_UP` notification logs for the active cycle date.
     - Deletes today's `sleep_logs` row via newly exported `deleteSleepLog(memberId, cycleDate)` in both in-memory cache and Supabase.
     - Clears `is_in_bed: false`, `in_bed_at: null`, `is_woke_up: false`, and resets `last_notified_stage`, `last_notified_cycle_date`, `last_wake_cycle_date`, and `last_woke_up_at` if matching the active cycle.
     - Accurately recalculates member streaks following check-in removal without marking the cycle as completed.
  2. **Cancel-Pending Route State Purge (`src/app/api/members/cancel-pending/route.ts`):**
     - Expanded to detect active in-bed check-ins alongside 48h schedule cooldown cancellations (`is_in_bed`, `in_bed_at`, `last_notified_stage`).
     - Resets in-bed flags, purges today's `sleep_logs` entry, and deletes check-in notification logs while preserving 48h schedule cooldown cancellation and rate-limiting protections.
  3. **Sleep Engine Horizon & Dynamic Status Resolution (`src/lib/sleepEngine.ts`):**
     - Fixed `wakeDateTime` calculation in `getNightScheduleDateTime` by anchoring candidate wake time to `bedtimeBase` instead of `nightDate.plus({ days: 1 })`. Previously, daytime/afternoon schedules (`bH >= 12 && wH >= bH`) produced an unintended 31.5-hour horizon that distorted sleep cycle anchoring during UTC afternoon test executions.
     - Verified `computeMemberState` recalculates live status dynamically without locking into `AWAKE`:
       - Cancelling during wind-down window (e.g. 22:30 with 23:00 bedtime) -> returns to `WINDING_DOWN`.
       - Cancelling past bedtime in grace (e.g. 23:03) -> returns to `BEDTIME_NOW` / `BEDTIME_GRACE`.
       - Cancelling past bedtime in overdue (e.g. 23:45) -> returns to `BEDTIME_NOW` / `OVERDUE_NAG_NOW`.
       - Cancelling during daytime (e.g. 14:00) -> returns to `AWAKE`.
  4. **Database Sleep Log Purge Helper (`src/lib/db.ts`):**
     - Exported `deleteSleepLog(memberId: string, cycleDate: string)` providing dual in-memory cache and Supabase deletion handling.
     - Exported `clearKnownMemberColumns()` for test fixture isolation.
  5. **Pinned Self-Action Bar Parity (`src/components/PinnedSelfActionBar.tsx`):**
     - Wired `computeMemberState(currentUser, viewerTimezone, nowUtc)` directly to authoritative user state.
     - Displays contextual controls across all 4 states:
       - `sleeping`: Primary "☀️ I'm Awake" + Secondary "Undo / Cancel"
       - `winding-down`: Primary "🛏️ I'm in Bed"
       - `overdue / bedtime-hit`: Primary "🛏️ I'm in Bed (Late)"
       - `awake` (in early check-in window `-180 <= diffMinutes < -60`): Primary "🛏️ Early Check-In"
       - `awake` (normal daytime): Schedule / status info display
  6. **Member Card Parity & Viewer Self-Actions (`src/components/MemberCard.tsx`):**
     - Updated compact card bottom row for `isViewer` to display matching contextual primary action controls:
       - `isInBed`: "☀️ I'm Awake" button + "Undo" action.
       - `bucket === 'WINDING_DOWN'`: "🛏️ I'm in Bed" button.
       - `isNagNow`: "🛏️ I'm in Bed (Late)" button.
       - `bucket === 'AWAKE'` (within early check-in window): "🛏️ Early Check-In" button.
       - `bucket === 'AWAKE'` (outside early window): Direct Discord Journal deep link.
     - Preserved peer Discord journal deep links for other members (`Nag in Journal`, `Say Goodnight`, `Quiet Note`, `Journal`).
     - Extracted `handleWakeUpClick` for seamless reuse across compact card view and progressive disclosure bottom sheet modal.
  7. **Page-Level Rollback & Action Synchronization (`src/app/page.tsx`):**
     - Updated `handleCancelInBed` and `handleCancelPending` optimistic rollbacks to reset `is_in_bed: false`, `is_woke_up: false`, `in_bed_at: null`, `last_wake_cycle_date: null`, and `setIsSleepShieldActive(false)`.
     - Wired `onCancelInBed={handleCancelInBed}` into `PinnedSelfActionBar`.
  8. **Automated Verification & Test Suites:**
     - Created `scripts/test-state-sync-audit.mjs` verifying:
       - Live clock recalculation across all 4 clock windows post-cancellation.
       - `/api/members/in-bed` action=cancel resetting flags, cleaning notification logs, and deleting sleep logs.
       - `/api/members/cancel-pending` resetting in-bed state, schedule cooldown, and purging sleep logs.
       - Frontend component parity across `PinnedSelfActionBar.tsx`, `MemberCard.tsx`, and `page.tsx`.
     - Registered `test-state-sync-audit.mjs` in `scripts/run-tests.mjs`.
     - `npx tsc --noEmit`: Clean (0 errors).
     - `npm run test:unit`: All 42/42 test suites passed cleanly (100% in 69.67s).

### Phase 112: Cross-Midnight Sleep Cycle Date Anchoring & Per-Day Weekly Schedule Resolution
* **Feature Branch:** `fix/cross-midnight-cycle-anchoring` (branched from `krish`)
* **Latest Commit:** `df14a02`
* **Objective & Context:**
  - Standardized cross-midnight sleep cycle date anchoring and per-day `weekly_schedule` resolution across `sleepEngine.ts`, `timezone.ts`, `in-bed/route.ts`, `wake-up/route.ts`, `sleep-history/route.ts`, and `SleepCalendarModal.tsx`.
  - Addressed schedule day lookup desynchronization: When a sleep cycle crosses midnight (e.g. Friday 23:00 to Saturday 07:00), the engine and UI on Saturday morning (00:00 to 07:00) remain strictly anchored to Friday evening's schedule window rather than prematurely switching to Saturday night's schedule at 00:00.
  - Aligned post-midnight bedtimes: For bedtimes scheduled between 00:00 and 11:59 (e.g. 00:30 or 01:00 AM), the engine and calendar consistently agree that the cycle belongs to the preceding evening's day key (e.g. Monday evening / `mon`), preventing day-of-week mismatches.
  - Resolved cross-midnight sleep history record matching: When `/api/members/in-bed` creates or updates an open sleep session before midnight (anchored to Day $D$) and `/api/members/wake-up` is called after midnight (Day $D+1$), the wake-up route locates and closes the active open cycle from Day $D$, preventing duplicate or orphaned rows for Day $D+1$.
* **Scope of Changes & Key Enhancements:**
  1. **Canonical Active Sleep Cycle Window Helper (`src/lib/sleepEngine.ts`, `src/lib/timezone.ts`):**
     - Exported `ActiveSleepCycleWindow` interface providing: `cycleAnchorDate`, `cycleEveningDate`, `startTimestamp`, `bedtimeTimestamp`, `wakeTimestamp`, `targetBedtime`, `targetWakeTime`, `activeBedtimeLocal`, `activeWakeTimeLocal`, `isWeekendSchedule`, `isCustomScheduleToday`, `dayKey`, and `diffMinutes`.
     - Standardized `resolveActiveSleepCycle()` and exported `resolveActiveSleepCycleWindow(member: Member, nowUtc?: DateTime, isInBed?: boolean): ActiveSleepCycleWindow`.
     - Standardized `getSleepCycleDate()` to derive directly from `resolveActiveSleepCycleWindow(member, nowUtc, isInBed).cycleAnchorDate`.
     - Re-exported `ActiveSleepCycleWindow`, `resolveActiveSleepCycleWindow`, and `getSleepCycleDate` from `src/lib/timezone.ts`.
  2. **In-Bed API Route Harmonization (`src/app/api/members/in-bed/route.ts`):**
     - Standardized cycle date computation across GET and POST using `resolveActiveSleepCycleWindow`.
     - In check-in POST, computes `resolveActiveSleepCycleWindow(member, nowUtc, true)` and writes the resolved `cycleAnchorDate` to `notification_logs`, `member.last_notified_cycle_date`, and `sleep_logs.cycle_date`.
     - Reuses `activeCheckinWindow.activeBedtimeLocal`, `activeWakeTimeLocal`, and `diffMinutes` directly.
  3. **Wake-Up Record Matching & Open Session Priority (`src/app/api/members/wake-up/route.ts`):**
     - When `cycleDate` is not passed in button wake-up mode, queries `sleep_logs` for an open sleep session (`!l.woke_up_at`) within the last 48 hours. If found, anchors `targetCycleDate` to that open session's `cycle_date` and reuses `matchedOpenLog`.
     - Implemented fallback checks against `notification_logs` (`IN_BED_EARLY` without `WOKE_UP`), `member.last_notified_cycle_date`, and canonical `resolveActiveSleepCycleWindow()`.
     - Added future bedtime safety guard: if canonical window bedtime is strictly in the future relative to `sleeperNow`, resolves to yesterday's cycle to avoid waking up into an unstarted future sleep session.
     - Updates the existing Day $D$ row with `woke_up_at`, `woke_up_local_time`, and `duration_minutes`, eliminating duplicate Day $D+1$ rows.
  4. **Sleep History API & Weekly Schedule Day Resolution (`src/app/api/members/sleep-history/route.ts`):**
     - Exposes `active_cycle_date`, `active_day_key`, `active_bedtime_local`, and `active_wake_time_local` resolved from `resolveActiveSleepCycleWindow`.
     - When synthesizing missing sleep log records from strike logs, resolves schedule targets via `getScheduleForDay(member, dateDt)` rather than raw base columns.
  5. **Calendar Modal Highlight Synchronization (`src/components/SleepCalendarModal.tsx`):**
     - Evaluates `currentDayKey` using `apiMember.active_day_key` or `resolveActiveSleepCycleWindow()`, ensuring morning and post-midnight hours highlight the governing evening cycle day key (e.g. `mon`) instead of calendar day of week.
  6. **Automated Verification & Test Suites:**
     - `scripts/test-weekly-schedule-resilience.mjs`: Added Section 8 verifying Friday 23:00 to Saturday 07:00 weekday-to-weekend cross-midnight transitions (Friday 22:30, Saturday 00:00, Saturday 06:30, Saturday 14:00). All passed cleanly.
     - `scripts/test-in-bed-and-streaks.mjs`: Added Section 4 with 37 assertions testing cross-midnight transitions, status bucket evaluations, and post-midnight (00:30) bedtime day key resolution. All passed cleanly.
     - `scripts/test-sleep-history-and-wakeup.mjs`: Added Section 3D testing cross-midnight in-bed check-in on Day $D$ and button wake-up on Day $D+1$, verifying Day $D$ row is updated and 0 duplicate rows are created on Day $D+1$. All passed cleanly.
     - `node scripts/test-gmt-timezones.mjs`: All passed cleanly.
     - `node --import tsx scripts/test-weekend-hours.mjs`: All passed cleanly.
     - `npx tsc --noEmit`: Clean (0 errors).
     - `npm run test:unit`: All 41/41 test suites passed cleanly (100% in 94.57s).

### Phase 111: Early Wake-Up Snap-Back State Machine Fix & Cycle Completion Precedence
* **Feature Branch:** `fix/early-wakeup-snapback` (branched from `krish`)
* **Latest Commit:** `ee3c809`
* **Objective & Context:**
  - Fixed the "Early Wake-Up Snap-Back" bug where a user who clicked "I woke up" before their scheduled `wake_time` (or before a post-midnight bedtime) got forced back into `winding-down`, `sleeping`, or `overdue` on subsequent polls.
  - Root cause analysis: When a member checked into bed early (e.g. during wind-down or after bedtime) and woke up before scheduled `wake_time`, `src/lib/sleepEngine.ts` evaluated `diffMinutes < 0 && diffMinutes >= -60` (WINDING_DOWN) or `diffMinutes >= 0 && !isPastWakeTime` (OVERDUE) without checking if the active sleep cycle had already been completed (`last_wake_cycle_date === activeCycle.cycleEveningDate` or a recorded wake-up timestamp after check-in). Furthermore, stale in-bed flags or API overrides could force an awake user back into bed.
* **Scope of Changes & Key Enhancements:**
  1. **Cycle Completion Precedence & Engine State Machine (`src/lib/sleepEngine.ts`):**
     - **Cycle Completion Evaluation:** Added `hasCompletedCycle` logic determining if a member is not currently in bed (`!isInBed && !member.is_in_bed`) and either has `last_wake_cycle_date === activeCycle.cycleEveningDate` (with `member.is_woke_up` or wake timestamp) or has `last_woke_up_at` strictly newer than `in_bed_at` within the cycle window.
     - **Precedence Rule #1:** Placed `if (hasCompletedCycle)` at the top of `computeMemberState`, returning `AWAKE` with `statusText: "Wide Awake • Rested"`, `isOverdue: false`, `isSleepShieldActive: false`, and `needsWakeUpLog: false` for the remainder of that scheduled window until the next evening's wind-down begins.
     - **Guarded In-Bed Stage Override:** Guarded `effectiveInBed` with `!hasCompletedCycle` so stale database stages (`last_notified_stage === 'IN_BED_EARLY'`) or transient in-bed overrides cannot force an awake user back into bed.
     - **Active Cycle Window Resolution:** Updated `resolveActiveSleepCycle` to recognize `isYesterdayWakeTimestamp`, retaining yesterday's cycle when resolving post-wake windows for early wake-ups.
  2. **State Persistence & Mutual Exclusion (`src/app/api/members/wake-up/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/app/api/members/route.ts`, `src/app/api/auth/me/route.ts`):**
     - `/api/members/wake-up`: Persists `is_in_bed: false`, `is_woke_up: true`, and `in_bed_at: existingInBedAt || null` via `updateMemberSafe` and returns `in_bed_at` in the API response.
     - `/api/members/in-bed`: On `check_in`, atomically sets `is_in_bed: true`, `is_woke_up: false`, `in_bed_at: nowUtc.toISO()`, and clears wake-up state (`last_woke_up_at: null`, `last_wake_cycle_date: null`). On `cancel` or `wake_up`, sets `is_in_bed: false`, `is_woke_up: true`.
     - `/api/members`: Evaluates `is_woke_up` using both `wokeUpSet` and `member.last_wake_cycle_date === localDateStr`, computing `is_in_bed = (checkins || member.is_in_bed) && !is_woke_up` and passing `last_wake_cycle_date` to `hydratedMember`.
     - `/api/auth/me`: Computes `isWokeUp = cycleTypes.includes('WOKE_UP') || currentMember.last_wake_cycle_date === localDate` and sets `sanitized.is_in_bed = ... && !isWokeUp`.
  3. **Notification & Cron Safety (`src/app/api/members/nag-notif/route.ts`, `src/lib/cronDispatcher.ts`):**
     - `/api/members/nag-notif`: Queries notification logs for `WOKE_UP` and checks `targetMember.last_wake_cycle_date === cycleDate` to ensure a sleeper who woke up is never nagged as in-bed.
     - `src/lib/cronDispatcher.ts`: Updated `alreadyInBed` and `peerInBed` to disallow in-bed targeting if `WOKE_UP` was logged. Expanded `hasBeenDispatched` parameter union to include `'WOKE_UP'`.
  4. **Optimistic UI Synchronization (`src/app/page.tsx`):**
     - Preserves `last_wake_cycle_date` and `in_bed_at` on optimistic `currentUser` state upon successful `handleWakeUp`.
  5. **Deterministic Re-Entry Guard:**
     - Verified and ensured that if an early riser taps "I'm in Bed" again during the same window, `/api/members/in-bed` deletes any existing `WOKE_UP` notification log, sets `last_notified_stage = 'IN_BED_EARLY'`, clears `last_woke_up_at` and `last_wake_cycle_date`, and sets `is_in_bed: true` with a new `in_bed_at`, returning cleanly to `SLEEPING` with active Sleep Shield and leaving zero orphaned open logs.
  6. **Automated Unit Tests & Verification:**
     - `scripts/test-wind-down-awake-fix.mjs`: Added Test Case 7 (Early Wake-Up 2 Hours Before Scheduled Wake Time: verified at 05:05, 05:30, 06:45 for 07:00 wake_time), Test Case 8 (Check-In During Wind-Down + Early Wake-Up Before Bedtime: verified at 22:46 pre-bedtime, 23:05 post-bedtime grace, and 01:00 AM overnight), Test Case 9 (Post-Midnight Bedtime Early Check-In & Early Wake-Up: 02:00 AM bedtime / 10:00 AM wake_time verified at 01:46, 02:15, and 06:00 AM), and Test Case 10 (Re-Entry Guard: going back to bed at 06:00 AM re-enters `SLEEPING` with active Sleep Shield).
     - `scripts/test-wake-up-and-overflow.mjs`: Added State F (Waking up 2h before wake_time stays `AWAKE` at 07:30 AM for 09:00 AM wake_time) and State G (Check-in during wind-down + early wake-up before bedtime stays `AWAKE` at 00:50 AM and 01:15 AM).
     - `scripts/test-sleep-history-and-wakeup.mjs`: Added Case 6 (Early Wake-Up 2h before wake_time stays in `AWAKE` bucket at 06:00 AM) and Case 7 (Early check-in during wind-down + early wake-up before bedtime stays in `AWAKE` at 23:20 and 23:45).
     - Verified `node scripts/test-wind-down-awake-fix.mjs` (all 10 suites passing).
     - Verified `node scripts/test-wake-up-and-overflow.mjs` (all suites passing).
     - Verified `node --import tsx scripts/test-sleep-history-and-wakeup.mjs` (all suites passing).
     - Verified `npm run test:unit`: 41/41 suites passed (100% in 94.93s).
     - Verified `npx tsc --noEmit`: 0 errors.

### Phase 110: Scheduled Wake Time State Machine Alignment & Transition Audit
* **Pull Request:** [#84 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/84) (`krish` -> `dev`)
* **Objective & Context:**
  - Audited and resolved the state-machine conflict occurring when the current local time in a member's timezone passes their scheduled `wake_time`.
  - Addressed premature auto-flipping to `AWAKE`: A user who clicked "I'm in Bed" and slept past their scheduled `wake_time` previously had their cycle prematurely rolled over or gated, hiding the "I woke up" button in `PinnedSelfActionBar.tsx` and `MemberCard.tsx` and preventing them from logging their wake-up time.
  - Aligned overdue transition: An overdue member who never clicked "I'm in Bed" during the sleep cycle transitions cleanly from `BEDTIME_NOW` / `OVERDUE_NAG_NOW` to `AWAKE` the exact moment `wake_time` is reached.
* **Scope of Changes & Key Enhancements:**
  1. **Sleep Engine State Machine Alignment (`src/lib/sleepEngine.ts`):**
     - Updated `resolveActiveSleepCycle`:
       - Detects open in-bed sleep sessions via `isInBed`, `member.is_in_bed`, or DB stage `last_notified_stage === 'IN_BED_EARLY'`.
       - For active sleeping members (`effectiveInBed && !hasWokeUpForYesterday`), yesterday's cycle remains active past scheduled `wake_time` until explicit wake-up or a 16-hour staleness safety cap (capped before today's wind-down).
       - For members who never checked in (`!effectiveInBed`), yesterday's cycle terminates strictly at `ySched.wakeDateTime`, transitioning cleanly to today's upcoming cycle upon reaching scheduled wake time.
       - For members who already woke up (`hasWokeUpForYesterday`), preserves a 4-hour post-wake window calculated from scheduled wake time (`ySched.wakeDateTime`) and capped at today's wind-down before rolling over.
     - Updated `getSleepCycleDate`: Accepts optional `isInBed` parameter and passes `member.is_in_bed` to `resolveActiveSleepCycle` to prevent premature cycle rollover during roster queries.
     - Updated `computeMemberState`: Ensures `effectiveInBed && !hasLoggedWakeUp && (diffMinutes >= -180 || isPastWakeTime)` retains members in `SLEEPING` (`statusText: "In Bed • Past Wake Time"`, `needsWakeUpLog: true`, `isSleepShieldActive: false`) past wake time.
  2. **Roster & Session Endpoints (`src/app/api/members/route.ts`, `src/app/api/auth/me/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/app/api/members/wake-up/route.ts`):**
     - `/api/members`: Evaluates whether an open yesterday check-in exists (`memberCheckins.includes(yesterdayDate) && !wokeUpSet.has(...)`) and passes `memberIsInBed` to `getSleepCycleDate` so sleeping members are not prematurely marked awake.
     - `/api/auth/me`: Queries logs across yesterday and today to accurately hydrate `is_in_bed` for sleeping users past wake time.
     - `/api/members/in-bed`: GET endpoint uses multi-day check-in detection to preserve in-bed status past scheduled wake time.
     - `/api/members/wake-up`: Passes `member.is_in_bed` into `getSleepCycleDate` to correctly anchor active cycle date when closing sleep records after scheduled wake time.
  3. **Cron Dispatcher Safety (`src/lib/cronDispatcher.ts`):**
     - Enhanced `getSleepCycleDate` invocation with multi-day session lookup to prevent daytime cycle misattribution.
     - Guarded `AUTO_BEDTIME_STRIKE` with `diff >= 10 && state.isOverdue` so strikes are never issued once scheduled wake time passes or when a member is awake.
  4. **Component Action Bar & Card Verification (`src/components/PinnedSelfActionBar.tsx`, `src/components/MemberCard.tsx`, `src/app/page.tsx`):**
     - `PinnedSelfActionBar.tsx`: Verified "☀️ I'm Awake" button remains visible and actionable whenever in an active sleep session, and updated status indicator to display `"In Bed • Past Wake Time"` when past wake time.
     - `MemberCard.tsx`: Verified that "☀️ I Woke Up" remains visible and actionable in both `SLEEPING` bucket and `AWAKE` bucket (when `needsWakeUpLog: true`), and non-viewers see `Wake Up Nag` past wake time.
     - `page.tsx`: Updated Sleep Shield synchronization to evaluate `computeMemberState(currentUser, viewerTimezone).isSleepShieldActive` so Sleep Shield deactivates once wake time passes while keeping `currentUser.is_in_bed` active.
  5. **Automated Unit Tests & Verification (`scripts/test-wake-up-nag.mjs`, `scripts/test-wake-up-durability-and-times.mjs`):**
     - Added test assertions covering: (a) a sleeping user 90 minutes past scheduled wake_time still showing as sleeping with the wake-up action available (`bucket: 'SLEEPING'`, `status: 'SLEEPING'`, `needsWakeUpLog: true`, `isPastWakeTime: true`), and (b) an overdue user 1 minute past scheduled wake_time automatically becoming awake (`bucket: 'AWAKE'`, `status: 'AWAKE'`, `isOverdue: false`, `needsWakeUpLog: false`).
     - Verified `node --import tsx scripts/test-wake-up-nag.mjs` passes cleanly.
     - Verified `node --import tsx scripts/test-wake-up-durability-and-times.mjs` passes cleanly.
     - Verified full unit test suite `npm run test:unit`: 41/41 suites passed (100% in 50.64s).
     - Verified `npx tsc --noEmit`: 0 errors.

### Phase 109: Merged Feature Branch Cleanup & Repository Hygiene
* **Objective & Context:**
  - Audited local and remote branches against `dev` and `main` following the successful merges of PR #82 (`krish` -> `dev`) and PR #83 (`dev` -> `main`).
  - Identified stale feature branches that were already merged into `dev` but remained in the local tracking repository and remote origin.
  - Safely deleted all merged feature branches while strictly preserving core branches (`dev`, `main`, and `krish`).
* **Deleted Branches:**
  1. `feat/issue-62-pinned-self-action-bar` (Local - fully merged into `dev`)
  2. `feat/issue-63-compact-member-cards` (Local - fully merged into `dev`)
  3. `feat/issue-64-smart-status-bucket-folding` (Local - fully merged into `dev`)
  4. `feat/issue-66-unified-pwa-push-onboarding` (Local - fully merged into `dev`)
  5. `feat/issue-67-silent-timezone-auto-detection` (Local & Remote `origin` - fully merged into `dev`)
  6. `feat/zc-21-nag-dedup-race-condition` (Local - fully merged into `dev`)
* **Retained Core Branches:**
  - `krish` (Active working branch)
  - `dev` (Active development integration branch)
  - `main` (Production release branch)

### Phase 108: Production Release Pull Request #83 from `dev` to `main`
* **Pull Request:** [#83 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/83) (`dev` -> `main`)
* **Objective & Context:**
  - Following the successful integration, CodeRabbit review remediation, and verification of Phase 107 into `dev` via PR #82, created Production Release Pull Request [#83](https://github.com/KrishJdev/Z-Catchers/pull/83) (`dev` -> `main`).
  - Promotes manual-only sleep state transitions, the dedicated "Overdue / Past Bedtime" dashboard section, wake-up fallback handling, offline test fixture safety, and CodeRabbit review remediations to production `main`.
* **Scope of Included Changes:**
  1. **Manual-Only Sleep State Transitions (`src/lib/sleepEngine.ts`):**
     - Members never transition to "Asleep" or "Awake" automatically based on elapsed time alone.
     - "Asleep" is entered strictly when clicking "I'm in Bed" (`POST /api/members/in-bed`).
     - "Awake" is entered strictly when clicking "Wake Up" (`POST /api/members/wake-up`).
     - Members in bed past scheduled wake time remain in `SLEEPING` (`statusText: "In Bed • Past Wake Time"`, `needsWakeUpLog: true`) until explicitly clicking "Wake Up".
     - Wake-Up Fallback Rule: Unchecked-in members reaching scheduled wake-up time transition directly out of overdue into `bucket: 'AWAKE'` without being marked asleep, leaving missed bedtimes penalized.
  2. **Dedicated 'Overdue / Past Bedtime' Section (`src/lib/sleepEngine.ts`, `src/components/StatusBucket.tsx`, `src/app/page.tsx`):**
     - Members drop into the "Overdue / Past Bedtime" bucket the exact moment their scheduled bedtime passes (`diffMinutes >= 0 && !is_in_bed && !isPastWakeTime`).
     - Retained in Overdue across the entire window until checking in or scheduled wake-up.
     - 10-minute automated strike fires at `diffMinutes >= 10`, but member stays in Overdue until in-bed or scheduled wake-up.
     - Active top-priority UI container with coral alert styling and quick summary pills.
  3. **CodeRabbit Review Remediations & Fixture Safety (`src/app/api/members/in-bed/route.ts`, `src/lib/db.ts`, `BACKEND_TZ_PWA_SPEC.md`, `scripts/test-cron-dispatcher.mjs`, `scripts/test-wake-up-durability-and-times.mjs`):**
     - Documented all unresolved identifiers in `BACKEND_TZ_PWA_SPEC.md`.
     - In-memory fixture fallback persistence in `updateMemberSafe` (`src/lib/db.ts`).
     - Safe error handling in `src/app/api/members/in-bed/route.ts` with test fixture guards on `notification_logs`.
     - Clock-skew resilience in `scripts/test-wake-up-durability-and-times.mjs`.
  4. **Verification & QA Status:**
     - `npx tsc --noEmit`: Clean (0 errors).
     - `npm run test:unit`: All 41/41 test suites passed cleanly (100% pass rate in 52.80s).
     - `npm run build`: Production build succeeded (28/28 routes prerendered).
     - `git merge-tree origin/main origin/dev`: Clean 3-way merge, 0 conflicts.

### Phase 107: Manual-Only Sleep State Transitions & Overdue / Past Bedtime Section
* **Pull Request:** [#82 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/82) (`krish` -> `dev`)
* **Objective & Context:**
  - Updated the Z-Catchers sleep state engine so members never automatically transition to "Asleep" or "Awake" without explicit user interaction.
  - Introduced the dedicated "Overdue / Past Bedtime" section starting the exact moment a scheduled bedtime passes (`currentLocalTime >= scheduledBedtime`).
  - Retained the automated 10-minute bedtime strike engine, keeping members in the Overdue section after receiving a strike until explicit check-in or scheduled wake-up.
  - Implemented the wake-up fallback rule: if an unchecked-in member exceeds their scheduled wake-up time, they transition directly to "Awake" without ever being falsely marked as asleep, leaving missed bedtimes penalized.
  - Preserved "Winding Down" window (1 to 60m before bedtime) and moderator overrides (`ModDrawer.tsx`, `/api/mod`).
* **Scope of Changes & Key Enhancements:**
  1. **Manual-Only State Transitions (`src/lib/sleepEngine.ts`):**
     - Removed legacy automatic 60m–480m `SLEEPING` transition branch from `computeMemberState`.
     - Member enters "Asleep" (`bucket: 'SLEEPING'`, `isSleepShieldActive: true`) *strictly* when clicking "I'm in Bed" (`POST /api/members/in-bed`).
     - Member enters "Awake" (`bucket: 'AWAKE'`) *strictly* when clicking "Wake Up" (`POST /api/members/wake-up`).
     - Members in bed past scheduled wake time remain in `SLEEPING` with `statusText: "In Bed • Past Wake Time"` and `needsWakeUpLog: true` until explicitly clicking "Wake Up".
     - Implemented Fallback Rule: Unchecked-in members reaching scheduled wake-up time (`isPastWakeTime`) transition directly out of overdue into `bucket = 'AWAKE'`, `status = 'AWAKE'`, `needsWakeUpLog = false`, `isSleepShieldActive = false`.
  2. **Overdue / Past Bedtime Section (`src/lib/sleepEngine.ts`, `src/components/StatusBucket.tsx`, `src/app/page.tsx`):**
     - Expanded `SleepBucket` type union with `'OVERDUE' | 'OVERDUE_BEDTIME'` and exported `isOverdueBucket(bucket)`.
     - Added `isOverdue?: boolean` to `MemberState`.
     - Members drop into the "Overdue / Past Bedtime" bucket the exact moment their scheduled bedtime passes (`diffMinutes >= 0 && !is_in_bed && !isPastWakeTime`).
     - Statuses: `diffMinutes <= 5` -> `BEDTIME_GRACE` (`"Grace Period: Xm left"`), `diffMinutes > 5` -> `OVERDUE_NAG_NOW` (`"Bedtime hit Xm ago — Nag them!"`).
     - 10-minute automated strike fires at `diffMinutes >= 10`, but member stays in Overdue until in-bed or scheduled wake-up.
     - Exported `OverdueStatusBucket` component and `BUCKET_TITLES.OVERDUE = 'Overdue / Past Bedtime'`.
     - Updated `src/app/page.tsx` to display top-priority status bucket `id="overdue-past-bedtime"`, `title="Overdue / Past Bedtime"`, quick summary pill `{categorized.overdue.length} Overdue`, and status banner counts.
  3. **Offline & Fixture Safety in In-Bed Route (`src/app/api/members/in-bed/route.ts`):**
     - Added `isSupabaseConfigured && !isTestMemberFixture(member.id)` guards around `notification_logs` delete/upsert operations so offline tests and mock fixtures execute reliably without foreign key errors.
  4. **Verification & Regression Test Suites (`scripts/`):**
     - Created `scripts/test-cron-dispatcher.mjs` verifying the 4 test cases (1s overdue, 10m overdue with strike, wake-up fallback, manual transitions) and registered it as test suite #41 in `scripts/run-tests.mjs`.
     - Updated `scripts/test-sleep-history-and-wakeup.mjs`, `scripts/test-in-bed-and-streaks.mjs`, `scripts/test-push-and-cron.mjs`, `scripts/test-wake-up-and-overflow.mjs`, and `scripts/test-smart-status-bucket-folding.mjs` to reflect manual-only state changes.
     - Verified all 41 test suites pass cleanly (100% in 59.75s).
     - Verified `npx tsc --noEmit` passes with 0 errors.
  5. **Documentation Updates (`PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`):**
     - Updated Section 5.2 in `PROJECT_SPEC.md` to document manual-only transitions, the fallback rule, and the "Overdue / Past Bedtime" status bucket.
     - Updated Section 2.2 and 2.3 in `BACKEND_TZ_PWA_SPEC.md` to document the state machine rules and overdue bucket retention.
  6. **CodeRabbit Automated Review Remediation on PR #82 (`BACKEND_TZ_PWA_SPEC.md`, `scripts/test-cron-dispatcher.mjs`, `src/lib/db.ts`, `src/app/api/members/in-bed/route.ts`, `scripts/test-wake-up-durability-and-times.mjs`):**
     - *Spec Example Identifiers (`BACKEND_TZ_PWA_SPEC.md`)*: Fully documented fields on `MemberSchedule` (`isInBed`, `isWokeUp`, `wakeTimeLocal`) and derived `effectiveInBed` and `isPastWakeTime` before state selection so the spec code example has zero unresolved identifiers.
     - *Test Offline Isolation (`scripts/test-cron-dispatcher.mjs`)*: Guaranteed strict offline test mode before importing application modules by stripping remote Supabase credentials, ensuring module-level initialization strictly points to in-memory fixtures.
     - *In-Memory Fixture Persistence (`src/lib/db.ts`)*: In `updateMemberSafe`, when no database row matches and no error occurred (`!error && memoryMembers.has(memberId)`), persists changes to the in-memory fixture while preserving database updates and error handling.
     - *In-Bed Safe Update Validation (`src/app/api/members/in-bed/route.ts`)*: Checked the results of each `updateMemberSafe` call in both check-in and cancel/wake-up paths, returning HTTP 500 when the update fails or returns no member. Guarded `notification_logs` query with `isSupabaseConfigured && !isTestMemberFixture(member.id)` during streak calculation.
     - *Clock-Skew Resilience (`scripts/test-wake-up-durability-and-times.mjs`)*: Replaced ambiguous relative date in future wake test with deterministic future date (`'2099-01-01'`) ensuring clock-skew resilience across test environments.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 41/41 test suites passed cleanly (100% pass rate in 50.90s).

### Phase 106: Production Release Pull Request #81 from `dev` to `main`
* **Pull Request:** [#81 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/81) (`dev` -> `main`)
* **Objective & Context:**
  - Following the successful integration, CodeRabbit review remediation, and verification of Phase 105 into `dev` via PR #80, created Production Release Pull Request [#81](https://github.com/KrishJdev/Z-Catchers/pull/81) (`dev` -> `main`).
  - Promotes the Automated 10-Minute Bedtime Strike Engine, full-cycle pre-next-bedtime Metastrike replacement system, peer strike voting de-escalation, and comprehensive CodeRabbit review remediations to production `main`.
* **Scope of Included Changes:**
  1. **Automated 10-Minute Bedtime Strike Engine (`src/lib/sleepEngine.ts`, `src/lib/strikes.ts`, `src/lib/cronDispatcher.ts`):**
     - Cron dispatch evaluates sleepers at `currentLocalTime >= scheduledBedtime + 10m` and issues exactly 1 normal strike if neither checked in nor covered by a proactive metastrike.
     - Strict scope restriction: Strikes apply exclusively to missed bedtimes; wake-up actions never trigger strikes.
     - Triple-layer idempotency (`cron_locks`, `AUTO_BEDTIME_STRIKE` in `notification_logs`, and `nightly_strike_logs`).
     - Max strikes cap (3) enforcement preventing invalid strike increments or overwrite upon conversion.
     - Rollback protection on strike log DB failure and resumption of undelivered alerts for existing strikes.
     - Dry-run safety guards bypassing all DB mutations, locks, push notifications, and webhook dispatches.
     - Sends immediate personal Web Push alerts and rich Discord embed alerts with current strike allowances and metastrike instructions.
  2. **Metastrike Prevention & Full-Cycle Replacement Window (`src/lib/strikes.ts`, `src/app/api/members/strikes/metastrike/route.ts`):**
     - Proactive metastrikes prior to +10m cutoff mark the cycle `metastrike_active` and prevent automated strikes from issuing.
     - Full cycle replacement window: members can convert an auto-strike to an excused Metastrike anytime before their next scheduled bedtime (`currentLocalTime < nextScheduledBedtime`).
     - Atomic swap decrements `strikes_used`, increments `metastrikes_used`, and updates log record type to `'metastrike'`.
     - `useProactiveMetastrike` delegates cleanly to `convertStrikeToMetastrike` when a strike already exists for the cycle.
  3. **Peer Strike Voting De-escalation & Preserved Moderator Controls (`src/components/MemberCard.tsx`, `src/app/page.tsx`, `src/app/api/members/strikes/route.ts`):**
     - Removed peer strike voting buttons and counters from the dashboard.
     - `POST /api/members/strikes` returns 403 `PEER_VOTING_DISABLED`.
     - Full manual strike adjustment, metastrike overrides, and audit log clearing preserved in `ModDrawer.tsx` and `POST /api/mod`.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100% pass rate in 83.22s).
  - `npm run build`: Production build succeeded (28/28 routes prerendered).
  - `git merge-tree origin/main origin/dev`: Clean 3-way merge, 0 conflicts.

### Phase 105: Automated 10-Minute Bedtime Strike Engine & Full-Cycle Pre-Next-Bedtime Metastrike Replacement System
* **Pull Request:** [#80 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/80) (`krish` -> `dev`)
* **Objective & Context:**
  - Replaced the manual 2-vote peer strike mechanic with the Automated 10-Minute Bedtime Strike Engine.
  - Allowed metastrikes to prevent or replace normal strikes anytime before the next scheduled bedtime (`currentLocalTime < nextScheduledBedtime`), including the next morning or afternoon.
  - Strictly preserved moderator overrides (`ModDrawer.tsx`, `/api/mod`) and guaranteed that wake-up actions (`/api/members/wake-up`) never trigger strikes.
* **Scope of Changes & Key Enhancements:**
  1. **Automated 10-Minute Bedtime Strike Engine (`src/lib/sleepEngine.ts`, `src/lib/timezone.ts`, `src/lib/strikes.ts`, `src/lib/cronDispatcher.ts`):**
     - Evaluates active members against their active daily or weekly schedule in local time via Luxon (`currentLocalTime >= scheduledBedtime + 10 minutes`).
     - Trigger condition: If the member has not checked in via `"I'm in Bed"` and no metastrike covers the cycle, automatically issues 1 normal strike via `issueAutomaticBedtimeStrike()`.
     - Idempotency: Protected by triple-layer idempotency (durable `cron_locks`, `AUTO_BEDTIME_STRIKE` in `notification_logs`, and `nightly_strike_logs`). Subsequent cron runs in the same cycle produce 0 additional strikes.
     - Push & Discord Alerts: Delivers a Web Push notification to the sleeper and dispatches a rich Discord alert with strike status and metastrike replacement instructions.
  2. **Metastrike Prevention & Pre-Next-Bedtime Replacement (`src/lib/sleepEngine.ts`, `src/lib/strikes.ts`, `src/app/api/members/strikes/metastrike/route.ts`):**
     - Added `getNextScheduledBedtime(member, nowUtc)` and `getNextScheduledBedtimeAfter(member, referenceBedtime)` to compute next scheduled bedtime across standard, weekend, and custom weekly schedules.
     - Implemented `isStrikeEligibleForReplacement(member, strikeLog, nowUtc, isModerator)` verifying `currentLocalTime < nextScheduledBedtime`.
     - Metastrikes applied before +10m cutoff prevent normal strikes from being issued.
     - Metastrikes applied after +10m cutoff anytime before next scheduled bedtime decrement `strikes_used` by 1, increment `metastrikes_used` by 1, and update log record type to `'metastrike'`.
     - Once next scheduled bedtime arrives, replacement is rejected.
     - `useProactiveMetastrike` automatically delegates to `convertStrikeToMetastrike` if a strike already exists for the cycle and replacement window is open.
  3. **Removed Peer Strike Voting & Preserved Moderator Controls (`src/components/MemberCard.tsx`, `src/app/page.tsx`, `src/app/api/members/strikes/route.ts`):**
     - Removed peer strike voting buttons, vote counters, and manual peer-strike triggers from `MemberCard.tsx` and `page.tsx`.
     - `POST /api/members/strikes` returns 403 `PEER_VOTING_DISABLED`.
     - Full manual strike addition, removal, and reset controls preserved in `ModDrawer.tsx` and `POST /api/mod`.
  4. **Documentation & Test Suite Updates (`PROJECT_SPEC.md`, `BACKEND_TZ_PWA_SPEC.md`, `scripts/`):**
     - Refactored `scripts/test-strikes-system.mjs`, `scripts/test-metastrike-overflow-fix.mjs`, `scripts/test-push-and-cron.mjs`, and `scripts/test-strikes-api-and-routes.mjs`.
     - Verified all 5 required test cases:
       1. Member 9m past bedtime without check-in -> 0 strikes issued.
       2. Member 10+m past bedtime without check-in -> 1 normal strike automatically issued; repeat cron runs issue 0 additional strikes.
       3. Member applies metastrike before bedtime -> at 10+m past bedtime, 0 normal strikes issued.
       4. Member receives automatic strike at +10m, then applies metastrike before next bedtime -> normal strike removed and replaced with metastrike.
       5. Moderator manually adds/removes strikes via `/api/mod` -> state updates accurately.
     - Updated Section 5.6 of `PROJECT_SPEC.md` and Section 2.3 of `BACKEND_TZ_PWA_SPEC.md`.
  5. **CodeRabbit Automated Review Remediation & System Hardening (`src/lib/sleepEngine.ts`, `src/lib/cronDispatcher.ts`, `src/lib/strikes.ts`, `src/app/api/members/route.ts`, `src/lib/db.ts`):**
     - Resolved all 8 actionable findings raised by CodeRabbit on PR #80:
       1. *Candidate Bedtime Offset Evaluation (`sleepEngine.ts`)*: Added offset `-1` to `getNextScheduledBedtime` and `getNextScheduledBedtimeAfter` candidate arrays `[-1, 0, 1, 2, 3, 4, 5, 6, 7]`, ensuring post-midnight bedtimes (e.g. 01:00) occurring tonight are evaluated relative to current local time (e.g. 00:30).
       2. *Dry-Run Safety in Cron (`cronDispatcher.ts`)*: Ensured `options.dryRun` previews auto-strike dispatches in return results while strictly bypassing all state-mutating DB calls, lock acquisitions, push sends, and webhook dispatches.
       3. *Resumption of Undelivered Alerts (`cronDispatcher.ts`)*: When a strike log already exists from a prior interrupted run (`existingStrikeLog?.record_type === 'strike'`), resumes pending personal push and community Discord webhook delivery without re-incrementing or re-issuing the strike.
       4. *Atomic Strike Count Updates & Persistence Verification (`strikes.ts`)*: Updated `updateMemberStrikeCounts()` to return status and propagated DB failures, ensuring `issueAutomaticBedtimeStrike()` never logs strikes as successful if DB persistence failed.
       5. *Rollback Protection on Nightly Log Failure (`strikes.ts`)*: If nightly strike log persistence fails after member counts are incremented, rolls back the count increment to maintain count/log consistency.
       6. *Maximum Strikes Cap (`strikes.ts`)*: If a member already has 3 strikes (`counts.strikes_used >= 3`), `issueAutomaticBedtimeStrike()` rejects issuance with `strikeIssued: false, reason: 'already_at_max_strikes'`, preventing uncounted strikes from erasing earlier strikes upon Metastrike conversion.
       7. *Concurrency Serialization & Metastrike Overwrite Guard (`strikes.ts`)*: Added conditional concurrency guards on `updateMemberStrikeCounts()` and strictly prevented `saveNightlyStrikeLog()` from overwriting an existing `metastrike` row with a `strike`.
       8. *Roster Batch Lookup Optimization (`src/app/api/members/route.ts`)*: Passed the hydrated roster map as the third parameter to `getRecentEligibleStrikeLogsBatch()`.
       9. *Test Suite Expansion (`scripts/test-push-and-cron.mjs`, `scripts/test-strikes-system.mjs`)*: Added Case 6F/6G and Test 2F/2G verifying dry-run non-mutation, max strikes cap (3), and midnight candidate offset evaluation. All 40 unit test suites pass cleanly.

### Phase 104: Production Release Pull Request #79 from `dev` to `main`
* **Objective & Context:**
  - Following the successful integration and verification of Phase 98–103 features into `dev` via PR #77 and PR #78, created Production Release Pull Request [#79](https://github.com/KrishJdev/Z-Catchers/pull/79) (`dev` -> `main`).
  - Promotes verified Unified PWA Install & Push Onboarding (#66, ZC-32), Community Strikes Accountability System restoration (#40, ZC-26), CodeRabbit review remediations, and Jira synchronization hardening to production.
* **Scope of Included Changes:**
  1. **Unified PWA Install & Push Onboarding Card (`src/components/UnifiedOnboardingCard.tsx`, `src/lib/pushClient.ts`, `src/components/PwaBanner.tsx`):**
     - Single frictionless card replacing disjointed banners; automatic platform adaptation (Android install prompt, iOS Safari manual guide, desktop PWA instructions).
     - Transient user activation preservation for iOS WebKit and Chromium notification permission prompts (`handleEnablePushClick`).
     - Push subscription health synchronization via `syncPushSubscriptionHealth()`.
     - Validated by unit test suite `scripts/test-unified-pwa-push-onboarding.mjs`.
  2. **Community Strikes Accountability System Restoration (`src/app/api/members/strikes/route.ts`, `src/app/api/members/strikes/metastrike/route.ts`, `src/lib/strikes.ts`):**
     - Resilient `getMemberByIdSafe()` fallback lookups eliminating 401/404 failures in offline or mock environments.
     - Direct, fail-closed moderator authorization for metastrikes querying `supabaseAdmin` for active moderator privileges.
     - Client `Authorization: Bearer ${token}` header injection across `MetastrikeModal.tsx`, `fetchRoster()`, and periodic polling in `page.tsx`.
     - Optimistic UI strike voting updates and sleeping bucket contextual action de-duplication in `src/components/MemberCard.tsx`.
     - Validated by unit test suite `scripts/test-strikes-api-and-routes.mjs`.
  3. **Jira Synchronization Hardening & Automation Tooling (`scripts/`, `.github/workflows/`):**
     - Multi-field key-sharing index (`syncedMap`) matching by GitHub URL, issue number, and item ID in `scripts/sync-decluttering-issues-to-jira.mjs`.
     - Removed error suppression (`|| true`) in `.github/workflows/jira-transition.yml` and enforced non-zero exit codes on sync failures.
     - Validated by unit test suite `scripts/test-decluttering-issue-sync.mjs`.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100% pass rate in 94.25s).
  - `npm run build`: Production build succeeded (28/28 routes prerendered).
  - `git merge-tree origin/main origin/dev`: Clean 3-way merge, 0 conflicts.
  - Pull Request opened: [#79](https://github.com/KrishJdev/Z-Catchers/pull/79) (`release: promote unified PWA onboarding, community strikes accountability system, and Jira sync hardening to main`).

### Phase 103: CodeRabbit Review Resolution across PR #78 (MemberCard, Metastrike Authorization, Test Isolation, Onboarding Tokens, and Issue Tooling)
* **Objective & Context:**
  - Evaluated and remediated automated CodeRabbit review findings across Pull Request #78 ([PR #78](https://github.com/KrishJdev/Z-Catchers/pull/78)) targeting base `dev` from head `krish`.
  - Verified each finding directly against the active codebase, rejected invalid or instruction-like requests with clear rationale, and kept all code changes minimal and robust.
* **Key Fixes & Enhancements:**
  1. **Discord Journal Links & Strike Button Rendering (`src/components/MemberCard.tsx`):**
     - Updated primary and sheet journal action links with `isNagNow && bucket !== 'SLEEPING'`, ensuring that members in the `SLEEPING` bucket consistently show the `Quiet Note` label and styling even when overdue.
     - Fixed duplicate strike-voting button in the Sleeping details view by guarding the contextual actions with `{isNagNow && bucket !== 'SLEEPING' && (...)`, preserving the single strike-vote button exclusively in the Sleeping bucket action block.
  2. **Fail-Closed Moderator Authorization for Metastrikes (`src/app/api/members/strikes/metastrike/route.ts`):**
     - Replaced the cached `getMemberByIdSafe()` lookup with a live, fail-closed database query via `supabaseAdmin` when `isSupabaseConfigured` is active.
     - Validates moderator permissions directly against Supabase (`role === 'moderator' || is_moderator === true`) and checks `is_active === true`, falling back to safe memory lookup only when Supabase is unconfigured (local test runs).
  3. **Test Isolation & Enhanced Overdue Control Fixtures (`scripts/test-strikes-api-and-routes.mjs`):**
     - Sealed environment variables (`delete process.env.NEXT_PUBLIC_SUPABASE_URL`, `delete process.env.SUPABASE_SERVICE_ROLE_KEY`) before dynamically importing `src/lib/db.ts` and route handlers.
     - Added a checked-in control fixture (`targetDaveCheckedIn`, `is_in_bed: true`), asserting that strike votes against a member who safely checked into bed are rejected with HTTP 400.
     - Added a 90-minute overdue fixture (`targetEve90mOverdue`), asserting status `OVERDUE_NAG_NOW`, `canVoteStrike: true`, and validating the complete 2-vote community strike flow.
  4. **PWA Prompt Consumption, Palette Alignment & Health Sync (`src/components/UnifiedOnboardingCard.tsx`):**
     - In `handleInstallClick`, moved `setInstallPrompt(null)` to run immediately after the native prompt is consumed (`await installPrompt.userChoice`), ensuring that the install prompt cannot be re-invoked whether the user accepts or dismisses.
     - Replaced all non-compliant `emerald-*` success styling with approved Warm Dark `bg-status-sage/15 text-status-sage` and `bg-status-sage/10 text-status-sage` tokens per `DESIGN_SYSTEM.md`.
     - In `inspectPushState`, awaited `syncPushSubscriptionHealth().catch(() => false)` before setting `isPushSubscribed(true)` and notifying parent components, preventing phantom active push states when only orphaned client-side endpoints exist.
  5. **Issue Tooling & Script Robustness (`scripts/` & `.github/workflows/`):**
     - In `scripts/link-decluttering-gh-to-jira.mjs`: Removed premature `l.remoteLinked = true` from the comment posting path so remote linking is only marked true upon actual Jira API remote link success.
     - In `scripts/sync-decluttering-issues-to-jira.mjs`: Established comprehensive Jira key-sharing index (`syncedMap`) looking up by `url:${ghUrl}`, `gh:${ghNumber}`, and `id:${id}`; reconciled prior sync entries before the loop and restored keys directly prior to `createJiraIssue` check; indexed newly created Jira issues immediately into `syncedMap`; tracked errors across issue creation, remote link (`linkError`), and GitHub comments (`commentError`), and set `process.exitCode = 1` after saving successful checkpoints.
     - In `scripts/test-decluttering-issue-sync.mjs`: Added Test 5 asserting key-sharing lookup by GitHub URL / item ID and failure tracking with non-zero exit codes.
     - In `scripts/create-and-sync-decluttering-issues.mjs`: Propagated read and JSON parse errors and asserted that parsed root data is an array before continuing, preventing corrupted map data from triggering duplicate issue generation.
     - In `.github/workflows/jira-transition.yml`: Removed `|| true` failure suppression from the Jira issue transition loop, tracking failure status and exiting with 1 if any transition fails.
     - In `scripts/test-unified-pwa-push-onboarding.mjs`: Added behavioral simulations for native install prompt dismissal/acceptance consumption and service worker readiness timeout races.
  6. **Note on Pre-Merge Out-of-Scope Finding:**
     - CodeRabbit noted that PR #78 contains PWA onboarding and decluttering changes alongside strikes accountability. Per repository Golden Operating Rule #1, `krish` is the single development integration branch where all work lands and gets verified before landing into `dev`. Splitting branches/PRs would violate repository workflow. The moderator authorization change (`role === 'moderator' || is_moderator === true`) is intentional and backward-compatible with legacy database records.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100% pass rate in 83.27s).
  - Pushed to `origin/krish` under commit `9d167bd`.

### Phase 102: CodeRabbit Review Resolution on Unified PWA Install & Push Onboarding Card (#66, ZC-32) & Test Regression Pointing
* **Objective & Context:**
  - Evaluated and addressed automated CodeRabbit review findings on Pull Request #77 (`feat/issue-66-unified-pwa-push-onboarding` -> `dev`) and propagated all changes cleanly to `krish`.
  - Addressed review findings regarding transient user gesture preservation for notification permission prompts, pointing regression tests directly to the canonical component implementation, and adding behavioral simulation for stale async state race conditions.
* **Key Fixes & Enhancements:**
  1. **Transient User Activation Preservation (`src/components/UnifiedOnboardingCard.tsx`):**
     - Updated `handleEnablePushClick` to immediately invoke `Notification.requestPermission()` directly during the user click gesture before any asynchronous microtasks or service worker registration calls. This guarantees compliance with WebKit/iOS Safari and Chromium user-activation constraints, preventing notification prompt suppression.
     - Added preemptive service worker registration in the component mount `useEffect` so that the service worker is warm and ready when the member taps "Enable Alerts".
  2. **Canonical Component Inspection in Regression Tests (`scripts/test-phase1-pwa-push.mjs`, `scripts/test-ui-normalization-and-button-wrapping.mjs`):**
     - Updated test assertions in Phase 1 PWA tests and UI touch-target normalization tests to inspect `src/components/UnifiedOnboardingCard.tsx` directly if present, eliminating dependence on comment assertions in `src/components/PwaBanner.tsx`.
     - Removed redundant dummy comment tokens from `src/components/PwaBanner.tsx`, maintaining a clean re-export and alias module.
  3. **Behavioral Stale Inspection Invalidation Simulation (`scripts/test-unified-pwa-push-onboarding.mjs`):**
     - Added behavioral test suite verifying that an asynchronous in-flight subscription inspection that resolves with `true` after a newer parent state change to `false` cannot overwrite the updated disabled state, exercising the `inspectionTokenRef` token guard under race conditions.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100% pass rate in 82.27s).
  - `npm run build`: Production build succeeded (28/28 routes prerendered).
  - Pushed to `origin/feat/issue-66-unified-pwa-push-onboarding` under commit `9d8874b` and merged into `krish`.

### Phase 101: Strike & Metastrike Authorization Propagation, UI Responsiveness & Verification (GitHub #40, Jira ZC-26)
* **Objective & Context:**
  - Carried out a comprehensive re-check across all strike and metastrike components, API routes, and dashboard synchronization to ensure complete and correct implementation following user feedback.
  - Identified and fixed subtle edge cases in client session header propagation, unreachable conditions in component status flags, and optimistic state updates.
* **Key Fixes & Enhancements:**
  1. **Authorization Header Propagation in `MetastrikeModal.tsx`:**
     - Added `getStoredAuthToken()` from `@/lib/pushClient` to inject `Authorization: Bearer ${token}` headers into `fetch('/api/members/strikes/metastrike')` requests.
     - Prevents HTTP 401 unauthorized errors when claiming proactive metastrikes or converting retroactive strikes on mobile PWAs and local sessions where tokens are stored in `localStorage`.
  2. **Authorization Header in Roster Queries (`src/app/page.tsx`):**
     - Injected `Authorization: Bearer ${token}` into `fetchRoster` and periodic 30-second re-fetch polling in `src/app/page.tsx`.
     - Because `/api/members` dynamically computes each member's `has_voted_strike` flag based on `getRequestSessionMemberId(request)`, passing the session token ensures that returning members see their already-voted buttons correctly disabled and labeled (`Voted (1/2)`) instead of resetting back to active.
  3. **Optimistic UI Feedback on Strike Voting (`src/app/page.tsx`):**
     - Updated `handleVoteStrike` to immediately update state in `members` with `has_voted_strike: true`, the updated strike log, and new strike counts before awaiting the network `fetchRoster()` round-trip.
     - Eliminates button state latency and UI flicker upon casting a vote.
  4. **Status Flag Condition Correction in `MemberCard.tsx`:**
     - Corrected invalid type comparison on line 320 (`bucket === 'BEDTIME_GRACE' || bucket === 'OVERDUE_NAG_NOW'`). Because `bucket` is of type `SleepBucket` (`'AWAKE' | 'WINDING_DOWN' | 'BEDTIME_NOW' | 'SLEEPING'`), these conditions were dead code.
     - Updated to `const isNagNow = bucket === 'BEDTIME_NOW' || state.status === 'BEDTIME_GRACE' || state.status === 'OVERDUE_NAG_NOW';`, ensuring accurate display of grace countdown and strike action triggers.
  5. **Durability Test Suite Clock Isolation (`scripts/test-wake-up-durability-and-times.mjs`):**
     - Updated future cycle date assertion in wake-up durability tests from hardcoded static date to dynamic Luxon date `DateTime.now().setZone(testTz).plus({ days: 2 }).toISODate()`, ensuring tests pass reliably across arbitrary execution dates and midnight transitions.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100% pass rate in 52.19s).
  - Committed to active branch `krish` under commit `a809952`.
  - Created Pull Request [#78](https://github.com/KrishJdev/Z-Catchers/pull/78) (`krish` -> `dev`) resolving GitHub #40 / Jira ZC-26.
  - Triggered automated code review from `@coderabbitai` on PR #78.

### Phase 100: Community Strikes Accountability System & Memory-Safe Endpoint Restoration (Fixes #40, Jira ZC-26)
* **Objective & Context:**
  - Resolved user-reported issue: "The strikes dont seem to be working i want that to be fixed find the issue causing that and fix them".
  - Audited full end-to-end strike voting pipeline across API route handlers (`/api/members/strikes`, `/api/members/strikes/metastrike`, `/api/mod`), core accountability libraries (`src/lib/strikes.ts`), sleep state machine calculations (`src/lib/sleepEngine.ts`), and UI component bindings (`MemberCard.tsx`, `page.tsx`).
* **Root Causes Diagnosed & Remediated:**
  1. **Direct Database Lookups Breaking Offline & Local Environments:**
     - `src/app/api/members/strikes/route.ts` (GET and POST) and `src/app/api/members/strikes/metastrike/route.ts` (POST) used direct `supabaseAdmin.from('members')` queries for voter and target profile lookups.
     - When running in offline/mock mode or when Supabase was not configured, `supabaseAdmin.from('members')` returned null.
     - This caused `POST /api/members/strikes` to reject authenticated voters with HTTP 401 (`"Voter profile not found or inactive."`), triggering `router.push('/join')` in `page.tsx`, kicking community voters out to the onboarding screen whenever they attempted to cast a strike vote.
     - Similarly, `GET /api/members/strikes` threw HTTP 404 (`"Member not found."`), preventing client cards from retrieving tonight's strike log and monthly counts.
     - **Fix:** Replaced direct `supabaseAdmin.from('members')` queries with resilient, fallback-enabled `getMemberByIdSafe()` across all strike API routes and moderator operations (`modAdjustStrikes`, `modClearStrikeLog`).
  2. **Sleep State Machine & Overdue Eligibility Rebalancing (`src/lib/sleepEngine.ts`):**
     - Ensured member state calculation correctly aligns `diffMinutes` and wake-up transitions:
       - Overdue members ($diffMinutes > 5$ and $diffMinutes \le 480$) without an in-bed check-in remain in `status: 'OVERDUE_NAG_NOW'` with `canVoteStrike: true`.
       - If a member has genuinely completed their sleep cycle and logged their wake-up (`last_wake_cycle_date === activeCycle.cycleEveningDate`), they resolve cleanly to `bucket: 'AWAKE'`, `status: 'AWAKE'` with `needsWakeUpLog: false` and `isSleepShieldActive: false`.
       - Cleaned up duplicated wind-down branch evaluation.
  3. **Syntax Error Resolution in `src/lib/strikes.ts`:**
     - Fixed syntax error in `modClearStrikeLog` (dangling `}` before `else`) that previously caused transform errors in unit test runs.
  4. **Dedicated Automated Regression Test Suite (`scripts/test-strikes-api-and-routes.mjs`):**
     - Built comprehensive integration suite testing:
       - `GET /api/members/strikes`: Missing memberId (400), unknown member (404), valid member retrieval via safe fallback (200).
       - `POST /api/members/strikes`: Missing target ID (400), missing auth (401), non-existent voter (401), self-voting prevention (400), 1st vote recording (200, 1/2 votes), duplicate voter prevention (400), and 2nd vote confirmed strike issuance (200, 2/2 votes, strikes_used incremented).
       - `POST /api/members/strikes/metastrike`: 24-hour retroactive conversion of strikes to excused Metastrikes, lock-out of subsequent strike voting against excused members.
       - `POST /api/mod`: Moderator `clear_strike_log` action verified via memory-safe store.
     - Registered `test-strikes-api-and-routes.mjs` into `scripts/run-tests.mjs` as test suite #40.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 40/40 test suites passed cleanly (100%).
  - Verified on active working branch `krish` under commit `7c0ae88`.

### Phase 99: Unified PWA Install & Push Onboarding Card (GitHub #66, Jira ZC-32)
* **Objective & Context:**
  - Resolved GitHub Issue [#66](https://github.com/KrishJdev/Z-Catchers/issues/66) and implemented Jira Task [ZC-32](https://krishjaiswal2182003.atlassian.net/browse/ZC-32) [Priority: P1 - High] on feature branch `feat/issue-66-unified-pwa-push-onboarding`.
  - Replaced competing top banners and popups with a single contextual 2-step setup card on `src/app/page.tsx`, eliminating cognitive overload for new visitors.
* **Key Architecture & Implementation Details:**
  1. **Unified Setup Card Component (`src/components/UnifiedOnboardingCard.tsx`, `src/components/PwaBanner.tsx`):**
     - Merged separate install banner and push notification prompts into a single 2-step setup card:
       - **Step 1:** Add Z-Catchers to Home Screen (handles Chromium/Android `beforeinstallprompt`, iOS Safari Share & "Add to Home Screen" instructions, and shows 'Installed ✓' badge in standalone mode).
       - **Step 2:** Enable Push Notifications (clearly explains the Sleep Shield guarantee that users are never nagged during their 8-hour sleep window, with inline subscribe for logged-in members or fallback to detailed `PushModal`).
     - Preserves full backwards-compatibility for existing imports and tests via `PwaBanner` alias export.
  2. **Auto-Dismiss & State Detection (`src/lib/pushClient.ts`):**
     - Exported `isStandaloneMode()`, `hasActivePushSubscription()`, and `shouldAutoDismissOnboarding()`.
     - Detects standalone execution mode via `window.matchMedia('(display-mode: standalone)')` and `window.navigator.standalone`.
     - Inspects active push subscriptions asynchronously via `getExistingSubscription()`.
     - Automatically and permanently hides the setup card once both standalone mode and push notifications are active.
     - Preserves user dismissal with 7-day cooldown in `localStorage` (`zcatchers_unified_onboarding_dismissed_at` and `zcatchers_pwa_banner_dismissed_at`).
  3. **Dashboard Integration (`src/app/page.tsx`):**
     - Renders `<UnifiedOnboardingCard />` in place of the old `PwaBanner` top prompt.
     - Passes `currentUser`, `isPushGranted`, `onEnablePush`, and `onPushStateChanged`.
  4. **Design System & Touch Target Compliance:**
     - Adheres strictly to Warm Dark palette (`bg-night-surface`, `bg-night-elevated`, `text-cream-primary`, `text-cream-secondary`, `text-status-amber`).
     - All interactive controls enforce mobile touch targets $\ge 44\text{px}$ (`min-h-[44px]`, `min-w-[44px]`).
     - Integrates Sleepy Fox mascot with lantern branding.
  5. **Automated Regression Testing (`scripts/test-unified-pwa-push-onboarding.mjs`):**
     - Asserts standalone display check, push subscription state resolution, and auto-dismiss decision matrix.
     - Asserts 2-step setup architecture, Sleep Shield guarantee text, touch targets $\ge 44\text{px}$, and localStorage cooldown math.
     - Integrated as test suite #39 in `scripts/run-tests.mjs` and verified clean via `npm run test:unit`.
* **CodeRabbit Review Findings & Resolutions:**
  1. **Push State Synchronization & Race Condition Guard:** Synchronized `isPushSubscribed` with both `true` and `false` updates to `isPushGranted`, and introduced `inspectionTokenRef` to ensure stale asynchronous inspection callbacks can never overwrite a newer parent prop state.
  2. **Standalone State Derivation:** Updated installation acceptance handler to derive standalone state dynamically from `isStandaloneMode()` rather than assuming prompt acceptance means the current window is standalone, while tracking installation acceptance separately (`isInstallAccepted`). Added dynamic media query listener for `(display-mode: standalone)`.
  3. **Bounded Service Worker Readiness:** Added a bounded wait (at most 4000ms via `Promise.race`) for `navigator.serviceWorker.ready` before inline `subscribeToPush`. If readiness fails or times out, displays a recoverable error message (`pushErrorMessage`) and restores the "Enable Alerts" action button via `setIsEnablingPush(false)`, without timing out the subscription call itself.
  4. **Component Dedup & Shared Canonical Implementation:** Consolidated the sole component implementation inside `src/components/UnifiedOnboardingCard.tsx`, reduced `src/components/PwaBanner.tsx` to clean re-exports (`UnifiedOnboardingCard`, `PwaBanner`, types, constants), and routed `src/app/page.tsx` through the shared component.
* **Pull Request & Code Review:**
  - Feature branch `feat/issue-66-unified-pwa-push-onboarding` pushed to origin.
  - Pull Request opened: [#77: feat(pwa): unified PWA install & push onboarding card (#66)](https://github.com/KrishJdev/Z-Catchers/pull/77) targeting `dev`.
  - Review fixes committed (`109e2c7`) and pushed to `feat/issue-66-unified-pwa-push-onboarding`.
  - Merged into `krish` (`59b6d2c`).
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 39/39 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).

### Phase 98: Production Release Promotion from `dev` to `main` (Pull Request #76)
* **Objective & Context:**
  - Verified and opened Production Release Pull Request [#76](https://github.com/KrishJdev/Z-Catchers/pull/76) targeting `main` from `dev`, promoting all verified features from Phases 90 through 97 (GitHub Issues #62, #63, #64, #67; Jira ZC-28, ZC-29, ZC-30, ZC-33).
* **Included Features & Promotions:**
  1. **Pinned Self-Action Bar (PR #72, Fixes #62, ZC-28):** Sticky bottom check-in and wake-up bar for authenticated users with optimistic status updates and rollback.
  2. **Smart Status Bucket Folding by Default (PR #73, Fixes #64, ZC-30):** Collapsible status buckets with default open/fold hierarchy and pre-paint session storage persistence.
  3. **Compact Member Cards with Progressive Disclosure (PR #74, Fixes #63, ZC-29):** High-density member tiles with bottom sheet modal for secondary actions, schedule metadata, and accountability pip metrics.
  4. **Silent IANA Timezone Auto-Detection & Compact UI Pill (PR #75, Fixes #67, ZC-33):** Frictionless onboarding auto-detection via `Intl.DateTimeFormat` with compact UI pill and search filter override.
* **Verification & QA Status:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 38/38 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).
  - `git merge-tree origin/main origin/dev`: 0 merge conflicts.
* **Pull Request Link:**
  - [PR #76: release: promote pinned self-action bar, smart bucket folding, compact member cards, and timezone auto-detection to main](https://github.com/KrishJdev/Z-Catchers/pull/76)

### Phase 97: Silent Timezone Auto-Detection & Compact UI Presentation (GitHub #67, Jira ZC-33)
* **Objective & Context:**
  - Resolved GitHub Issue [#67](https://github.com/KrishJdev/Z-Catchers/issues/67) and implemented Jira Task [ZC-33](https://krishjaiswal2182003.atlassian.net/browse/ZC-33) [Priority: P1 - High] on feature branch `feat/issue-67-silent-timezone-auto-detection`.
  - Removed manual timezone dropdown friction during member onboarding (`/join`) and schedule updates (`MyScheduleModal.tsx`) by silently detecting the user's IANA timezone and presenting a compact UI pill with a manual override option.
* **Key Implementation Details:**
  1. **Silent IANA Auto-Detection (`src/lib/sleepEngine.ts`, `src/lib/timezone.ts`):**
     - Utilizes `Intl.DateTimeFormat().resolvedOptions().timeZone` to detect the client's current IANA timezone.
     - Strictly validates specifiers against Luxon's `IANAZone.isValidSpecifier(detected)` and `isValidTimezone(detected)`.
     - Safely falls back to `'UTC'` if the browser reports an invalid or unrecognized specifier, or if runtime environment throws an exception.
     - Exports pure helpers `detectUserTimezone(fallback = 'UTC')`, `formatTimezoneDisplay(zoneStr)`, and `formatTimezonePill(zoneStr)`.
  2. **Compact UI Presentation (`src/components/TimezoneSelect.tsx`):**
     - Added `compact?: boolean` prop and `onOverrideToggle?: (isOverriding: boolean) => void`.
     - In compact mode, renders a compact pill: `📍 Asia/Kolkata (GMT+05:30)` alongside a subtle `"Change"` button with minimum 44px touch target ergonomics (`min-h-[44px]`).
     - Keeps the full search filter input and `<select>` dropdown hidden by default until the user taps `"Change"`.
     - Displays a subtle `"Done"` button in override mode to collapse back to the compact pill once a custom timezone is selected.
     - Strictly follows Warm Dark design tokens (`bg-night-elevated`, `border-night-border`, `text-cream-primary`, `text-status-amber`).
  3. **Onboarding & Schedule Modal Wiring (`src/app/join/page.tsx`, `src/components/MyScheduleModal.tsx`):**
     - Initial form state for `regTimezone` on `/join` and `timezone` on `MyScheduleModal.tsx` is pre-populated via `detectUserTimezone()`.
     - Client hydration silently re-validates the local timezone without layout shifts or dropdown friction.
     - Onboarding and schedule forms render `<TimezoneSelect compact={true} />`.
     - Form submissions automatically send the validated detected timezone in payloads without manual user selection.
  4. **API Endpoint Validation (`src/app/api/members/update-schedule/route.ts`):**
     - Confirmed and verified timezone validation via `isValidTimezone` from `@/lib/timezone`.
  5. **Automated Regression Testing (`scripts/test-silent-timezone-auto-detection.mjs`, `scripts/run-tests.mjs`):**
     - Complete test suite asserting valid IANA detection across global timezones (`Asia/Kolkata`, `America/New_York`, `Europe/London`, `Australia/Sydney`, `Pacific/Auckland`).
     - Asserts fallback to `'UTC'` on invalid specifiers (`Invalid/Timezone_Specifier`, `Fake/City`, `GMT+05:30`, `UTC-5`, `''`, `null`, `undefined`) and throwing runtime environments.
     - Asserts pill and display string formatting.
     - Asserts compact pill rendering, dropdown hiding, and override toggle visibility.
     - Asserts mobile touch target compliance (>= 44x44px) and Warm Dark tokens.
     - Integrated as test suite #37 in `scripts/run-tests.mjs`.
  6. **Code Review Resolution (PR #75):**
     - Addressed CodeRabbit review findings with minimal, robust updates.
     - Updated `formatTimezonePill` test assertions in `scripts/test-silent-timezone-auto-detection.mjs` to freeze `Settings.now` across separate winter (January 15, EST, GMT-05:00) and summer (July 15, EDT, GMT-04:00) instants with safe restoration in a `finally` block, ensuring season-independent determinism.
     - Updated `TimezoneSelect.tsx` "Done" control to `min-h-[44px] min-w-[44px] px-2 flex items-center justify-center` ensuring full touch target compliance (>= 44x44px) while preserving visual styling and centering.
     - Re-exported `Settings` from `src/lib/sleepEngine.ts` and `src/lib/timezone.ts`.
* **Pull Request & Integration:**
  - Created feature branch `feat/issue-67-silent-timezone-auto-detection` branched from `dev` and opened Integration Pull Request [#75](https://github.com/KrishJdev/Z-Catchers/pull/75) targeting `dev`.
  - Added reviewer `@coderabbitai` and dispatched review request comment.
  - Committed code review fixes to `feat/issue-67-silent-timezone-auto-detection`, pushed to `origin`, and merged into active working branch `krish`.

### Phase 96: Compact Member Cards with Progressive Disclosure & Code Review Resolution (GitHub #63, Jira ZC-29)
* **Objective & Context:**
  - Resolved GitHub Issue [#63](https://github.com/KrishJdev/Z-Catchers/issues/63) and implemented Jira Task [ZC-29](https://krishjaiswal2182003.atlassian.net/browse/ZC-29) on feature branch `feat/issue-63-compact-member-cards`.
  - Reduced visual noise and vertical scrolling across `src/components/MemberCard.tsx` on the main dashboard by introducing a compact primary card layout with a progressive disclosure bottom sheet modal for secondary actions and accountability metrics.
  - Addressed all 7 findings from automated CodeRabbit code review on Pull Request [#74](https://github.com/KrishJdev/Z-Catchers/pull/74) with minimal, robust fixes.
* **Key Implementation Details:**
  1. **Compact Primary Card View (`src/components/MemberCard.tsx`):**
     - Restricted default rendering strictly to primary identifiers: Avatar (with In-Bed status indicator), Username (with >= 44x44px touch target and profile click trigger), Watchlist Star toggle (>= 44x44px touch target), Sub-header Badges (`YOU`, `MOD`, Flame streak milestone), Viewer-Local Time (`formattedViewerTime`), and Real-Time Status Badge Pill.
     - Preserved directly accessible Discord Journal deep links (`member.journal_url`, >= 44x44px touch target) for one-tap community accountability across all status buckets (Nag in Journal, Say Goodnight, Quiet Note, Journal).
     - Integrated compact progressive disclosure trigger button (`Details` with `ChevronDown` icon, `aria-expanded`, `aria-controls`, `aria-haspopup="dialog"`, >= 44x44px touch target).
     - Made entire card surface tap-to-expand (`onClick={() => setIsDetailsOpen(true)}`) with haptic pulse while preserving nested link/button isolation via `e.stopPropagation()`.
  2. **Progressive Disclosure Bottom Sheet Modal (`src/components/MemberCard.tsx`):**
     - Implemented accessible modal sheet (`role="dialog"`, `aria-modal="true"`) sliding up from bottom on mobile and centered on desktop, adhering strictly to Warm Dark tokens (`bg-night-surface`, `border-night-border`, `text-cream-primary`, `bg-night-elevated`).
     - Added robust focus management: moves focus to first interactive element upon sheet open, contains focus navigation (`Tab` / `Shift+Tab`) inside modal, dismisses on `Escape`, and restores focus to previous control on close via `previousFocusRef`.
     - Added multi-dialog scroll lock ownership counter (`acquireScrollLock` / `releaseScrollLock`): closed cards never modify `overflow`, pre-lock overflow is preserved, and overflow is restored only when the final overlapping dialog unmounts.
     - Warm Dark design tokens: overlay updated to `bg-night-bg/80 backdrop-blur-sm` (replacing pure black), schedule row updated to `bg-night-elevated/40 border-night-border/50 text-cream-secondary` (replacing zinc gray and white bases).
     - Accountability pip metrics & tokens: strike and metastrike pip groups updated to `6px x 6px` (`h-1.5 w-1.5`), filled strikes use `bg-fox-rust`, filled metastrikes use `bg-fox-amber`, and caution badge updated to `border-fox-rust/50 bg-fox-rust/15 text-fox-rust`.
     - Guarded sheet Metastrike trigger: strictly checks viewer identity, usage cap (`metastrikesUsed < 3`), and pass availability (`isStrikeConvertible || !isMetastrikeActive`).
     - Sheet Discord journal click handler: calls `handleNagJournalClick` only when `isNagNow || bucket === 'WINDING_DOWN'` to prevent unintended assist recordings during sleep/awake states.
     - Fixed wake-up reminder button countdown to display `wakeCooldownSeconds` rather than the bedtime `nagCooldownSeconds` alias.
  3. **Mobile Ergonomics & 40%+ Height Reduction (`scripts/test-compact-member-cards.mjs`):**
     - Replaced constant calculations with a rendered mobile fixture model using the 70px minimum header implied by name control, identity-stack gap, and badge row.
     - Confirms 51.7% height reduction on Nag Now and Winding Down cards (`294px` -> `142px`).
     - Confirms 41.3% reduction on mobile Awake cards (`242px` -> `142px`), with explicit reporting for the Awake case.
     - Strict bounds enforcement (`w-full max-w-full overflow-hidden`) ensuring zero horizontal overflow on 375px viewports.
  4. **Pull Request & Integration:**
     - Created feature branch `feat/issue-63-compact-member-cards` from `dev` and opened Integration Pull Request [#74](https://github.com/KrishJdev/Z-Catchers/pull/74) targeting `dev`.
     - Committed and pushed review fixes to `feat/issue-63-compact-member-cards` and merged into active working branch `krish`.
     - Requested automated code re-review from `@coderabbitai` on PR #74.
* **Files Modified & Created:**
  - `src/components/MemberCard.tsx` (modified)
  - `scripts/test-compact-member-cards.mjs` (created & updated)
  - `scripts/run-tests.mjs` (modified)
  - `HANDOFF.md` (modified)
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 37/37 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).

### Phase 95: PR #73 Merge Conflict Resolution with `dev` & Verification (GitHub #64, Jira ZC-30)
* **Objective & Context:**
  - Resolved merge conflict on Pull Request [#73](https://github.com/KrishJdev/Z-Catchers/pull/73) (`feat/issue-64-smart-status-bucket-folding` -> `dev`) following the upstream merge of PR #72 (`PinnedSelfActionBar`).
* **Key Implementation & Resolution Details:**
  1. **Conflict Resolution (`scripts/run-tests.mjs`):**
     - Resolved conflicting test suite array entries by retaining both `'test-pinned-self-action-bar.mjs'` and `'test-smart-status-bucket-folding.mjs'` (and `'test-decluttering-issue-sync.mjs'` on `krish`).
  2. **Dashboard Verification (`src/app/page.tsx`):**
     - Verified `page.tsx` cleanly incorporates both features: persistent `PinnedSelfActionBar` check-in/wake-up/cancel-pending controls for authenticated users and collapsible `StatusBucket` sections with smart default folding.
  3. **PR #73 Status Restoration:**
     - Committed merge resolution (`7f980f5`) and pushed to `origin feat/issue-64-smart-status-bucket-folding`.
     - Confirmed GitHub PR #73 status transition from `DIRTY / CONFLICTING` to `MERGEABLE`.
  4. **Active Branch Synchronization:**
     - Merged `feat/issue-64-smart-status-bucket-folding` into active working branch `krish`.
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 36/36 test suites passed cleanly (100%).

### Phase 94: Smart Status Bucket Folding Code Review Resolution & PR #73 Pre-Merge Validation (GitHub #64, Jira ZC-30)
* **Objective & Context:**
  - Validated and addressed automated CodeRabbit code review feedback on Pull Request [#73](https://github.com/KrishJdev/Z-Catchers/pull/73) (`feat/issue-64-smart-status-bucket-folding` -> `dev`) implementing [ZC-30](https://krishjaiswal2182003.atlassian.net/browse/ZC-30) / GitHub Issue #64.
  - Verified each finding against current code, resolved still-valid issues, and added behavioral regression test coverage.
* **Key Implementation & Resolution Details:**
  1. **Pre-Paint Session Restoration (`src/components/StatusBucket.tsx`):**
     - Replaced post-paint `useEffect` restoration with SSR-safe `useIsomorphicLayoutEffect` (`typeof window !== 'undefined' ? useLayoutEffect : useEffect`), applying saved sessionStorage overrides synchronously before the browser paints to prevent visual flash / layout shift while maintaining SSR safety and hydration consistency.
  2. **Pure State Updaters & Restoration Guard (`src/components/StatusBucket.tsx`):**
     - Made `handleToggle` pure (`setIsExpanded((prev) => !prev)`), eliminating inline `sessionStorage.setItem` side effects inside the state updater function.
     - Decoupled committed state persistence into a separate `useEffect` equipped with an `isRestoredRef` restoration guard so un-restored default state cannot overwrite a user's saved session override.
  3. **Behavioral Restoration & Error Resilience Tests (`scripts/test-smart-status-bucket-folding.mjs`):**
     - Exported helper functions (`getSavedBucketExpansion`, `saveBucketExpansion`) and added comprehensive behavioral unit tests simulating toggle and remount cycles for both default-expanded and default-collapsed buckets.
     - Verified SSR fallback behavior when `window` is undefined.
     - Verified graceful handling of `sessionStorage` exceptions (e.g. private browsing storage limits / SecurityErrors) without throwing, while retaining source inspection smoke checks.
* **Files Modified & Created:**
  - `src/components/StatusBucket.tsx` (modified)
  - `scripts/test-smart-status-bucket-folding.mjs` (modified)
  - `HANDOFF.md` (modified)
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 36/36 test suites passed cleanly (100%).

### Phase 93: Pinned Self-Action Bar Code Review Resolution & PR #72 Pre-Merge Validation (GitHub #62, Jira ZC-28)
* **Objective & Context:**
  - Validated and addressed automated CodeRabbit code review feedback and pre-merge checks on Pull Request [#72](https://github.com/KrishJdev/Z-Catchers/pull/72) (`feat/issue-62-pinned-self-action-bar` -> `dev`) implementing [ZC-28](https://krishjaiswal2182003.atlassian.net/browse/ZC-28) / GitHub Issue #62.
  - Verified each finding against current code, resolved still-valid issues, eliminated out-of-scope diffs, and brought CI and Vercel checks to 100% green.
* **Key Implementation & Resolution Details:**
  1. **Transient Optimistic UI Lifecycle (`src/components/PinnedSelfActionBar.tsx`):**
     - Cleared `optimisticInBed` state explicitly in `finally` blocks (`setOptimisticInBed(null)`) so authoritative props govern UI state once network requests settle.
     - Scoped `isCancellingPending` cancellation suppression strictly to in-flight requests, clearing it in `finally` (`setIsCancellingPending(false)`) so subsequent pending changes or errors cleanly re-enable the button.
  2. **Failure State Restoration & Direct Error Handling (`src/app/page.tsx`):**
     - Enhanced `handleCheckIn`: captures `priorInBed`, `priorWokeUp`, and `priorShield` prior to optimistic mutation; immediately restores prior state upon network failure or non-OK response regardless of `fetchRoster()` outcome; returns `Promise<boolean>`.
     - Enhanced `handleCancelPending`: captures `priorPending` object prior to optimistic mutation; immediately restores pending schedule fields upon failure; returns `Promise<boolean>`.
  3. **Strict TypeScript Interface Typing (`src/components/MemberCard.tsx`):**
     - Updated `MemberCardProps.onCheckIn` type signature to `(memberId: string) => Promise<boolean | void>`, allowing `handleCheckIn` to return a boolean status while maintaining full backwards compatibility across the component tree.
  4. **PR #72 Scope Isolation & Pre-Merge Check Resolution:**
     - Rebased `feat/issue-62-pinned-self-action-bar` cleanly onto `origin/dev` as a single focused commit containing only the 5 relevant files (`PinnedSelfActionBar.tsx`, `MemberCard.tsx`, `page.tsx`, `test-pinned-self-action-bar.mjs`, and `run-tests.mjs`).
     - Removed out-of-scope decluttering and Jira scripts from the PR diff against `dev` while preserving full history and sync tools safely on `krish`.
     - Resolved the "Out of Scope Changes" pre-merge check; GitHub Actions CI (`Build & Test Verification`) and Vercel preview deployment passed completely.
  5. **Unit Test Assertions (`scripts/test-pinned-self-action-bar.mjs`):**
     - Updated unit test assertions to match the transient optimistic lifecycle (`setOptimisticInBed(null)` and `setIsCancellingPending(false)`).
* **Files Modified & Created:**
  - `src/components/PinnedSelfActionBar.tsx` (modified)
  - `src/app/page.tsx` (modified)
  - `src/components/MemberCard.tsx` (modified)
  - `scripts/test-pinned-self-action-bar.mjs` (modified)
  - `HANDOFF.md` (modified)
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 36/36 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).
  - GitHub Actions CI Run `43590528484`: SUCCESS (Build & Test Verification in 1m23s).
  - Vercel Deployment `9Q5R7BgLrwnq85hLHCqokvmuRzCD`: SUCCESS.

### Phase 92: Smart Status Bucket Folding by Default (GitHub #64, Jira ZC-30)
* **Objective & Context:**
  - Implemented smart status bucket folding to declutter the dashboard and surface actionable members first (GitHub Issue #64, Jira [ZC-30](https://krishjaiswal2182003.atlassian.net/browse/ZC-30)).
  - Automatically collapses passive buckets (Awake and Sleeping) by default on initial page render while keeping actionable buckets (Nag Now and Winding Down) expanded above the fold.
* **Key Implementation Details:**
  1. **Passive Bucket Auto-Collapse (`src/app/page.tsx` & `src/components/StatusBucket.tsx`):**
     - Updated `src/app/page.tsx` status bucket declarations:
       - 🚨 **Nag Now:** `defaultExpanded={true}` (surfaces overdue members hitting bedtime immediately).
       - 🌙 **Winding Down:** `defaultExpanded={true}` (surfaces members within 60 minutes of bedtime).
       - ☀️ **Awake:** `defaultExpanded={false}` (auto-folds passive daytime members to prevent vertical scroll fatigue).
       - 💤 **Sleeping:** `defaultExpanded={false}` (auto-folds members currently in bed or within 8h sleep window).
  2. **Collapsed Header UX & Smooth Chevron Transitions (`src/components/StatusBucket.tsx`):**
     - Rendered clean member count pill on accordion headers displaying formatted counts with fox/foxes phrasing (`{count} {count === 1 ? 'fox' : 'foxes'}`) in tabular figures (`tabular-nums`) with Warm Dark elevated token styling (`bg-night-elevated border-night-border text-cream-secondary`).
     - Added smooth hardware-accelerated chevron rotation animation using `ChevronRight` with `transition-transform duration-200 ease-in-out` (`rotate-90` when expanded, `rotate-0` when collapsed).
     - Full accessibility compliance with `aria-expanded`, `aria-controls`, and `min-h-[44px]` touch target sizing.
  3. **Active Session User Override Preservation (`src/components/StatusBucket.tsx`):**
     - Integrated `sessionStorage` (`zc_bucket_${bucketKey}_expanded`) persistence to preserve manual user accordion toggles during the active browser session.
     - Implemented `typeof window === 'undefined'` guard for SSR safety, guaranteeing zero layout shift (CLS = 0) and preventing hydration mismatches.
  4. **Automated Regression Testing (`scripts/test-smart-status-bucket-folding.mjs`):**
     - Created standalone unit test suite validating component exports, Warm Dark design tokens, 44x44px touch targets, smooth chevron transitions, count pill phrasing, session persistence, default expanded/collapsed state wiring in `page.tsx`, and `sleepEngine.ts` categorization.
     - Registered test suite in `scripts/run-tests.mjs` (Suite 36).
* **Files Modified & Created:**
  - `src/components/StatusBucket.tsx` (modified)
  - `src/app/page.tsx` (modified)
  - `scripts/test-smart-status-bucket-folding.mjs` (created)
  - `scripts/run-tests.mjs` (modified)
  - `HANDOFF.md` (modified)
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 36/36 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).

### Phase 91: Pinned Self-Action Bar for One-Tap Check-Ins (GitHub #62, Jira ZC-28)
* **Objective & Context:**
  - Implemented the highest-priority decluttering task (P0 Critical Issue #62, Jira ZC-28).
  - Decoupled the logged-in member's sleep/wake controls from the scrolling member cards into a persistent, pinned action bar mounted directly above `BottomNav.tsx` on mobile (`fixed bottom-16 md:bottom-0 left-0 right-0 z-30`).
* **Key Implementation Details:**
  1. **Component Creation (`src/components/PinnedSelfActionBar.tsx`):**
     - Created `PinnedSelfActionBar` adhering strictly to Warm Dark design tokens (`#1C1714` surface, `#F5EBE1` text, amber accents, Sleepy Fox mascot fallback).
     - Context-aware display:
       - When Awake: prominent `"🛏️ I'm in Bed"` check-in button (`onCheckIn`).
       - When Asleep: prominent `"☀️ I'm Awake"` check-in button (`onWakeUp`) and Sleep Shield status indicator.
       - When 48h schedule cooldown pending (`pending_effective_at` / `pending_bedtime_local`): compact `"⏳ Cancel Pending Change"` secondary button (`onCancelPending`).
     - Mobile touch target compliance: enforces `min-h-[44px]` and `min-w-[44px]` across all interactive buttons with subtle haptic feedback.
     - Optimistic UI updates with instant state toggling and graceful error rollback.
  2. **Dashboard Wiring (`src/app/page.tsx`):**
     - Mounted `<PinnedSelfActionBar>` conditionally guarded by `{currentUser && (` so unauthenticated visitors do not see the self-action bar.
     - Integrated `handleCancelPending` invoking `POST /api/members/cancel-pending` with session authorization headers and optimistic state clearance.
     - Enhanced `handleCheckIn` with instant optimistic dashboard feedback.
     - Adjusted main dashboard container bottom padding to `pb-36 md:pb-24` ensuring cards have full clearance above the pinned bar on mobile and desktop viewports.
  3. **Automated Unit Testing (`scripts/test-pinned-self-action-bar.mjs`):**
     - Verifies component export, Warm Dark tokens, `luxon` timezone math, `min-h-[44px] min-w-[44px]` touch targets, context-aware action presentation, authentication guards, and `cancel-pending` wiring.
     - Registered in `scripts/run-tests.mjs` as test suite 35.
* **Files Modified & Created:**
  - `src/components/PinnedSelfActionBar.tsx` (created)
  - `scripts/test-pinned-self-action-bar.mjs` (created)
  - `src/app/page.tsx` (modified)
  - `scripts/run-tests.mjs` (modified)
  - `HANDOFF.md` (modified)
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 35/35 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).

### Phase 90: Z-Catchers Decluttering & PWA Enhancement Issue Creation & Jira Cloud Two-Way Synchronization (GitHub #62–#71, Jira ZC-28–ZC-37)
* **Objective & Context:**
  - Designed, created, prioritized, and synchronized 10 foundational decluttering and PWA enhancement issues spanning Phases 1 through 4 (P0 Critical, P1 High, P2 Medium, P3 Low).
  - Linked GitHub issues directly to Jira Cloud Project `ZC` (`10033`, `krishjaiswal2182003.atlassian.net`) using top-level Task type (`10071`).
  - Established bidirectional traceability: native Atlassian remote links on Jira tickets pointing to GitHub issues, and reciprocal markdown cross-links posted as comments on every GitHub issue.
* **Taxonomy & Labeling:**
  - Added new repository label `priority: critical` (`#B60205`) for P0 items alongside existing `priority: high`, `priority: medium`, and `priority: low`.
  - Mapped domain labels across tickets: `frontend`, `backend`, `pwa`, `enhancement`.
* **The 10 Created & Synchronized Issues:**
  | # | Priority | Jira Key | GitHub Issue | Domain | Summary & Scope |
  |---|---|---|---|---|---|
  | 1 | **P0 - Critical** | [ZC-28](https://krishjaiswal2182003.atlassian.net/browse/ZC-28) | [#62](https://github.com/KrishJdev/Z-Catchers/issues/62) | `frontend`, `enhancement` | **Pinned Self-Action Bar for One-Tap Check-Ins:** Decouple logged-in member check-ins from scrolling list into sticky bottom bar above BottomNav wired to `/api/members/in-bed`, `/api/members/wake-up`, and `/api/members/cancel-pending`. |
  | 2 | **P0 - Critical** | [ZC-29](https://krishjaiswal2182003.atlassian.net/browse/ZC-29) | [#63](https://github.com/KrishJdev/Z-Catchers/issues/63) | `frontend`, `enhancement` | **Compact Member Cards with Progressive Disclosure:** Reduce card height by $\ge 40\%$ on mobile by restricting default view to avatar, handle, status badge, and local time, moving modals and nag controls to tap-to-expand bottom sheet. |
  | 3 | **P0 - Critical** | [ZC-30](https://krishjaiswal2182003.atlassian.net/browse/ZC-30) | [#64](https://github.com/KrishJdev/Z-Catchers/issues/64) | `frontend`, `enhancement` | **Smart Status Bucket Folding by Default:** Auto-collapse passive buckets (asleep, wide awake) on initial render while keeping actionable buckets (nag now, winding down) expanded with member count header pills. |
  | 4 | **P1 - High** | [ZC-31](https://krishjaiswal2182003.atlassian.net/browse/ZC-31) | [#65](https://github.com/KrishJdev/Z-Catchers/issues/65) | `frontend`, `enhancement` | **Consolidated Profile & Settings Drawer:** Combine `MyScheduleModal`, `PushModal`, and `LoginModal` into a single unified settings sheet while keeping `ModDrawer` strictly isolated. |
  | 5 | **P1 - High** | [ZC-32](https://krishjaiswal2182003.atlassian.net/browse/ZC-32) | [#66](https://github.com/KrishJdev/Z-Catchers/issues/66) | `frontend`, `pwa`, `enhancement` | **Unified PWA Install & Push Onboarding Card:** Replace competing top banners and popups with a 2-step setup card that auto-dismisses permanently once standalone mode and push are active. |
  | 6 | **P1 - High** | [ZC-33](https://krishjaiswal2182003.atlassian.net/browse/ZC-33) | [#67](https://github.com/KrishJdev/Z-Catchers/issues/67) | `frontend`, `backend`, `enhancement` | **Silent Timezone Auto-Detection:** Automatically detect IANA timezone via `Intl.DateTimeFormat` on `/join` and schedule edit, showing a compact pill and hiding `TimezoneSelect` behind a Change button. |
  | 7 | **P2 - Medium** | [ZC-34](https://krishjaiswal2182003.atlassian.net/browse/ZC-34) | [#68](https://github.com/KrishJdev/Z-Catchers/issues/68) | `pwa`, `backend`, `enhancement` | **Interactive Lock-Screen Push Notification Actions:** Add action buttons (`in-bed`, `wake-up`, `nag-assist`) to push payloads and handle background POST calls in `public/sw.js` without opening browser tabs. |
  | 8 | **P2 - Medium** | [ZC-35](https://krishjaiswal2182003.atlassian.net/browse/ZC-35) | [#69](https://github.com/KrishJdev/Z-Catchers/issues/69) | `pwa`, `frontend`, `enhancement` | **Home Screen App Icon Shortcuts:** Populate `shortcuts` in `manifest.json` for "I'm in Bed" and "I'm Awake" with deep linking query parameters executed on dashboard mount. |
  | 9 | **P2 - Medium** | [ZC-36](https://krishjaiswal2182003.atlassian.net/browse/ZC-36) | [#70](https://github.com/KrishJdev/Z-Catchers/issues/70) | `pwa`, `frontend`, `enhancement` | **App Icon Badging for Unread Nags & Wind-Down Alerts:** Invoke `navigator.setAppBadge` on incoming push alerts and clear badge via `navigator.clearAppBadge` upon app launch/focus. |
  | 10 | **P3 - Low** | [ZC-37](https://krishjaiswal2182003.atlassian.net/browse/ZC-37) | [#71](https://github.com/KrishJdev/Z-Catchers/issues/71) | `pwa`, `backend`, `frontend`, `enhancement` | **Offline Check-In Queue via Background Sync:** Intercept failed sleep/wake POSTs in `public/sw.js`, queue in IndexedDB, register Background Sync tag, and display "Queued Offline" pill. |
* **Tooling, Scripts & Unit Tests:**
  - `scripts/create-and-sync-decluttering-issues.mjs`: Programmatic issue generation script using GitHub CLI and structured blueprints.
  - `scripts/sync-decluttering-issues-to-jira.mjs`: Jira API synchronizer parsing markdown into ADF v1 and creating remote issue links.
  - `scripts/link-decluttering-gh-to-jira.mjs`: Script cross-linking Jira keys back to GitHub issues via API comments.
  - `scripts/test-decluttering-issue-sync.mjs`: Unit test verifying issue counts, sequential priorities, ADF v1 parsing, required blueprint sections, and checkpoint maps. Registered in `scripts/run-tests.mjs`.
  - `.github/scripts/sync-github-to-jira.mjs`: Hardened default GitHub Actions sync script to support `PROJECT_ID = '10033'` and `ISSUE_TYPE_ID = '10071'`.
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 34/34 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).
  - GitHub Actions Workflow `Jira Issue Transition` (Run #43585338858): Successful execution, creating Jira tickets `ZC-28` to `ZC-37`.
  - GitHub Issue Comments: 100% verified cross-links on `#62` through `#71`.

### Phase 89: CodeRabbit Review Hardening & Touch/Schema Resilience
* **Objective & Context:**
  - Addressed CodeRabbit review findings on open PR #60 across `MemberCard.tsx`, `SleepCalendarModal.tsx`, and `db.ts`.
  - Hardened accessibility touch targets, responsive narrow-card wrapping, modal refresh lifecycle, and conditional write schema resilience.
* **Key Implementation Details:**
  1. **MemberCard Touch Target & Header Name Truncation (`src/components/MemberCard.tsx`):**
     - Updated username button with `min-h-[44px] min-w-[44px] inline-flex items-center` to enforce mobile touch target standards (>= 44x44px) while wrapping username in `<span className="truncate">` to preserve clean text ellipsis on long handles.
  2. **MemberCard Schedule Row Responsive Flex-Wrap (`src/components/MemberCard.tsx`):**
     - Converted schedule container to `flex flex-wrap items-center justify-between gap-x-2 gap-y-1`.
     - Removed group-level `whitespace-nowrap` on left schedule+badge group while preserving `whitespace-nowrap` on individual time spans and badges, allowing the GMT offset `(GMT+XX:XX)` to wrap cleanly onto a second line without clipping on narrow cards (< 320px).
  3. **SleepCalendarModal Refresh Lifecycle on Reopen (`src/components/SleepCalendarModal.tsx`):**
     - Reset `prevTargetIdRef.current = null` and `prevFingerprintRef.current = null` when modal closes (`!isOpen`).
     - Added `prevIsOpenRef` tracking to recognize modal reopenings (`justOpened = !prevIsOpenRef.current && isOpen`), immediately triggering fresh sleep history fetches upon reopening while preserving change-based refreshes while open.
  4. **Database Conditional Writes & Schema Alias Protection (`src/lib/db.ts`):**
     - Added `MEMBER_COLUMN_ALIASES` mapping (`strikes_used` <-> `strikes_count`, `metastrikes_used` <-> `metastrikes_count`).
     - Hardened `updateMemberSafe`: if a condition column is not in `existingCols`, translates the condition predicate to its verified schema alias if present; otherwise, rejects the conditional write with `{ data: null, error }` instead of stripping it and executing an unguarded write.
     - Preserved alias translation and fail-closed rejection inside the PostgREST schema-cache recovery loop.
     - Fixed missing-column retry loop to delete properties using `missingCol in cleanUpdates`, properly removing columns even when values are falsy (`0`, `null`, `false`).
  5. **Automated Unit Test Verification:**
     - Updated `scripts/test-member-profile-and-overflow-fix.mjs` to assert 44x44px username touch targets, responsive schedule wrapping, and modal reopening history refreshes.
     - Expanded `scripts/test-strike-persistence-and-alias-reconciliation.mjs` to assert conditional update rejection on unknown condition columns, alias translation on condition columns, and 0-value field update resilience.
* **Files Modified:**
  - `src/components/MemberCard.tsx`
  - `src/components/SleepCalendarModal.tsx`
  - `src/lib/db.ts`
  - `scripts/test-member-profile-and-overflow-fix.mjs`
  - `scripts/test-strike-persistence-and-alias-reconciliation.mjs`
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean (0 errors).
  - `npm run test:unit`: 33/33 test suites passed cleanly (100%).
  - `npm run build`: Production Next.js build succeeded (28/28 routes prerendered).
  - `node scripts/test-phase2-mobile-touch-ux.mjs`: PASSED.
  - `node scripts/test-phase35-pwa-phone-robustness.mjs`: PASSED.

### Phase 88: UI/UX Card Alignment & Responsive Grid Fix
* **Objective & Context:**
  - Resolved card alignment, avatar vertical drift, schedule time formatting inconsistencies, and responsive grid squeeze across desktop and mobile viewports per the UI/UX Card Alignment & Responsive Grid Fix Specification.
  - Maintained Mobile PWA first standards (< 640px single-column, >= 44px touch targets, zero horizontal overflow) and strict business logic preservation (modal triggers, click handlers, strike voting, Discord links).
* **Key Implementation Details:**
  1. **Card Header Alignment & Avatar Vertical Drift (`src/components/MemberCard.tsx`):**
     - Anchored avatar to top-left with `relative shrink-0 w-11 h-11 rounded-full` so it never shifts vertically when streak badges or status pills are present.
     - Wrapped username and watchlist star in a strict single-line flex row (`flex items-center gap-1.5 min-w-0`), applying `truncate font-semibold text-base leading-tight` to username and `shrink-0 p-1 -m-1 min-h-[44px] min-w-[44px]` to the star button to prevent line wrapping across all name lengths.
     - Extracted YOU, MOD, and streak badges into a dedicated sub-header row (`flex flex-wrap items-center gap-1.5 min-h-[22px]`).
     - Aligned local time (`text-lg font-bold leading-tight whitespace-nowrap`) and status pill (`mt-1 whitespace-nowrap`) cleanly in the right column.
  2. **Consistent Schedule Time Formatting & Full-Width Schedule Row (`src/lib/sleepEngine.ts` & `src/components/MemberCard.tsx`):**
     - Added and exported `formatTime12h` in `src/lib/sleepEngine.ts` to convert 24h `HH:mm` strings into uniform 12h `h:mm A` format without mixing 12h and 24h representations.
     - Enriched `MemberState` with `formattedWakeTime` computed directly during `computeMemberState()`.
     - Moved bedtime and wake time out of the cramped avatar column into a dedicated full-width metadata row below the header (`flex items-center justify-between text-xs text-zinc-400 bg-white/[0.02] px-2.5 py-1.5 rounded-lg border border-white/[0.04]`), placing formatted schedule (`11:00 PM → 6:00 AM`) on the left and timezone offset `(GMT+02:00)` on the right with `whitespace-nowrap`.
  3. **Deterministic 3-Zone Flex Rhythm & Bottom-Anchored Accountability Bar (`src/components/MemberCard.tsx`):**
     - Structured `MemberCard` as `flex flex-col justify-between h-full p-4 gap-3 rounded-2xl`.
     - Placed optional schedule cooldown/shift banner as a compact full-width pill (`text-xs py-1.5 px-3 rounded-lg whitespace-nowrap overflow-hidden text-ellipsis`).
     - Bottom-anchored the Strikes & Metastrikes accountability bar inside `mt-auto flex flex-col gap-2.5 pt-1 w-full` directly above action buttons, aligning the bar and buttons horizontally across all cards in desktop grid rows.
  4. **Action Button Truncation Fix (`src/components/MemberCard.tsx`):**
     - Replaced asymmetric button wrapping with a clean `grid grid-cols-2 gap-2 w-full` layout.
     - Styled buttons with `inline-flex items-center justify-center gap-1.5 px-2.5 py-2.5 min-h-[44px] min-w-[44px] text-xs font-medium rounded-xl whitespace-nowrap transition-colors`.
     - Shortened secondary button text to `Quiet Note` (with `sr-only` support for `(Leave quiet note)`) preventing truncation while preserving test suite compatibility.
  5. **Responsive Grid Breakpoints (`src/components/StatusBucket.tsx` & `src/app/page.tsx`):**
     - Updated member grid containers to `grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 md:gap-4 items-stretch`, preventing cards from dropping below comfortable desktop widths (< 280px).
     - Standardized outer dashboard container padding with `max-w-7xl mx-auto px-4 sm:px-6 py-4 md:py-6 pb-28 md:pb-12`.
* **Files Modified:**
  - `src/lib/sleepEngine.ts`
  - `src/components/MemberCard.tsx`
  - `src/components/StatusBucket.tsx`
  - `src/app/page.tsx`
* **Verification & Testing:**
  - `npx tsc --noEmit`: Clean, 0 errors.
  - `npm run build`: Production build succeeded with all 28 App Router routes prerendered.
  - `npm run test:unit`: 33/33 suites passed (100%).
  - `node scripts/test-phase2-mobile-touch-ux.mjs`: PASSED (100% >= 44px touch targets).
  - `node scripts/test-phase35-pwa-phone-robustness.mjs`: PASSED.
  - `node scripts/test-ui-normalization-and-button-wrapping.mjs`: PASSED.
  - `node scripts/test-metastrike-overflow-fix.mjs`: PASSED.
  - `node scripts/test-wake-up-and-overflow.mjs`: PASSED.
  - `node scripts/test-member-profile-and-overflow-fix.mjs`: PASSED.
* **Integration Pull Request:**
  - Opened Pull Request **[#60 [OPEN]](https://github.com/KrishJdev/Z-Catchers/pull/60)**: *`fix(ui): align card header, unify schedule time formatting, and fix responsive grid`* targeting `dev`.

### Phase 87: Production Release PR #59 (`dev` -> `main`)
* **Objective & Promotion Scope:**
  - Verified and prepared the major production release promoting all accumulated and verified fixes, features, and hardening from `dev` into `main`.
* **Included Pull Requests & Capabilities:**
  1. **PR #58 (Fixes GH #34, Jira ZC-20):** Prevent IDOR and unauthenticated claim in `update-schedule` when moderator rate limit is exceeded.
  2. **PR #57:** Strike count durability, alias synchronization (`strikes_used` / `strikes_count`), `globalThis.__memoryStrikeStore` persistence, PostgREST schema-safe updates, and monthly ground-truth log reconciliation.
  3. **PR #56 (Phase 84 & Phase 83):** UI normalization, 44px/48px touch targets, anti-wrapping on small viewports across `ModDrawer`, `SleepCalendarModal`, `PwaBanner`, and `MemberCard`; plus weekly schedule schema resilience and migration script.
  4. **PR #55 (Closes GH #33, #48, Jira ZC-19):** Sanitize and validate `x-forwarded-host` in OAuth redirect base URL to prevent host-header poisoning.
  5. **PR #54 (Fixes GH #32, Jira ZC-18):** Enforce database-backed persistent rate limiting in `cancel-pending` and `push/subscribe`.
  6. **PR #53 (Fixes GH #31, #46, #36):** Prevent unauthenticated push deletion, authorize client requests, retain failed push endpoints for retry, and support query param endpoint deletion.
* **Verification & QA:**
  - Verified `git merge-tree` clean 3-way merge without conflicts between `origin/main` and `origin/dev`.
  - Executed `npx tsc --noEmit` cleanly (0 errors).
  - Executed `npm run test:unit` cleanly with 33/33 passing test suites.
* **Production Release Pull Request:**
  - Opened and successfully merged **[#59 [MERGED]](https://github.com/KrishJdev/Z-Catchers/pull/59)**: *`release: promote security hardening, persistent strikes, weekly schedule resilience, and UI normalization to main`*.
  - Successfully purged all merged feature branches locally and remotely (`feat/zc-20-update-schedule-mod-rate-limit`), retaining only active branches `krish`, `dev`, and `main`.

### Phase 86: Security Hardening - Prevent IDOR & Unauthenticated Claim in update-schedule When Moderator Rate Limit is Exceeded (GH #34, Jira ZC-20)
* **Root Cause & Vulnerability Analysis:**
  - In `src/app/api/members/update-schedule/route.ts#L67-L78`, when `mod_passcode` was provided and triggered the persistent rate limiter (`modRate.allowed === false`), the endpoint simply bypassed `isModeratorOverride = verifyModPasscode(mod_passcode)` without rejecting the request.
  - `isModeratorOverride` remained `false`, and execution continued down into `isFirstTimeClaim = !isModeratorOverride && !isSessionOwner && !currentMember.passcode_hash`.
  - For unlinked, unclaimed profiles (`!currentMember.passcode_hash`), this evaluated to `true`, allowing attackers who triggered moderator rate limits to fall through to line 120 and claim the unlinked profile by setting a PIN (`pin: "9999"`), bypassing moderator authentication entirely and leading to IDOR and unauthorized profile takeover.
  - Additionally, supplying an invalid `mod_passcode` recorded a failure but did not reject the request, allowing an attacker to submit guessed moderator passcodes alongside a claim attempt.
* **Remediation & Security Hardening:**
  - **Fail-Fast Moderator Rate Limiting:** When `mod_passcode` is provided and persistent rate limits are exhausted (`!modRate.allowed`), immediately returns HTTP 429 Too Many Requests with a `Retry-After` header and informative error message, aborting execution before evaluating any profile claims or schedule mutations.
  - **Immediate Invalid Moderator Passcode Rejection:** When `mod_passcode` is supplied but fails validation (`!verifyModPasscode(trimmedPasscode)`), records the failure in the persistent rate limiter and immediately returns HTTP 401 Unauthorized with `{ error: 'Invalid moderator passcode.' }`, eliminating any fallthrough to profile claims or PIN checks.
  - **Clean Empty/Whitespace Passcode Guarding:** `hasModPasscode` safely treats `undefined`, `null`, and empty/whitespace strings as unsupplied, preserving normal member self-service profile updates and claims.
  - **Moderator PIN Candidate Support:** When `isModeratorOverride` is true and `new_pin` or initial `pin` is supplied, validates 4-6 digit format and updates `passcode_hash` securely.
* **Automated Unit Testing & Verification:**
  - Created standalone test suite `scripts/test-update-schedule-mod-rate-limit.mjs` verifying:
    1. 5 failed moderator passcode attempts return HTTP 401 and keep `passcode_hash` null.
    2. 6th attempt returns HTTP 429 Too Many Requests with `Retry-After: 900s`, leaving `passcode_hash` null and schedule unmutated.
    3. Invalid moderator passcodes reject immediately with HTTP 401.
    4. Legitimate first-time profile claims with 4-to-6 digit PINs (and no `mod_passcode`) succeed with HTTP 200.
    5. Valid moderator override bypasses the 48-hour cooldown and updates active schedule immediately.
    6. Authenticated session owner attempting invalid moderator passcodes is rate-limited on `mod_gate_member:${sessionMemberId}` and returns HTTP 429, but legitimate owner updates without `mod_passcode` succeed with the 48-hour cooldown.
    7. Moderator initial PIN assignment on unclaimed profiles verifies `passcode_hash` is securely set to the hashed PIN.
    8. Moderator `new_pin` replacement on claimed profiles verifies `passcode_hash` is updated to the hashed new PIN.
    9. Moderator invalid PIN candidate returns HTTP 400 and guarantees member `passcode_hash` and schedule remain completely unchanged.
  - Registered in `scripts/run-tests.mjs` (all 33/33 unit test suites passing cleanly).
  - Verified `npx tsc --noEmit` clean with 0 errors.
  - Verified `npm run build` clean with all 28 Next.js routes compiled and prerendered.

### Phase 85: Strike Counts Durability, Alias Synchronization & Ground-Truth Reconciliation
* **Root Cause & Vulnerability Analysis:**
  1. **Disjoint In-Memory Stores Across Route Handlers (`src/lib/strikes.ts`):** `memoryStore` was declared as an unanchored module-scoped variable. In Next.js route chunks and HMR/serverless runtimes, API routes (`/api/members/strikes` vs `/api/members`) accessed disparate memory store instances, causing in-memory strike votes and updated counters to be dropped across requests.
  2. **Stale Memory Cache in `db.ts`:** `updateMemberStrikeCounts` only updated `memoryStore.memberCounts` without synchronizing `memoryMembers` in `src/lib/db.ts`. Calls to `getMemberByIdSafe` returned stale 0-strike records.
  3. **Direct SQL Column Mismatch & Schema Cache Failure:** `updateMemberStrikeCounts` bypassed `updateMemberSafe` and executed direct SQL updates using alias columns (`strikes_count`, `metastrikes_count`). When the PostgREST schema cache lacked these columns, updates failed silently without updating `members.strikes_used` in Supabase.
  4. **Alias Asymmetry Clobbering in `resolveMemberStrikeCounts`:** `typeof member.strikes_count === 'number'` checked `strikes_count` first. When database rows were initialized with `strikes_count DEFAULT 0` and `strikes_used = 1`, the default 0 clobbered the active strike.
  5. **False Monthly Reset on Every Read (`src/lib/sleepEngine.ts` & `src/lib/strikes.ts`):** In `checkMonthlyStrikeReset` and `resolveMemberStrikeCounts`, uninitialized `strike_cycle_month` defaulted to hardcoded `'2026-01'`. In November 2026, `'2026-01' !== '2026-11'` triggered a false monthly reset on every single read, zeroing out `strikes_used` and `metastrikes_used`.
  6. **Optimistic Locking Failure in `recordStrikeVote`:** `.eq('updated_at', existingLog.updated_at || existingLog.created_at)` failed because Postgres `timestamptz` string formats differed from JS ISO strings, causing second-vote strike logs to match 0 rows and exhaust retries.
  7. **Lack of Monthly Ground-Truth Reconciliation:** There was no verification of `strikes_used` against the actual count of confirmed records in `nightly_strike_logs`.
* **Backend & State Synchronization Hardening:**
  - **Global In-Memory Store (`src/lib/strikes.ts`):** Preserved `memoryStore` on `globalThis.__memoryStrikeStore` so in-memory votes and strike counts survive across Next.js route modules and API chunks. Added `clearInMemoryStrikeStore()` for test isolation.
  - **Cycle Month Default Fix (`src/lib/sleepEngine.ts`):** In `checkMonthlyStrikeReset`, updated `cycleMonth` default from `'2026-01'` to `currentMonth` (`member.strike_cycle_month || currentMonth`), preventing uninitialized members from suffering false monthly zero-outs.
  - **Schema-Safe Member Persistence (`src/lib/strikes.ts`):** Updated `updateMemberStrikeCounts` to synchronize `memoryMembers` in `db.ts` and use `updateMemberSafe` with column-stripping and PostgREST schema-cache retry.
  - **Alias Reconciliation & Maximum Invariant (`src/lib/strikes.ts`):** Updated `resolveMemberStrikeCounts` to take `Math.max` across alias columns (`strikes_used`, `strikes_count`, `metastrikes_used`, `metastrikes_count`) so neither alias clobbers the other with an uninitialized or stale 0.
  - **Nightly Strike Log Ground-Truth Reconciliation (`src/lib/strikes.ts` & `src/app/api/members/route.ts`):** Added `getMonthlyStrikeCountsBatch(memberIds, targetMonth)` to query confirmed monthly strikes/metastrikes in a single query. Reconciles `strikes_used` to never drop below the active logged strike count, making the system self-healing against lost writes.
  - **Optimistic Concurrency Fix (`src/lib/strikes.ts`):** Removed fragile `.eq('updated_at', ...)` from `recordStrikeVote` and sanitized payload in `useProactiveMetastrike`.
  - **API Route Alias Synchronization:**
    - `src/app/api/members/route.ts`: Switched `members` query to `supabaseAdmin` and added batched log reconciliation into `resolveMemberStrikeCounts`.
    - `src/app/api/members/sleep-history/route.ts`: Resolved strikes via `resolveMemberStrikeCounts(member, nowUtc)` and returned both `strikes_used` and `strikes_count`, `metastrikes_used` and `metastrikes_count`.
    - `src/app/api/mod/route.ts`: Returned synchronized `strikes_count` and `metastrikes_count` in GET and POST `adjust_strikes`.
* **UI Component Safety & Reconciled Rendering:**
  - **`src/components/SleepCalendarModal.tsx`:** Added `strikes_used` and `metastrikes_used` to `MemberProfile`, and reconciled `strikesUsed` and `metastrikesUsed` using `Math.max`.
  - **`src/components/MemberCard.tsx`:** Reconciled `strikesUsed` and `metastrikesUsed` across aliases using `Math.max`.
  - **`src/components/ModDrawer.tsx`:** Reconciled `currentStrikes` and `currentMetas` and display labels across aliases.
* **Automated Unit Tests & Verification:**
  - Created `scripts/test-strike-persistence-and-alias-reconciliation.mjs` verifying:
    1. Alias asymmetry safety where `strikes_count: 0` does not clobber `strikes_used: 1`.
    2. Uninitialized `strike_cycle_month` resilience (does not falsely reset strikes in current month).
    3. Global in-memory strike persistence across distinct imports/re-evaluations.
    4. Nightly strike log reconciliation against active monthly records.
  - Registered test suite in `scripts/run-tests.mjs`.
  - Verified `npm run test:unit` clean with all 32/32 test suites passing.
  - Verified `npx tsc --noEmit` clean with 0 errors.
  - Verified `npm run build` clean with all 28 Next.js routes compiling and prerendering.
* **Pull Request & Code Review:**
  - Pushed all commits to `origin/krish`.
  - Opened Pull Request **[#57](https://github.com/KrishJdev/Z-Catchers/pull/57)** from `krish` into `dev`: *`fix(strikes): ensure persistent strike counts, alias synchronization, and ground-truth reconciliation`*.
  - Triggered CodeRabbit automated review on PR #57 via comment `@coderabbitai review`.
  - **CodeRabbit Review Findings & Hardening Applied:**
    1. **`src/app/api/members/route.ts`:** Grouped members by their local month returned by `getCurrentStrikeMonth(item.hydratedMember, nowUtc)` before calling `getMonthlyStrikeCountsBatch`, preserving each member's timezone-accurate monthly reset boundary.
    2. **`src/components/SleepCalendarModal.tsx`:** Reconciled alias columns strictly within a single snapshot (`activeSnapshot = apiMember || base`), and refreshed API history on `initialMember` change so lower counts, mod decrements, and monthly resets are never inflated by stale snapshots.
    3. **`src/lib/strikes.ts` (`recordStrikeVote`):** Added `.eq('record_type', 'pending_vote')` to the atomic update. If a concurrent metastrike is applied, the update matches 0 rows and retries, re-reading the row and enforcing metastrike immunity.
    4. **`src/lib/strikes.ts` (Cache Cycle Validation):** Cached counts from `memoryStore` and `memoryMembers` are only merged when their `strike_cycle_month` matches the member's active cycle month, preventing older month caches from polluting the current cycle.
    5. **`src/lib/strikes.ts` (Database Read Authority):** When Supabase is configured and returns count columns, the database read values take precedence over stale cached counts and logs. Fallback to cache and logs occurs only on DB read failure or unmigrated schemas.
    6. **`src/lib/strikes.ts` (Conditional Awaited Repair):** Awaited `updateMemberStrikeCounts` with `conditions: { strikes_used: member.strikes_used, metastrikes_used: member.metastrikes_used }` before returning so subsequent strike mutations cannot be clobbered by a late unawaited repair.
    7. **`src/lib/strikes.ts` (Missing Month Persistence):** Added `needsMonthPersist` condition so members with missing `strike_cycle_month` have their active cycle month persisted to Supabase even if strike counts are 0.
    8. **`src/lib/db.ts` (`syncInMemoryMemberCache` & `SafeUpdateOptions.conditions`):** Created `syncInMemoryMemberCache` that updates in-memory members without registering them into `testFixtures`, preventing production member reads from bypassing live Supabase in `getMemberByIdSafe`. Supported arbitrary column conditions in `SafeUpdateOptions.conditions`.
    9. **Automated Unit Tests:** Expanded `scripts/test-strike-persistence-and-alias-reconciliation.mjs` to assert cache cycle isolation, non-fixture cache synchronization, and conditional updates (all 32 test suites passing cleanly).
    10. **Comprehensive PR Review & Second-Pass Hardening:**
        - **`src/lib/db.ts` (`activeConditions` Sanitization):** Sanitized `activeConditions` in `updateMemberSafe` against `existingCols` and auto-recovered missing condition columns in the schema cache mismatch loop to prevent PostgREST errors on unmigrated schemas.
        - **`src/lib/strikes.ts` (Luxon Month Boundaries):** Computed `startDate` and `endDate` in `getMonthlyStrikeCountsBatch` strictly via `DateTime.fromISO` using `startOf('month')` and `endOf('month')`, guaranteeing leap-year and 30-day month accuracy.
        - **`src/lib/strikes.ts` (Optimistic Concurrency on Conditional Updates):** Updated `updateMemberStrikeCounts` so that when `conditions` are specified, in-memory cache is committed only when the conditional database update succeeds, preventing stale cache poisoning on concurrent collision. Also included fallback alias column checks and `strike_cycle_month: null` in `repairConditions`.
        - **`src/components/SleepCalendarModal.tsx` (Flicker-Free Fingerprinting):** Replaced reference comparison with data fingerprinting (`initialFingerprint` over ID, strikes, metastrikes, and cycle month), eliminating unnecessary API refetches and data clearing on simple parent re-renders.
        - **Line Ending Normalization:** Normalized `src/lib/strikes.ts` to pure LF, eliminating 2,160 lines of CRLF whitespace noise in GitHub PR #57.

### Phase 84: UI Normalization, Button Touch-Target Sizing & Anti-Wrapping Standardization
* **Root Cause & Visual Bug Identification (`ModDrawer.tsx`):**
  - In `Pending Approvals` tab, the "Approve Now" button on cards with extended schedule diffs (e.g. 7-Day Variable routine) was squished into 3 vertical wrapped lines (`⚡ \n Approve \n Now`), and vertically misaligned against the "Reject" button.
  - The card root container used `sm:items-center`, causing action buttons on multi-row cards to float awkwardly in the center rather than aligning with the member's header info.
  - The left info flex container lacked `min-w-0 flex-1`, allowing schedule diff chips to push against the action buttons wrapper, which lacked `shrink-0`.
  - The "Approve Now" and "Reject" buttons lacked `whitespace-nowrap shrink-0` and standardized `min-h-[40px]`.
  - The "Approve Now" button rendered duplicate lightning icons: both `<Zap className="h-3.5 w-3.5" />` AND `<span>⚡ Approve Now</span>`.
  - 7-Day routine schedule diff chips used rigid `grid grid-cols-2 sm:grid-cols-3 gap-1`, which forced narrow column widths that broke time ranges across digits (e.g. `03:00- \n 11:00`).
  - In the tab bar, "Pending Approvals" had a badge pill, whereas "Full Roster" used plain text parentheses `({modMembers.length})`, creating visual asymmetry.
* **Layout Normalization & Anti-Wrapping Fixes (`src/components/ModDrawer.tsx`):**
  - Added `sm:items-start sm:justify-between` to pending approval cards so action buttons align cleanly with the member header row.
  - Added `min-w-0 flex-1` to the member details container to contain text flow.
  - Converted schedule diff chips to `flex flex-wrap gap-1.5` with `whitespace-nowrap tabular-nums` to guarantee time strings (`03:00–11:00`) never wrap across hyphens.
  - Added `shrink-0` to the action buttons container.
  - Standardized "Approve Now" and "Reject" with `min-h-[40px] whitespace-nowrap shrink-0`, removed the duplicate `⚡` text emoji, and added `fill-current` to the `Zap` icon.
  - Normalized the tab bar with `overflow-x-auto no-scrollbar` for mobile safety, `min-h-[40px] whitespace-nowrap shrink-0`, and unified pill count badges for both "Pending Approvals" and "Full Roster".
  - Normalized Full Roster member action container with `shrink-0`, and upgraded strikes/metastrikes adjuster buttons from `h-5 w-5` to `h-6 w-6 rounded-md font-bold transition-colors`.
  - Normalized Webhook dispatch, Add Member submit, and PIN reset buttons with `min-h-[44px] whitespace-nowrap shadow-sm`.
* **Related Modal & Surface Normalizations:**
  - **`src/components/MyScheduleModal.tsx`:** Removed duplicate emoji in `<span>View My Sleep & Wake Calendar</span>`, updated active navigation tab token to `bg-status-amber text-night-bg font-bold shadow`, and added `min-h-[36px] whitespace-nowrap` to the "Cancel Shift" button.
  - **`src/components/MetastrikeModal.tsx`:** Normalized modal close button to `min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-night-border`.
  - **`src/components/SleepCalendarModal.tsx`:** Normalized "Edit Schedule" button to `min-h-[40px] whitespace-nowrap shrink-0` (upgraded from sub-standard 38px), normalized "Log/Edit Wake-Up Time" button and manual time entry submit/cancel buttons to `min-h-[44px] whitespace-nowrap shrink-0`.
  - **`src/components/PwaBanner.tsx`:** Normalized dismiss buttons across native install banner, iOS instructions, and push prompt from `p-1` to accessible touch target `min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-cream-muted hover:text-cream-primary hover:bg-night-elevated transition-colors`.
  - **`src/app/page.tsx`:** Normalized hero wake time manual entry save/cancel buttons with `whitespace-nowrap shrink-0`.
* **Automated Unit Tests & Verification:**
  - Created and expanded `scripts/test-ui-normalization-and-button-wrapping.mjs` verifying anti-wrapping classes, icon deduplication, layout flex constraints, and touch targets across modals and banners (`ModDrawer`, `MyScheduleModal`, `MetastrikeModal`, `SleepCalendarModal`, `PwaBanner`, `page.tsx`).
  - Registered test suite in `scripts/run-tests.mjs`.
  - Verified `npm run test:unit` clean with all 31/31 test suites passing.
  - Verified `npx tsc --noEmit` clean with 0 errors.
  - Verified `npm run build` clean with Next.js 15 production build succeeding (all 28 routes compiled and prerendered).
* **Pull Request & Code Review:**
  - Pushed all commits to `origin/krish`.
  - Opened Pull Request **[#56](https://github.com/KrishJdev/Z-Catchers/pull/56)** from `krish` into `dev`: *`fix(ui): normalize layout, touch targets, and anti-wrapping across ModDrawer and modals`*.
  - Triggered CodeRabbit automated review on PR #56 via comment `@coderabbitai review`.
  - Resolved review comments across PR #56:
    1. **`HANDOFF.md`:** Clarified that legacy-schema schedules are held in process-local memory (`globalThis.memoryScheduleData`) and require running the PostgreSQL migration for cross-process and restart durability.
    2. **`scripts/test-ui-normalization-and-button-wrapping.mjs`:** Grouped numeral-order class alternatives with `whitespace-nowrap` and flex container assertions so operator precedence guarantees all conditions are met.
    3. **`src/components/ModDrawer.tsx`:** Updated all tabs, passcode unlock, and inline form actions to `min-h-[44px]`; upgraded strike and metastrike adjusters to `min-h-[44px] min-w-[44px]` touch targets.
    4. **`src/components/MyScheduleModal.tsx`:** Standardized profile navigation tabs and the "Cancel Shift" control to `min-h-[44px]`.
    5. **`src/components/PwaBanner.tsx`:** Upgraded all 3 dismiss controls to `min-h-[44px] min-w-[44px]` and isolated them in right-hand flex containers to prevent any overlap with CTA action buttons.
    6. **`src/components/SleepCalendarModal.tsx`:** Upgraded "Edit Schedule" button touch target to `min-h-[44px]`.
    7. **`src/lib/db.ts`:** Updated pending weekend hydration to preserve explicit `null` and `undefined` when absent from both sources; staged schedule updates locally in `updateMemberSafe` so failed updates or 0-row matches never mutate shared cache state.
    8. **`supabase/migrations/20261113_add_weekly_schedule.sql`:** Moved pending schedule backfill before `weekly_schedule` initialization and scoped it strictly to rows where `weekly_schedule IS NULL`.
    9. **Automated tests:** Expanded `test-weekly-schedule-resilience.mjs` and `test-ui-normalization-and-button-wrapping.mjs` to assert these invariants. All 31 suites passing cleanly.

### Phase 83: Database Missing `weekly_schedule` Schema Fallback & Migration Script
* **Root Cause Identification:**
  - When members edited custom sleep hours for specific days in `MyScheduleModal.tsx`, the backend rejected the update with HTTP 500: `"Database is missing durable 'weekly_schedule' or 'pending_weekly_schedule' columns. Please run the schema migration from supabase/schema.sql."`
  - In `src/lib/db.ts`, a hard rejection check prematurely halted `updateMemberSafe` and `insertMemberSafe` whenever Supabase PostgreSQL was missing `weekly_schedule` or `pending_weekly_schedule` columns, preventing users from saving any routine changes.
* **Graceful Degradation & In-Memory Fallback (`src/lib/db.ts`):**
  - Updated `updateMemberSafe` and `insertMemberSafe` to never crash or throw fatal errors on unmigrated columns.
  - Staged schedule definitions (`weekly_schedule`, `pending_weekly_schedule`, `pending_weekend_*`) into `memoryScheduleData` via `setInMemoryWeekendHours`.
  - Allowed `sanitizeMemberPayload` to strip unmigrated columns from the PostgREST UPDATE/INSERT payload so PostgreSQL succeeds cleanly.
  - Hydrated returned member entities with `hydrateMemberWeekendHours`, ensuring the frontend and API responses receive the complete 7-day routine.
  - Bound `memoryScheduleData` and `memoryMembers` to `globalThis` to prevent Next.js development hot-module reloads from clearing cached schedules.
  - Added cache TTL (30s) and `clearKnownMemberColumns()` so freshly added database columns are picked up automatically without requiring a server restart.
* **Cron Dispatcher Member Hydration (`src/lib/cronDispatcher.ts`):**
  - Integrated `hydrateMemberWeekendHours` into the member evaluation and self-healing cooldown promotion loop so active routines persist across background runs even on legacy database schemas. Note: on legacy schemas lacking `weekly_schedule` or `pending_weekly_schedule` columns, these schedules are cached in process-local memory (`globalThis.memoryScheduleData`), which may be lost upon server process restart or unavailable across multi-process deployments. Applying the database migration (`supabase/migrations/20261113_add_weekly_schedule.sql`) is required for durable, cross-process persistence.
* **Standalone PostgreSQL Migration Script (`supabase/migrations/20261113_add_weekly_schedule.sql`):**
  - Created a dedicated, one-click migration file containing idempotent `ALTER TABLE public.members ADD COLUMN IF NOT EXISTS ...` statements for `weekly_schedule`, `pending_weekly_schedule`, `weekend_*`, `strikes_*`, and notification tracking columns.
  - Added backfill routines to generate 7-day variable schedules from existing weekday/weekend columns for legacy records.
  - Included `NOTIFY pgrst, 'reload schema';` to immediately refresh PostgREST's schema cache.
* **Automated Test Coverage (`scripts/test-weekly-schedule-resilience.mjs` & `scripts/run-tests.mjs`):**
  - Created automated test suite covering:
    1. Schema cache resilience in `updateMemberSafe` with missing columns.
    2. Member hydration in `getMemberByIdSafe`.
    3. Missing column handling in `insertMemberSafe`.
    4. Cooldown promotion persistence with in-memory schedules.
    5. Dynamic column detection on cache refresh.
  - Registered `test-weekly-schedule-resilience.mjs` into `UNIT_TESTS` in `scripts/run-tests.mjs`.
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 30/30 test suites passing.

### Phase 82: Merge Conflict Resolution & Scope Isolation Across Open PRs (PR #54 & PR #55)
* **PR #54 (`feat/zc-18-persistent-rate-limiting` -> `dev`) Conflict Resolution & Pre-Merge Compliance:**
  - Integrated latest `origin/dev` (`54924d2`) into `feat/zc-18-persistent-rate-limiting`.
  - Resolved merge conflicts across `HANDOFF.md`, `scripts/test-push-unsubscribe-security.mjs`, `src/app/api/push/unsubscribe/route.ts`, and `src/components/PushModal.tsx` by synchronizing them directly with `origin/dev`.
  - Verified exact file isolation: only 5 intended files modified against `origin/dev` (`scripts/run-tests.mjs`, `scripts/test-cancel-pending-and-subscribe-rate-limiting.mjs`, `src/app/api/members/cancel-pending/route.ts`, `src/app/api/push/subscribe/route.ts`, `src/lib/rateLimit.ts`).
  - Executed all 28 unit test suites (`npm run test:unit`) and type checking (`npx tsc --noEmit`), passing with 0 errors.
  - Pushed merge commit `46bb0d7` to origin. Verified PR #54 status transitioned to `MERGEABLE`.
* **PR #55 (`feat/zc-19-sanitize-oauth-redirect` -> `dev`) Conflict Resolution & Out-of-Scope Cleanup:**
  - Integrated latest `origin/dev` (`54924d2`) into `feat/zc-19-sanitize-oauth-redirect`.
  - Addressed CodeRabbit Pre-Merge Out-of-Scope Check by removing unrelated rate-limiting files (`src/app/api/members/cancel-pending/route.ts`, `src/app/api/push/subscribe/route.ts`, `scripts/test-cancel-pending-and-subscribe-rate-limiting.mjs`) and restoring `HANDOFF.md` from `origin/dev`.
  - Verified exact file isolation: only 6 intended files modified against `origin/dev` (`src/lib/auth.ts`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/register/route.ts`, `scripts/test-oauth-redirect-host-validation.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/run-tests.mjs`).
  - Executed all 28 unit test suites (`npm run test:unit`) and type checking (`npx tsc --noEmit`), passing with 0 errors.
  - Pushed merge commit `e4e0345` to origin. Verified PR #55 status transitioned to `MERGEABLE`.
* **Active Working Branch (`krish`) Synchronization:**
  - Switched back to canonical working branch `krish`.
  - Fast-forward merged `origin/dev` containing PR #53 into `krish`.
  - Verified both open PRs #54 and #55 are healthy, green, and fully mergeable without conflicts.

### Phase 81: CodeRabbit PR Review Resolutions & Multi-PR Synchronizations (PR #53, PR #54, PR #55)
* **PR #53 (`krish` -> `dev`) - Unauthenticated Push Deletion & Client Authorization Review Hardening:**
  - **Malformed Body Rejection (`src/app/api/push/unsubscribe/route.ts`):** Resolved CodeRabbit review finding regarding destructive fallback on malformed JSON. Validates request body structure; returns HTTP 400 Bad Request for malformed JSON or non-object payloads before any database operations, eliminating accidental member-wide deletion.
  - **Client Endpoint Retention on Server Error (`src/lib/pushClient.ts`):** Retains subscription endpoint in `STORAGE_KEY_PENDING_UNSUBSCRIBE = 'zcatchers_pending_unsubscribe_endpoint'` when server unregister returns non-OK status (e.g. 401 token expiration). Implemented `retryPendingUnsubscribe()` which automatically retries unregistering with the fresh session token upon login/token refresh.
  - **Line-Ending Normalization:** Normalized CRLF line endings to LF across `src/lib/pushClient.ts`, `src/app/api/push/unsubscribe/route.ts`, and `HANDOFF.md`, eliminating over 3,500 lines of spurious whitespace diff churn.
  - **Automated Tests (`scripts/test-push-unsubscribe-security.mjs`):** Added tests verifying HTTP 400 rejection for malformed JSON, array payloads, and pending unsubscribe retry state preservation.
* **PR #54 (`feat/zc-18-persistent-rate-limiting` -> `dev`) - CodeRabbit Review Hardening & Scope Isolation:**
  - **Pre-Merge Check & Scope Isolation:** Reverted line-ending-only changes in `src/app/api/push/unsubscribe/route.ts`, `src/components/PushModal.tsx`, and `src/lib/pushClient.ts` so they match merge base `dev` with zero diff (0 lines changed), satisfying CodeRabbit Out-of-Scope Pre-Merge check.
  - **Moderator Passcode Double-Count Prevention (`src/app/api/members/cancel-pending/route.ts`):** Added guard rejecting invalid moderator passcode requests with HTTP 401 immediately when no PIN is supplied, preventing double counting of failures against shared client IP.
  - **Rate Limiting Suite Hardening (`scripts/test-cancel-pending-and-subscribe-rate-limiting.mjs`):**
    1. Verified lockouts after explicitly clearing in-memory cache mirrors before 6th attempt, confirming routes return HTTP 429 from persistent database rows.
    2. Added cold-instance test cases for both cancel-pending and push-subscribe with seeded persistent lockouts.
    3. Added scenarios verifying route automatically resets rate-limit counters upon successful authentication with fewer than 5 failures without manual pre-clearing.
    4. Ensured `clearAllPinRateLimitsPersistent()` runs inside mock adapter boundary before restoring `supabaseAdmin.from = origFrom`.
* **PR #55 (`feat/zc-19-sanitize-oauth-redirect` -> `dev`) - OAuth Redirect Host Validation Review Hardening:**
  - **Strict Preview Host Matching (`src/lib/auth.ts`):** Replaced loose prefix match `z-catchers-*.vercel.app` with strict regex requiring verified branch preview (`z-catchers-git-*.vercel.app`) or team-scoped deployment (`*-projects.vercel.app`), preventing prefix collisions from unrelated Vercel projects.
  - **Structural URL Validation (`src/lib/auth.ts`):** In `getAppBaseUrl()`, validates `NEXT_PUBLIC_APP_URL` structurally via `new URL()` and checks `hostname` against exact known placeholder domains rather than loose substring matching, preserving valid domains such as `https://notexample.com`.
  - **Production HTTPS Policy on `request.url` Fallback (`src/lib/auth.ts`):** Enforces HTTPS scheme in production for non-loopback hosts on `request.url` fallback.
  - **Test Environment Isolation (`scripts/test-oauth-redirect-host-validation.mjs`):** Isolated `VERCEL_*` and `TRUSTED_HOSTS` environment variables around the production fallback test.
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors across all three branches.
  - `npm run test:unit` verified clean with all 27/27 test suites passing (56.32s).

### Phase 80: Security Hardening & CodeRabbit Enhancements - Fix Unauthenticated Push Endpoint Deletion in `/api/push/unsubscribe` & Authorize Client Push Requests (GH #31, #46, #36, ZC-17, ZC-22)
* **Unauthenticated Push Subscription Deletion Prevention (`src/app/api/push/unsubscribe/route.ts`):**
  - Resolved critical security vulnerability (GH #31 / #46, ZC-17) where anonymous callers could delete arbitrary push subscriptions by sending `{ endpoint }`.
  - Added strict session authentication guard: verifies `getRequestSessionMemberId(request)`. Rejects unauthenticated or invalid session requests immediately with HTTP 401 Unauthorized (`Unauthorized: Active member session required to unsubscribe from push notifications.`).
  - Added input validation for `endpoint`: rejects empty/whitespace strings and non-string types with HTTP 400 Bad Request.
  - Enforced member ownership filter: chained `.eq('endpoint', trimmedEndpoint).eq('member_id', sessionMemberId)` on database deletion, ensuring even authenticated actors cannot delete push subscriptions belonging to another user.
  - Retained member-wide unsubscription when `endpoint` is omitted, strictly scoped to `.eq('member_id', sessionMemberId)`.
  - Added `export const DELETE = POST;` to support RESTful HTTP `DELETE` calls alongside `POST`.
  - **CodeRabbit Enhancement:** Added dual URL query parameter inspection (`new URL(request.url).searchParams.get('endpoint')`) alongside request body payload. Standard RESTful `DELETE /api/push/unsubscribe?endpoint=...` calls without a request body safely target and unregister that specific endpoint device without accidentally falling through to member-wide unsubscription.
* **Client-Side Authorization Header Injection & Logging (`src/lib/pushClient.ts`, `src/components/PushModal.tsx`):**
  - Updated `unsubscribeFromPush` in `src/lib/pushClient.ts` to retrieve `getStoredAuthToken()` and include `Authorization: Bearer <token>` in the fetch request to `/api/push/unsubscribe`.
  - **CodeRabbit Enhancement:** Added non-2xx status logging in `pushClient.ts` (`if (res && !res.ok) console.warn(...)`) so HTTP 4xx/5xx responses from the unsubscribe endpoint are logged for diagnostic observability while maintaining resilient client unsubscription UX.
  - Updated `handleSendTestPush` in `src/components/PushModal.tsx` to retrieve `getStoredAuthToken()` and include `Authorization: Bearer <token>` in the fetch request to `/api/push/test` (GH #36, ZC-22).
* **Automated Unit Testing & Verification (`scripts/test-push-unsubscribe-security.mjs`, `scripts/run-tests.mjs`):**
  - Created comprehensive standalone test suite `scripts/test-push-unsubscribe-security.mjs` covering:
    1. Anonymous request rejection with HTTP 401 and zero database calls.
    2. Tampered/invalid Bearer token rejection with HTTP 401.
    3. Authenticated owner unsubscription via Bearer token and Cookie with `.eq('endpoint', ...).eq('member_id', ...)` verification.
    4. Cross-member IDOR attack prevention (attacker session cannot delete victim endpoint).
    5. Invalid whitespace and numeric endpoint format rejection with HTTP 400.
    6. Member-wide subscription removal scoped strictly to caller's `member_id`.
    7. HTTP `DELETE` method parity with `POST`, both with JSON body and URL query parameter (`?endpoint=...`) without body.
    8. Client-side authorization header presence checks in `pushClient.ts` and `PushModal.tsx`, plus non-2xx diagnostic warning checks.
    9. Database error resilience and HTTP 500 handling.
  - Wired into `scripts/run-tests.mjs` (all 27/27 test suites passing cleanly in 47.26s).
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 27/27 test suites passing (47.26s).
  - `npm run build` verified clean with all 28 routes compiled successfully.

### Phase 79: Production Release PR #52 Opened (`dev` -> `main`)
* **Production Release Pull Request Created:**
  - Opened [PR #52](https://github.com/KrishJdev/Z-Catchers/pull/52) targeting `main` from `dev`.
  - Promotes all Phase 77 (wake-up durability, missing schema cache fallback, in-bed session state synchronization) and Phase 78 (review hardening, zero-fallback auth keys, fail-closed runtime security, and test isolation) changes to `main`.
  - Zero-conflict clean merge verified with `git merge-tree origin/main origin/dev`.
  - All 26 automated unit test suites verified passing cleanly (42.04s).

### Phase 78: CodeRabbit PR #51 Review Hardening - Auth Fallback Gates, DB Pre-Read Fallback, Cycle Selection & Clock Freezing
* **Fallback-Key Gating Hardening (`src/lib/auth.ts`):**
  - Updated fallback gates in `getPinSalt()`, `getSessionSecret()`, and `getVerificationSessionSecrets()` so default dev secrets and salts are enabled only when `process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test'`.
  - All unset, staging, or unknown environments now fail closed by throwing `[CRITICAL]` errors or omitting public candidate keys, eliminating any risk of token forgery outside dev/test.
* **Graceful Non-Durable Pre-Read DB Fallback (`src/lib/db.ts`):**
  - Updated `upsertSleepLog` pre-read error handling: If the pre-read query encounters any error (including `PGRST205` or non-schema-cache read failure), sets `supabaseTableAvailable = false` and cleanly falls back to the in-memory store without attempting a durable upsert that could overwrite existing persisted columns with missing data.
* **Active Sleep Cycle Recovery Window Validation (`src/app/api/members/wake-up/route.ts`):**
  - Updated automatic cycle selection around `recentInBed` / check-in logs to validate the recovered cycle against the active-cycle window (`daysDiff >= 0 && daysDiff <= 1`) before assigning to `activeCycleDate`. Stale historical check-ins are ignored and default to the canonical current cycle.
* **Independent Active Cycle Button-Mode Guard (`src/app/api/members/wake-up/route.ts`):**
  - Updated button-mode validation to compare requested `cycleDate` against `activeCycleDate` (`if (mode === 'button' && cycleDate && cycleDate !== activeCycleDate)`), preventing historical button check-in requests before any sleep log write.
* **Chronological Manual Candidate Ordering (`src/app/api/members/wake-up/route.ts`):**
  - Updated candidate order in manual mode to evaluate `[candSameDay, candNextDay, candDayAfter]` in strict chronological order before filtering by bedtime reference and current time.
* **Deterministic Test Clock Freezing & Non-Fixture DB Stubbing (`scripts/test-wake-up-durability-and-times.mjs`):**
  - Freezes Luxon clock via `Settings.now = () => fixedNowMillis` and restores in `finally`, making route tests, 7-day guards, and candidate ordering completely independent of calendar execution date.
  - Added Section 1B testing `upsertSleepLog` on a non-fixture member ID (`usr_prod_krish_non_fixture`) with stubbed `supabaseAdmin.from` returning `PGRST205`. Asserts null error, non-null fallback data, `isDurable: false`, and `stubUpsertAttempted: false` without triggering live database queries.
* **Test Runner & Auth Pipeline Isolation (`scripts/run-tests.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-schedule-cooldown.mjs`):**
  - Configured `scripts/run-tests.mjs` and `test-schedule-cooldown.mjs` to set `NODE_ENV = 'test'` if unset so all unit tests execute under explicit test mode.
  - Added test section 1B.4 to `scripts/test-login-and-auth.mjs` asserting fail-closed behavior when `NODE_ENV` is unset or `'staging'`.
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 26/26 test suites passing (42.62s).

### Phase 77: Wake-Up Durability, Sleep Log Persistence Fallback & State Machine Hardening
* **In-Memory Fallback & Missing Schema Cache Resilience (`src/lib/db.ts`):**
  - Identified root cause of `"Failed to durably persist sleep log."`: `upsertSleepLog` pre-read query returned `{ data: null, error: readErr }` when `public.sleep_logs` was missing from Supabase's schema cache (`PGRST205`), causing `POST /api/members/wake-up` to abort with HTTP 500.
  - Hardened `upsertSleepLog`: When a pre-read query encounters `PGRST205` or a schema cache warning, flags `supabaseTableAvailable = false`, falls back cleanly to the in-memory store without failing, and returns `{ data: merged, error: null, isDurable: false }`.
* **Sticky In-Bed Session State Resolution (`src/app/api/auth/me/route.ts`):**
  - Resolved bug where waking up did not persist across sessions: `sanitized.is_in_bed` was evaluated as `types.includes('IN_BED_EARLY')` without checking `!types.includes('WOKE_UP')`, which caused subsequent `/api/auth/me` calls to overwrite `currentUser.is_in_bed` back to `true`.
  - Updated to `sanitized.is_in_bed = types.includes('IN_BED_EARLY') && !types.includes('WOKE_UP')` and `sanitized.is_woke_up = types.includes('WOKE_UP')`.
* **Intelligent Active Cycle Date & Check-In Bedtime Recovery (`src/app/api/members/wake-up/route.ts`):**
  - Dynamically inspects `notification_logs` for un-woken `IN_BED_EARLY` entries when `cycleDate` is not passed, ensuring wake-up calls anchor to the exact sleep cycle the member checked in for, or seamlessly falling back to canonical `getSleepCycleDate`.
  - Recovers original check-in timestamp (`in_bed_at` / `in_bed_local_time`) from `notification_logs` when `sleep_logs` records are uninitialized, ensuring accurate cross-midnight sleep duration calculations (`duration_minutes` and `formatted_duration`).
* **Multi-Candidate Manual Wake Time Resolution (`src/app/api/members/wake-up/route.ts`):**
  - Replaced rigid single-day offset math with multi-candidate chronological evaluation (`candNextDay`, `candSameDay`, `candDayAfter`) anchored against check-in bedtime and sleeper local time.
  - Eliminates false "Wake-up time cannot be in the future" and "Wake-up time must be after check-in" rejections for past-midnight bedtimes and daytime wake-up logging.
  - Returns updated member with explicit `is_in_bed: false` and `is_woke_up: true` in API response.
* **Daytime Active Sleep Cycle Preservation (`src/lib/sleepEngine.ts`):**
  - Updated `resolveActiveSleepCycle`: When a member is in bed (`effectiveInBed: true`) and has not yet logged wake-up (`!hasWokeUpForYesterday`), keeps yesterday's sleep cycle active throughout the morning and afternoon until today's wind-down window begins (`todayWindDownStart`), preventing afternoon users from being prematurely assigned to tonight's un-started cycle.
* **Automated Unit Testing & Verification (`scripts/test-wake-up-durability-and-times.mjs`, `scripts/run-tests.mjs`):**
  - Created standalone test suite `scripts/test-wake-up-durability-and-times.mjs` verifying:
    1. `upsertSleepLog` fallback durability and in-memory retrieval when Supabase schema cache is missing tables.
    2. Active sleep cycle resolution across morning, afternoon, and evening hours.
    3. `POST /api/members/wake-up` instant button execution (HTTP 200, `is_in_bed: false`, `is_woke_up: true`).
    4. Manual wake-up mode multi-candidate time resolution, sleep duration calculation, and future time rejection.
  - Wired into `scripts/run-tests.mjs` UNIT_TESTS (all 26/26 suites passing cleanly).
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 26/26 test suites passing (27.16s).

### Phase 76: Security Hardening - Remove Hardcoded Fallback Session Secrets & Dev PIN Salt in Production (GH #30 / #45, ZC-16)
* **Fail-Closed Cryptographic Secret Enforcement (`src/lib/auth.ts`):**
  - Hardened `getPinSalt()`: In production environments (`NODE_ENV === 'production'`), strictly throws an explicit error (`[CRITICAL] Production deployment requires PIN_SALT or server credentials...`) when neither `PIN_SALT` nor server credentials (`SUPABASE_SERVICE_ROLE_KEY` / `DISCORD_CLIENT_SECRET`) are configured, preventing reliance on static, crackable dev salts.
  - Hardened `getSessionSecret()`: In production environments, strictly throws an explicit error (`[CRITICAL] Production deployment requires SESSION_SECRET or server credentials...`) when neither `SESSION_SECRET` nor server credentials are configured, preventing token signing with public fallback keys.
  - Hardened `getVerificationSessionSecrets()`: Strictly gated candidate fallback verification secrets (`'z_catchers_session_secret_fox_den_fallback_2026'` and `'z_catchers_session_secret_dev_only'`) behind `if (process.env.NODE_ENV !== 'production')`.
* **Forged Fallback Token Rejection & Token Verification Defense (`src/lib/auth.ts`):**
  - In production, candidate verification secrets now strictly contain only explicitly configured `SESSION_SECRET` and derived server credentials.
  - Any attacker attempt to forge session tokens or claim tokens using the public repository fallback secrets is strictly rejected by `verifySessionToken` and `verifyClaimToken` with `null`, preventing authentication and authorization bypass.
  - Preserved backward-compatible zero-configuration developer flow in non-production environments (`NODE_ENV === 'development'`).
* **Automated Unit Testing & Security Assertion Suite (`scripts/test-login-and-auth.mjs`):**
  - Updated Section 1B of `scripts/test-login-and-auth.mjs`:
    1. Verified that `getSessionSecret()` and `getPinSalt()` fail closed by throwing `[CRITICAL]` errors in production when unconfigured.
    2. Verified `getVerificationSessionSecrets()` returns an empty array when no secrets are set in production.
    3. Verified that forged tokens signed with public fallback secrets are strictly rejected in production both before and after configuring explicit `SESSION_SECRET`.
    4. Verified legitimate session and claim token creation and validation under explicit production secrets.
    5. Verified seamless fallback secret support when running in local development mode.
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 25/25 test suites passing (12.63s).
  - `npm run build` verified clean with all 28 routes compiled successfully.

### Phase 75: PR #49 CodeRabbit Review Suggestions Resolution & Full Hardening
* **PostgreSQL Schema Migration Guarding (`supabase/schema.sql` & `HANDOFF.md`):**
  - Added guarded conversion block following `CREATE TABLE IF NOT EXISTS public.sleep_logs`.
  - Safely purges orphan records and non-UUID values before executing `ALTER COLUMN member_id TYPE UUID USING member_id::uuid`.
  - Added `sleep_logs_member_id_fkey` constraint with `ON DELETE CASCADE` referencing `public.members(id)` if not already present.
* **Sleep Log Prior Wake Field Clearance on Re-Check-In (`src/app/api/members/in-bed/route.ts`):**
  - When a member checks in early or re-checks in, explicitly passed `woke_up_at: null`, `woke_up_local_time: null`, `wake_source: null`, and `duration_minutes: null` to `upsertSleepLog` alongside clearing `last_wake_cycle_date` on the member row, ensuring stale morning wake records are wiped for the fresh sleep session.
* **Wake-Up Nag Shield & Selected Cycle Schedule Verification (`src/app/api/members/nag-notif/route.ts`):**
  - Extended Metastrike pass shield suppression to the wake-up nag flow (`if (isMetastrikeActive)` returns `{ success: false, shieldActive: true }`), ensuring members with excused passes are never nagged in the morning.
  - Calculated wake-up time eligibility against the target member's selected cycle schedule (`getNightScheduleDateTime(targetMember, cycleDt)`) rather than relying on `computeMemberState`'s active cycle date, preventing erroneous shield blocks when reviewing yesterday's cycle after 13:00.
* **Sleep History Pending Vote Exclusion (`src/app/api/members/sleep-history/route.ts`):**
  - Updated strike merge loop to ignore records where `record_type === 'pending_vote'`, ensuring unconfirmed active community strike votes do not register as missed nights or skew the on-time percentage calculation.
* **Wake-Up Mode Validation (`src/app/api/members/wake-up/route.ts`):**
  - Added early input validation: rejects any mode other than `'button'` and `'manual'` with HTTP 400 before historical cycle checks or calculation branches execute.
* **In-Memory Cooldown Expiry Fallback (`src/components/MemberCard.tsx`):**
  - Updated `checkCooldown` logic to initialize with `inMemoryExpiriesRef.current[type] - Date.now()`, ensuring that in browsers where `localStorage.setItem` fails (e.g. private browsing or full quota) but `getItem` returns null, the in-memory expiry countdown is strictly preserved.
* **Request Sequence Verification (`src/components/SleepCalendarModal.tsx`):**
  - Replaced composite key checks in `fetchHistory` with monotonically increasing `requestSeqRef.current = ++requestId` guard, ensuring stale asynchronous responses cannot overwrite fresh calendar data or cause loading state discrepancies.
* **Pre-Read Failure Protection & Test Fixture Isolation (`src/lib/db.ts`):**
  - Pre-read query in `upsertSleepLog` checks for both returned errors and exceptions; on failure, halts durable write and returns `data: null` to prevent partial data from overwriting persisted columns in Supabase.
  - Added `isTestMemberFixture` detection to isolate unit test mock members (`mem_fox_test_*`), preventing test runs from querying remote Supabase tables while guaranteeing complete cache eviction for deleted members in production.
* **Uniform Weekly Schedule Weekend Badge Handling (`src/lib/sleepEngine.ts`):**
  - Updated `hasWeekendOverride` in both `getBedtimeForNight` and `getNightScheduleDateTime`: when `weekly_schedule` is configured, the weekend override flag is only enabled if the night's bedtime or wake time differs from at least one other weekday, preventing uniform schedules from incorrectly displaying the "Weekend" badge.
* **Atomic Map & Synced Results Persistence (`scripts/create-all-audit-issues.mjs` & `scripts/sync-audit-issues-to-jira.mjs`):**
  - Wrapped final JSON serialization writes in temporary file replacement (`.tmp` write followed by `fs.renameSync`) to ensure atomic persistence and prevent file corruption if interrupted.
* **Integration Test for Atomic Persistence (`scripts/test-audit-issue-sync.mjs`):**
  - Upgraded Test 4 to an isolated integration test in a temporary working directory verifying initial seeding, intermediate atomic Jira key retention, failure tolerance, and non-duplicate retry linking.
* **Verification & Checks:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 25/25 test suites passing (12.56s).

### Phase 74: PR #49 Comprehensive Review Verification & Atomic Persistence Hardening
* **Specification Documents Synchronization:**
  - `BACKEND_TZ_PWA_SPEC.md` & `PROJECT_SPEC.md`: Changed `sleep_logs.member_id` from `TEXT` to `UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE` to match `members.id`.
  - `BACKEND_TZ_PWA_SPEC.md`: Replaced legacy permissive public `SELECT` policy on `sleep_logs` with explicit drop and strict service-role-only policy (`Service role full access on sleep_logs`).
* **Atomic Checkpoint Hardening:**
  - `scripts/create-all-audit-issues.mjs` & `scripts/sync-audit-issues-to-jira.mjs`: Upgraded checkpoint map file writes to atomic replacement (`.tmp` write followed by `fs.renameSync`) to eliminate data corruption risks in case of abnormal script termination.
* **Component UI & State Cleanup:**
  - `src/components/SleepCalendarModal.tsx`: Added `setData(null)` immediately upon starting `fetchHistory` to prevent stale profile history from flashing while loading new data.
* **Review Verification:**
  - Audited all 51 CodeRabbit review comments across PR #49, verifying full satisfaction of data integrity, UX, timezone math, and security requirements.
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 25/25 test suites passing (14.77s).

### Phase 73: Prioritize Winding Down State Over Awake Status & Fix Status Pill
* **Diagnosis of Discrepancy & Root Cause:**
  - When a user approached their bedtime (e.g. 1:52 AM with a 2:00 AM bedtime, within the 60-minute wind-down window `-60 <= diffMinutes < 0`), their card was placed in the **AWAKE** bucket instead of **WINDING DOWN**, and their card status pill rendered `☀️ Awake` instead of `✨ in 8m`.
  - In `src/lib/sleepEngine.ts`, `if (hasLoggedWakeUp)` was checked unconditionally at the top of the evaluation ladder prior to checking `diffMinutes`. Any member with an active `is_woke_up` flag (or historical wake record matching the active cycle date) was immediately assigned `bucket = 'AWAKE'`, completely bypassing `WINDING_DOWN` and `BEDTIME_NOW`.
  - In `src/components/MemberCard.tsx`, `getStatusPillConfig()` checked `if (isWokeUp)` before checking `bucket === 'WINDING_DOWN'`, causing the pill to render `☀️ Awake` even when in the wind-down window.
* **Sleep Engine State Machine Hardening (`src/lib/sleepEngine.ts`):**
  - Reordered the state evaluation ladder in `computeMemberState`:
    1. Evaluated `effectiveInBed && !hasLoggedWakeUp && diffMinutes >= -180` first (`SLEEPING`).
    2. Prioritized `diffMinutes < 0 && diffMinutes >= -60` (`WINDING_DOWN`), ensuring pre-bedtime members not actively in bed enter the cozy wind-down bucket regardless of whether they logged wake-up earlier in the day.
    3. Evaluated `hasLoggedWakeUp` only for post-bedtime / daytime states (`diffMinutes >= 0`), preserving morning wake-up and undo behaviors without interfering with subsequent nighttime wind-downs.
* **UI Component & Status Pill Hierarchy (`src/components/MemberCard.tsx`):**
  - Reordered `getStatusPillConfig()`:
    1. Evaluated `isNagNow` first.
    2. Evaluated `bucket === 'WINDING_DOWN'` (rendering `✨ in {X}m` or `✨ in {X}h {Y}m`) before `isWokeUp`.
    3. Evaluated `bucket === 'SLEEPING'` (rendering `💤 Asleep` or `✨ In bed early`).
    4. Evaluated `isWokeUp` as daytime / awake fallback pill.
  - Added missing `useRef` imports and cleaned up duplicate statement artifacts in `src/components/MemberCard.tsx`, `src/components/SleepCalendarModal.tsx`, and `src/app/api/members/nag-notif/route.ts`.
* **Automated Unit Testing & Verification (`scripts/test-wind-down-awake-fix.mjs`, `scripts/run-tests.mjs`):**
  - Created standalone test suite `scripts/test-wind-down-awake-fix.mjs` covering 6 comprehensive test scenarios:
    1. User with `is_woke_up: true` at T-8m (`1:52:29 AM` with `2:00 AM` bedtime) categorizes into `WINDING_DOWN`.
    2. Formatted status label displays `Bedtime in 8m`.
    3. Daytime user with `is_woke_up: true` (e.g. `12:00 PM`) correctly categorizes into `AWAKE`.
    4. In-bed user at T-8m categorizes into `SLEEPING`.
    5. `MemberCard.tsx` checks `bucket === 'WINDING_DOWN'` before `isWokeUp`.
    6. `sleepEngine.ts` does not unconditionally short-circuit `hasLoggedWakeUp` before wind-down.
  - Registered test in `scripts/run-tests.mjs` (25/25 unit test suites passing cleanly in 13.61s).
  - Verified `npx tsc --noEmit` clean with 0 errors.

### Phase 72: PR #49 Remaining CodeRabbit Review Suggestions & Edge-Case Hardening
* **Scripts & Migration Hardening:**
  - `scripts/create-all-audit-issues.mjs`: Updated checkpoint mapper to `{ ...ex, ...i, ... }` to ensure definition fields take precedence over existing entries during atomic checkpoints.
  - `scripts/sync-audit-issues-to-jira.mjs`: Updated in-place `issuesList[i] = currentItem` before checkpoints to ensure accumulated Jira keys are never lost across iterations.
  - `scripts/seed-demo-members.mjs`: Sanitized timezone fallbacks with `toValidLuxonZone`; added `{ onConflict: 'member_id,cycle_date', ignoreDuplicates: true }` and failure warning logs to sleep log upserts.
  - `scripts/test-wake-up-nag.mjs`: Added structural tests verifying all `☀️ I Woke Up` buttons are strictly guarded by `isViewer` conditional checks.
* **API Endpoints & Validation Guardrails:**
  - `src/app/api/auth/claim-profile/route.ts`: Explicitly rejected invalid weekly schedules with HTTP 400 (including non-objects, invalid formats, or identical bedtime/wake times) instead of silently falling back to flat fields.
  - `src/app/api/members/update-schedule/route.ts`: Validated all 7 days of `targetWeeklySchedule` so legacy merged edits reject identical bedtime and wake times with HTTP 400.
  - `src/app/api/mod/route.ts`: Added `updates.pending_timezone = null;` when moderator updates timezone directly.
  - `src/app/api/members/nag-notif/route.ts`: Bound anonymous senders with stable `helperKey = 'anon_target'` to prevent header spoofing bypass; resolved yesterday's check-in cycle for wake-up nags when appropriate; claimed cooldown record in `notification_logs` before dispatching web pushes.
  - `src/app/api/members/in-bed/route.ts`: In GET: derived `is_in_bed: isInBed && !isWokeUp`; in POST check-in: cleared `last_woke_up_at: null` and `last_wake_cycle_date: null`.
  - `src/app/api/members/wake-up/route.ts`: Disallowed button mode on historical `cycleDate`; resolved bedtime and wake targets via `getNightScheduleDateTime` when `existingLog` is absent; safely persisted across durable and test environments with `isDurable` indicator in response; updated `last_woke_up_at` and `last_wake_cycle_date` only when wake event is newer than stored.
  - `src/app/api/members/route.ts`: Derived `is_in_bed = memberCheckins.includes(localDateStr) && !is_woke_up` to prevent showing Sleep Shield after wake-up.
  - `src/app/api/members/sleep-history/route.ts`: Included accountable missed nights (`status IN ('on_time', 'late', 'missed')`) in `onTimePercentage` calculation.
* **UI Components & UX:**
  - `src/components/MemberCard.tsx`: Enforced 44px minimum mobile touch targets on member name and secondary action buttons; scoped `storageKey` by sender and separated bedtime from wake cooldowns with in-memory expiry fallback; restored optimistic rollback on `onWakeUp` rejection across all wake modes; rendered Wake Up Nag alongside Vote Strike when voting is eligible.
  - `src/app/page.tsx`: Returned boolean from `handleWakeUp`; restricted "Undo check-in" button to `claimedMember.is_in_bed`.
  - `src/components/SleepCalendarModal.tsx`: Added `activeRequestRef` to discard out-of-order fetch responses when `memberId` or `currentMonth` changes; replaced blue/indigo classes with Warm Dark design tokens.
* **Sleep Engine & DB Storage:**
  - `src/lib/sleepEngine.ts`: In `checkCooldownPromotion`, built `nextWeeklySchedule` from pending flat fields when `pending_weekly_schedule` is null before falling back to active weekly schedule; in `resolveTargetSchedule`, computed `maxYesterdayEnd` using `postWakeWindow` (4 hours post wake) so yesterday's morning cycle is retained without requiring prior `is_in_bed` check-in hydration.
  - `src/lib/db.ts`: Added durable columns check (`weekly_schedule`, `pending_weekly_schedule`) to `insertMemberSafe`, rejecting with migration error if missing rather than stripping and storing in memory; enhanced `upsertSleepLog` to query existing row in Supabase prior to merging, preventing null overwrites of `in_bed_at` / `in_bed_local_time` during partial wake updates.
* **PostgreSQL Schema & Security Policies (`supabase/schema.sql`):**
  - Changed `sleep_logs.member_id` from `TEXT` to `UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE`.
  - Removed public read policies on `sleep_logs` (`DROP POLICY IF EXISTS "Public can view sleep logs"` and `"Public read sleep_logs"`), maintaining strictly internal service-role access.
  - Added backfill query for `pending_weekly_schedule` for members with active cooldown (`pending_effective_at IS NOT NULL AND pending_weekly_schedule IS NULL`).
* **Automated Verification:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 25 test suites passing (12.86s).

### Phase 71: MemberCard Metastrike Pill & Secondary Action Row Overflow Fix
* **Issue Diagnosis & Root Cause:**
  - When a community member missed bedtime and activated an excused Metastrike pass with a long reason (e.g. `"Work / Study Deadline"`), the card displayed both `[Shield On]` (due to Sleep Shield being active from the Metastrike) and `[🛡️ Metastrike: Work / Study Deadline]` side-by-side in the secondary action row.
  - Because the secondary action row (`<div className="flex items-center gap-2 w-full">`), the Nag Notif button (`className="flex-1 ... whitespace-nowrap"`), and the Metastrike pill (`className="flex-1 ... whitespace-nowrap"`) lacked `min-w-0`, the flex items defaulted to `min-width: auto` per CSS Flexbox specification.
  - As a result, the inner `<span className="truncate">` never triggered ellipsis truncation because its parent flex container expanded to the full content width (~280px + ~95px button + 8px gap = ~383px), blowing out past the card's right boundary.
* **Flexbox Shrink & Truncation Hardening (`src/components/MemberCard.tsx`):**
  - Added `hasSecondaryNagAction` helper in `MemberCard` to dynamically determine if any secondary pill (`isMetastrikeActive`, `isStrikeIssuedTonight`, `BEDTIME_GRACE`, or `onVoteStrike`) is rendered alongside the Nag Notif button.
  - Configured Nag Notif button width dynamically: sizes to `w-full` if no secondary pill exists, or `flex-1 min-w-0` when paired.
  - Added `min-w-0` to the secondary action row container (`flex items-center gap-2 w-full min-w-0`) and all flex children (`min-w-0 h-9 min-h-[36px]`).
  - Wrapped text in `<span className="truncate">` across all secondary action pill variants: `isMetastrikeActive` (`Metastrike: [Reason]`), `isStrikeIssuedTonight` (`Strike Issued`), `state.status === 'BEDTIME_GRACE'` (`Grace: [X]m left`), and `onVoteStrike` (`Vote Strike (X/2)`).
  - Hardened non-nag body Metastrike notice (`isMetastrikeActive && !isNagNow`) with `min-w-0` and `<span className="truncate">`.
  - Added `min-w-0` and `<span className="truncate">` to Early Bedtime Check-In and Metastrike self-service buttons.
  - Allowed clicking "Shield On" button in `isNagNow` and `WINDING_DOWN` (`disabled={isSendingNagNotif || nagCooldownSeconds > 0}`) so users can tap to view the informative Sleep Shield feedback notice toast.
* **Automated Unit Testing (`scripts/test-metastrike-overflow-fix.mjs`, `scripts/run-tests.mjs`):**
  - Created standalone offline test suite `scripts/test-metastrike-overflow-fix.mjs` verifying:
    1. Root container enforces `max-w-full overflow-hidden`.
    2. Dynamic row sizing with `hasSecondaryNagAction`.
    3. `min-w-0` enforcement on secondary row and all action pills.
    4. Text truncation on `Metastrike: [Reason]`, `Shield On`, `Strike Issued`, `Grace`, and `Vote Strike`.
    5. Card body Metastrike notice `min-w-0` and text truncation.
  - Added test suite to `scripts/run-tests.mjs` (all 24/24 unit test suites passing cleanly).
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` executed with all 24 test suites passing cleanly (12.99s).

### Phase 70: PR #49 Comprehensive Code Review Resolution & Hardening
* **Untrusted Review Data Handling & Verification:**
  - Audited all PR #49 code review comments across scripts, API endpoints, UI modals, and database persistence layers.
  - Verified each finding against live code, fixing verified edge cases while skipping obsolete or already-resolved items with clear technical rationale:
    - *Skipped `MemberCard.tsx:477`*: Inline routine toggle button was already replaced in Phase 66 by clicking the member profile to open `SleepCalendarModal`.
    - *Verified `MyScheduleModal.tsx:253`*: Verified `hasScheduleChanged` useMemo is already positioned above early return.
    - *Verified `sleepEngine.ts:1209`*: Verified `is_woke_up` does not prematurely truncate sleep cycles before scheduled wake end time.
* **Scripts Checkpoint & Issue Linking Hardening:**
  - `scripts/create-all-audit-issues.mjs`: Atomically persists `mapFile` after each successful issue creation to guarantee resume safety; prioritized issue definition fields (`issueTypeId`, etc.) over existing cached fields while preserving remote IDs (`ghUrl`, `jiraKey`, etc.).
  - `scripts/sync-audit-issues-to-jira.mjs`: Relaxed ADF markdown fenced code-block splitting to match code fences anywhere in text; added stable `globalId: ghUrl` to Jira remote-link payloads for idempotent link retries; verified both Jira key and GitHub URL match before reusing `remoteLinked` status; persisted atomic checkpoints to `finalMapFile` immediately after each Jira issue creation.
* **Schedule & Profile Validation & Cooldown Integrity:**
  - `src/app/api/auth/claim-profile/route.ts`: Immediately returns HTTP 400 when an invalid `weekly_schedule` format is supplied instead of silently falling back to legacy flat times.
  - `src/lib/sleepEngine.ts`, `src/app/api/members/route.ts`, `src/lib/cronDispatcher.ts`, `src/app/api/mod/route.ts`: Hardened `checkCooldownPromotion` and promotion persistence paths to preserve active `weekly_schedule` when `pending_weekly_schedule` is null, preventing accidental wiping of custom routines upon promotion.
  - `src/app/api/mod/route.ts`: In moderator member edits, preserved `existing.weekly_schedule` and existing `pending_*` fields on profile-only edits (e.g., `journal_url`), updating only explicitly edited days/fields.
  - `src/app/api/members/update-schedule/route.ts`: Avoided defaulting wake time to 07:00 when omitted; iterated across `DAY_KEYS` to compare routine changes day-by-day; compared against legacy bedtime/wake fields when `weekly_schedule` is null so journal-only edits do not stage unwanted cooldowns.
* **Component UI & Responsive Touch Targets:**
  - `src/components/ModDrawer.tsx`: Updated quick-mode detection to verify bedtime and wake-time matches across all weekdays and weekends; updated day selector pill container to responsive `grid grid-cols-4 sm:grid-cols-7 gap-1.5` for 44px+ touch targets; displayed per-day pending changes from `member.pending_weekly_schedule` in cooldown approval cards.
  - `src/components/MyScheduleModal.tsx`: Resolved weekend bedtime and wake time independently with fallbacks; derived dual-time preview in custom mode from `weeklySchedule[selectedScheduleDay]?.bedtime`; updated custom day-selector grid to responsive `grid grid-cols-4 sm:grid-cols-7 gap-1.5`; normalized weekend overrides in API submission payload.
* **Database Persistence Layer Hardening (`src/lib/db.ts`):**
  - Updated `setInMemoryWeekendHours` to only set fields explicitly provided in updates, preventing undefined overwrites.
  - Enforced durable DB storage requirement for `weekly_schedule` and `pending_weekly_schedule`: rejected writes when Supabase is configured but columns are unmigrated, rather than masking failures with ephemeral in-memory fallbacks.
* **Documentation & Migration Clarity (`HANDOFF.md`):**
  - Updated Step 5 to explicitly direct operators to run the complete, updated migration from `supabase/schema.sql` before deployment, including `weekly_schedule` and `pending_weekly_schedule` columns and backfill.

### Phase 69: Authoritative Discord OAuth Handle Sync & Stale Handle Inversion Fix
* **Diagnosis of Discrepancy:**
  - Discovered that in Phase 46, an automated database update script mistakenly hardcoded `discord_handle = '@krish'` for `discord_id = 617551062102048779` because the git branch and developer name was `krish`.
  - In `src/app/api/auth/discord/callback/route.ts`, returning members were updated using `discord_handle: member.discord_handle || discordHandle`. Because the database row already had `'@krish'`, the true verified Discord handle (`@nrgslayer`) was blocked from updating on Discord login.
* **Authoritative OAuth Handle Synchronization (`src/app/api/auth/discord/callback/route.ts`):**
  - Updated OAuth callback update payload to `discord_handle: discordHandle || member.discord_handle`. Verified Discord OAuth data is now authoritative for Discord handles, ensuring returning users always receive their real, current Discord handle (`@nrgslayer`).
  - Corrected database row in Supabase (`discord_id = '617551062102048779'`) to `discord_handle = '@nrgslayer'`.
* **Automated Regression Verification:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` executed: all 23/23 unit test suites passing cleanly.

### Phase 68: 15-Minute Nag Notification Cooldown & In-Button Live Countdown
* **15-Minute Cooldown Endpoint Logic (`src/app/api/members/nag-notif/route.ts`):**
  - Replaced once-per-night hard rate limiting with a 15-minute (900s) cooldown window for both bedtime reminders and wake-up nags.
  - Queries `notification_logs` for `dispatched_at` timestamp of recent nags from the sender (`helperKey`) to the target member.
  - If fewer than 15 minutes have elapsed, returns HTTP 429 with remaining `cooldownSeconds` and `cooldownMinutes` (`"You can send another reminder to {name} in {x}m."`).
  - If 15 minutes have elapsed, allows the nag to dispatch and updates `dispatched_at: nowUtc.toISO()` via upsert on conflict `(member_id, notification_type, local_date)`.
  - Returns `cooldownSeconds: 900` on successful dispatch.
* **In-Button Live Countdown UI (`src/components/MemberCard.tsx`):**
  - Added `nagCooldownSeconds` state and `useEffect` timer ticking down each second.
  - Persists cooldown expiry timestamp in `localStorage` under `nag_cooldown_${member.id}` so the countdown persists across tab switches and page refreshes.
  - Formats remaining time into digital MM:SS (`formatNagCooldown`), rendering `<Clock /> Nag in {MM:SS}` directly inside the nag button across all 3 nag contexts (`WINDING_DOWN`, `BEDTIME_NOW`/`OVERDUE_NAG_NOW`, and `SLEEPING` past wake time).
  - Automatically re-enables the button when the countdown reaches 0:00.
* **Automated Unit Testing (`scripts/test-wake-up-nag.mjs`):**
  - Verified server-side 15-minute cooldown enforcement, payload properties (`cooldownSeconds`, `cooldownMinutes`, 429 status), and client-side countdown rendering in `MemberCard`.
  - All 23 unit test suites passed cleanly (`npm run test:unit`).

### Phase 67: Wake-Up Status Authorization Protection & "Wake Up Nag" Feature
* **Awake Status Authorization Protection (`src/components/MemberCard.tsx`):**
  - Resolved security/UX violation where viewers looking at another member's sleeping/in-bed card were rendered a `"Wake Up (Undo)"` button due to `(member.is_in_bed || isModerator) && onCancelInBed`.
  - Restricted all wake-up and sleep status undo actions (`☀️ I Woke Up`, `Enter Time`, `Wake Up (Undo)`) exclusively to the profile owner (`isViewer === true`).
  - Restricted in-bed sleeping status banner undo strictly to the card owner (`isViewer && isInBed && bucket === 'SLEEPING'`).
* **Sleep Engine Wake Time Evaluation (`src/lib/sleepEngine.ts`):**
  - Added `isPastWakeTime` calculation comparing `sleeperNow >= activeCycle.targetWakeTime`.
  - Maintained `isSleepShieldActive = true` while sleeping before wake time; deactivates nighttime Sleep Shield once the target wake time has elapsed to allow morning wake-up accountability.
  - Extended yesterday's cycle end window for in-bed sleepers who haven't logged wake-up so their morning overdue state remains accurately tracked.
* **"Wake Up Nag" Notification Support (`src/components/MemberCard.tsx`, `src/app/api/members/nag-notif/route.ts`):**
  - Added `☀️ Wake Up Nag` button on sleeping cards when viewed by friends after the member's target awake time has arrived.
  - Enhanced `POST /api/members/nag-notif` to support `type: 'wake_up'`:
    - Checks that target member has not already marked themselves awake.
    - Validates that target member's target wake time has elapsed; if not, responds that Sleep Shield is active until their wake time.
    - Implements anti-spam deduplication per sender per morning using `MANUAL_NAG:WAKE_UP:${helperKey}`.
    - Dispatches rich push notifications: `"☀️ Rise and Shine! [Sender] is nudging you to wake up! Time to start the day 🦊"`.
    - Increments community assist counters.
* **Automated Unit Testing (`scripts/test-wake-up-nag.mjs`, `scripts/run-tests.mjs`):**
  - Created standalone unit test suite validating `isPastWakeTime` transitions, authorization barriers in `MemberCard`, and wake-up nag endpoint rules.
  - Verified with all 23 unit test suites passing cleanly (`npm run test:unit`).

### Phase 66: Member Profile Section, Weekly Timetable, Streak Calendar, and Banner Overflow Fix
* **Text Overflow Resolution (`src/components/MemberCard.tsx`):**
  - Identified that feedback and error toast messages (`cardFeedback`, `cardError`) utilized `whitespace-nowrap`, which prevented long strings (such as `"You already sent a bedtime reminder to Afnan for tonight's bedtime."` or rate-limit warnings) from wrapping, causing them to project out past the card's right boundary.
  - Removed `whitespace-nowrap` and applied `break-words text-balance px-3 py-2 leading-snug`.
  - Added `max-w-full overflow-hidden` to the root `MemberCard` container and `min-w-0` to flex child containers, preventing any horizontal text spillover.
* **Banner Cleanliness & Decluttering (`src/components/MemberCard.tsx`):**
  - Removed the inline `"7-day routine"` toggle button and `"History"` calendar button from the member card header.
  - Removed the inline expandable 7-day routine tray (`showRoutine`) from the card, streamlining the card into a clean accountability view.
* **Interactive Profile Trigger (`src/components/MemberCard.tsx`, `src/app/page.tsx`):**
  - Converted the member's display name and avatar into accessible, interactive buttons with subtle hover effects (`hover:text-status-amber hover:underline cursor-pointer`) and descriptive title/aria tags.
  - Tapping either the name or avatar opens the full Member Profile Modal (`SleepCalendarModal`), which now acts as the comprehensive profile view.
* **Member Profile, Streak Calendar & Weekly Timetable Modal (`src/components/SleepCalendarModal.tsx`):**
  - Upgraded `SleepCalendarModal` with a dedicated member profile header:
    - Member avatar (with in-bed check badge), username, handle, `YOU` / `MOD` role badges.
    - Timezone pill (e.g. `GMT+05:30`) and live current local time in that timezone.
    - Accountability star toggle button (`⭐`) and direct Discord journal thread link (`🔗 Journal`).
    - Current streak badge (`🔥 Xd streak`), strikes counter (`⚡ Strikes: X/3`), and excused metastrikes counter (`🛡️ Meta: Y/3`).
  - Added two top tabs with smooth switching:
    - **Tab 1: Calendar & Streak:** Monthly navigation (`< Month Year >`), 3-pill monthly summary strip (Avg Sleep duration, Avg Bed → Wake, On-Time percentage), 7-column Monday–Sunday calendar grid with color-coded status badges, selected day inspector, and self-edit wake time form.
    - **Tab 2: Weekly Timetable:** 7-day schedule breakdown (Monday through Sunday) with active day highlighted with a `"TODAY"` badge, target bedtimes, target wake times, calculated planned sleep durations (e.g. `8 hrs 00 mins`), weekend/custom schedule tags, and a direct `"Edit Schedule"` shortcut for the profile owner.
* **API Enhancement (`src/app/api/members/sleep-history/route.ts`):**
  - Updated endpoint to return `weekly_schedule`, `weekend_bedtime_local`, `weekend_wake_time_local`, `journal_url`, `role`, and strike counters on the `member` object.
* **Automated Unit Testing (`scripts/test-member-profile-and-overflow-fix.mjs`, `scripts/run-tests.mjs`):**
  - Created a comprehensive test suite validating:
    1. MemberCard banner does not show "7-day routine" or "History" buttons.
    2. MemberCard name and avatar click triggers `onOpenProfile`.
    3. `cardFeedback` and `cardError` wrap cleanly without `whitespace-nowrap`.
    4. SleepCalendarModal renders profile header, Weekly Timetable tab with TODAY badge and calculated durations, and Streak Calendar.
    5. `page.tsx` passes `onOpenProfile` and coordinating tab states.
  - Registered in `scripts/run-tests.mjs` (22/22 unit test suites passing cleanly).

### Phase 65: Bugfix - React Hook Order Violation in MyScheduleModal
* **Root Cause Analysis:**
  - An early return statement `if (!isOpen) return null;` in `src/components/MyScheduleModal.tsx` was placed directly before `const hasScheduleChanged = useMemo(...)` (hook #27).
  - When the modal was closed (`isOpen === false`), React executed 26 hooks and returned early. When the user clicked on "My Profile" (`isOpen === true`), render proceeded past the guard and called `hasScheduleChanged` as hook #27.
  - This violated the Rules of Hooks by creating a hook count discrepancy between renders (`undefined` vs `useMemo`), crashing the app when opening the profile modal.
* **Resolution:**
  - Relocated `hasScheduleChanged` above `if (!isOpen) return null;`, ensuring all 27 hooks execute unconditionally in identical order on every render.
* **Verification:**
  - TypeScript type check (`npx tsc --noEmit`) clean with 0 errors.
  - Full automated unit test suite passed cleanly (`npm run test:unit`, 21/21 suites passed).

### Phase 64: "I Woke Up" Mechanic & Interactive Sleep & Wake History Calendar Implementation
* **Database Schema & Storage Layer (`supabase/schema.sql`, `src/lib/db.ts`):**
  - Added fast wake-up tracking columns `last_woke_up_at TIMESTAMPTZ` and `last_wake_cycle_date TEXT` to `members` table definition and migration statements.
  - Created `public.sleep_logs` table keyed by `(member_id, cycle_date)` with columns for `timezone`, `target_bedtime`, `target_wake_time`, `in_bed_at`, `in_bed_local_time`, `woke_up_at`, `woke_up_local_time`, `wake_source` (`button` | `manual`), `duration_minutes`, and `status` (`on_time` | `late` | `missed` | `metastrike`).
  - Added index `idx_sleep_logs_member_cycle` and enabled Supabase realtime publication on `sleep_logs`.
  - Added helper methods in `src/lib/db.ts`: `upsertSleepLog`, `getMemberSleepLogs`, in-memory fallback cache `memorySleepLogs`, and robust member fallback `getMemberByIdSafe`.
  - Updated `src/lib/demoSeed.ts` (`generateDemoSleepLogs`, `seedDemoSleepLogsInMemory`) and `scripts/seed-demo-members.mjs` to seed 30 days of realistic variance sleep logs for demo members.
* **"I Woke Up" Endpoint & Sleep Engine Integration (`src/app/api/members/wake-up/route.ts`, `src/app/api/members/in-bed/route.ts`, `src/lib/sleepEngine.ts`):**
  - Updated `POST /api/members/in-bed` to record bedtime check-in into `sleep_logs` with active schedule targets.
  - Created `POST /api/members/wake-up` supporting two modes:
    - **Instant Button Mode (`mode: 'button'`):** Uses current UTC instant in member's timezone, sets `wake_source: 'button'`, calculates sleep duration, and updates `last_woke_up_at` and `last_wake_cycle_date`.
    - **Manual Mode (`mode: 'manual'`):** Validates 24-hour `HH:mm` format, checks past-7-days window, rejects future times, and computes cross-midnight duration (e.g., 23:30 to 07:15 = 465 minutes).
  - Updated `src/lib/sleepEngine.ts`:
    - Added `needsWakeUpLog?: boolean` to `MemberState`.
    - When a member is in bed or inside the sleep window without a logged wake-up, exposes `needsWakeUpLog: true`.
    - Once wake-up is logged for the cycle date (`last_wake_cycle_date === activeCycleDate`), status immediately transitions to `AWAKE` with `needsWakeUpLog: false` and `isSleepShieldActive: false`.
* **Sleep & Wake History API (`src/app/api/members/sleep-history/route.ts`):**
  - Created GET route taking `memberId` and `month` (YYYY-MM).
  - Fetches monthly logs, merges strikes from `nightly_strike_logs`, and calculates summary statistics:
    - `totalLoggedNights`: Count of nights with recorded sleep/wake.
    - `avgDurationMinutes`: Average sleep duration in minutes.
    - `avgBedtime`: Circular mean across midnight.
    - `avgWakeTime`: Linear mean.
    - `onTimePercentage`: Percentage of logged nights with `status === 'on_time'`.
  - Auto-populates 30-day realistic history for demo seed profiles if records are empty.
* **Frontend UI Components (`SleepCalendarModal.tsx`, `MemberCard.tsx`, `MyScheduleModal.tsx`, `page.tsx`):**
  - Built mobile-first `src/components/SleepCalendarModal.tsx`:
    - Month navigation (Prev / Next / Current Month).
    - 3-Pill Monthly Summary Bar: Avg Sleep Duration, Avg Bed/Wake, and On-Time percentage.
    - 7-Column Mon–Sun Calendar Grid: Day numbers with color-coded status badges (emerald for on-time, indigo for sleeping/pending, purple for metastrike, rose for missed/late). Enforces $\ge 48$px touch targets.
    - Selected Day Inspector Card: Displays target vs. actual times, wake source, duration, and self-service manual wake time editor.
  - Updated `src/components/MemberCard.tsx`:
    - Added prominent "☀️ I Woke Up" button and "Enter Time" manual wake picker in `SLEEPING` state.
    - Added "📅 History" button to open the sleep calendar modal for any community member.
  - Updated `src/components/MyScheduleModal.tsx`:
    - Added "📅 View My Sleep & Wake Calendar" action trigger for the authenticated user.
  - Updated `src/app/page.tsx`:
    - Integrated prominent hero banner "☀️ I Woke Up" button and manual wake time picker.
    - Mounted `SleepCalendarModal` with responsive state management.
* **Automated Verification & Unit Tests:**
  - Created `scripts/test-sleep-history-and-wakeup.mjs` verifying storage layer, instant and manual wake-up routes, sleep history calculations, sleep engine transitions, and UI touch targets.
  - Updated `scripts/test-in-bed-and-streaks.mjs` and `scripts/test-wake-up-and-overflow.mjs`.
  - Added suite to `scripts/run-tests.mjs`: all 21/21 unit test suites passed cleanly.
  - Production build clean: `npm run build` (28/28 routes compiled).
  - TypeScript clean: `npx tsc --noEmit` (0 errors).

### Phase 63: 7-Day Variable Sleep Schedule Engine & 3-Mode Schedule Editor Implementation
* **Database Schema & Backfill Migration (`supabase/schema.sql`):**
  - Added `weekly_schedule JSONB` and `pending_weekly_schedule JSONB` to `members` table definition and migration statements.
  - Implemented idempotent SQL backfill migration mapping `mon`..`thu` & `sun` to `bedtime_local`/`wake_time_local` and `fri`..`sat` to `COALESCE(weekend_bedtime_local, bedtime_local)`.
* **Seed Members & In-Memory Hydration (`scripts/seed-demo-members.mjs`, `src/lib/db.ts`):**
  - Updated all seeded demo profiles (Aoi, SarahK, Marcus, Arjun) with realistic `weekly_schedule` objects, including mid-week schedule variations (e.g. SarahK's Tue/Thu shifts).
  - Maintained `scripts/test-demo-seed-fingerprint.mjs` verification passing (11/11 tests).
  - Exported canonical types `DayKey`, `DailySchedule`, and `WeeklySchedule` from `src/lib/db.ts` and `src/lib/timezone.ts`.
  - Updated `knownMemberColumns`, `memoryScheduleData`, `hydrateMemberWeekendHours`, `updateMemberSafe`, and `insertMemberSafe` to preserve both `weekly_schedule` and `pending_weekly_schedule`.
* **Sleep Engine & Cross-Midnight Resolution (`src/lib/sleepEngine.ts`, `src/lib/timezone.ts`):**
  - Defined `DAY_KEYS` (`mon`..`sun`) and `WEEKDAY_TO_DAY_KEY`.
  - Implemented `getScheduleForDay(member, luxonDateTime): DailySchedule` with full fallback resolution.
  - Implemented `resolveActiveSleepCycle(member, sleeperNow, isInBed)`: evaluates yesterday's cycle first (`sleeperNow.minus({ days: 1 })`) from bedtime - 180m until wake time or 8-hour sleep shield window has elapsed; evaluates today's cycle second.
  - Updated `computeMemberState` to return `activeBedtimeLocal`, `activeWakeTimeLocal`, `isCustomScheduleToday`, `isWeekendSchedule`, and `dayKey`.
  - Updated `getBedtimeForNight`, `getNightBedtimeDateTime`, `getSleepCycleDate`, `isWeekendCycle`, and `checkCooldownPromotion` (promoting `pending_weekly_schedule` -> `weekly_schedule`).
* **Subsystems & APIs Integration:**
  - `src/lib/strikes.ts`: Sleep cycle dates and strike evaluations resolve against active 7-day schedule.
  - `src/app/api/members/in-bed/route.ts`: Check-in eligibility and streak tracking utilize resolved cycle.
  - `src/lib/cronDispatcher.ts` & `src/app/api/members/route.ts`: Cron dispatches and cooldown promotions promote `pending_weekly_schedule`.
  - `src/app/api/members/cancel-pending/route.ts`: Clears `pending_weekly_schedule: null`.
  - `src/app/api/members/update-schedule/route.ts`: Accepts `weekly_schedule` in POST/PUT payloads, validates 24h format and `bedtime !== wake_time`, auto-synthesizes 7-day schedule from flat columns if legacy, syncs `mon` to `bedtime_local` and `sat` to `weekend_bedtime_local`, and preserves 48h cooldown.
  - `src/app/api/auth/claim-profile/route.ts` & `src/app/join/page.tsx`: Initializes complete `weekly_schedule` on claim and registration.
  - `src/app/api/mod/route.ts` & `src/components/ModDrawer.tsx`: Added 7-day variable schedule editor for privileged moderator overrides with instant effect.
* **UI/UX 7-Day Variable Schedule Editor Redesign (`src/components/MyScheduleModal.tsx`):**
  - Replaced weekend toggle with 3-Mode Preset Switcher:
    1. **Every Day:** Single bedtime/wake time applied to all 7 days.
    2. **Weekdays / Weekends:** Classic Mon–Thu+Sun vs. Fri–Sat setup.
    3. **Custom Per Day:** Interactive 7-day selector pills (Mon–Sun) with min 44px touch targets.
  - Added quick copy actions ("Copy to Weekdays", "Copy to Weekend", "Apply to All 7 Days").
  - Added compact 7-day summary preview before Save.
  - Preserved all profile constraints, locked Discord handle, website username editing, and 48-hour cooldown notice.
* **MemberCard Active Schedule & 7-Day Routine Tray (`src/components/MemberCard.tsx`):**
  - Displays resolved active bedtime and wake time (`activeBedtimeLocal` → `activeWakeTimeLocal`).
  - Renders subtle "Custom today" badge when current day differs from Monday baseline.
  - Added expandable 7-day sleep routine tray displaying the full week's routine with active day highlighted.
* **Verification & Automated Test Coverage:**
  - Expanded `scripts/test-weekend-hours.mjs`: Added Section 7 with 17 mid-week variable schedule test assertions (all 49/49 passed cleanly).
  - All 20 unit test suites passed cleanly via `npm run test:unit`.
  - Full production build verified via `npm run build` (26/26 routes compiled).
  - Strict TypeScript check verified via `npx tsc --noEmit` (0 errors).

### Phase 62: Integration Pull Request #44 (`krish` → `dev`)
* **Created Integration Pull Request #44:**
  - Opened PR: [#44 `chore: sync code audit issues to Jira, cross-link GitHub issues, and update transition tooling`](https://github.com/KrishJdev/Z-Catchers/pull/44)
  - Targets `dev` from `krish`.
  - Integrates all Phase 61 audit synchronization and Jira transition tooling into `dev`:
    1. **Jira Issue Synchronization (`scripts/create-all-audit-issues.mjs`, `scripts/sync-audit-issues-to-jira.mjs`):**
       - Automated creation of 14 audit tasks (`ZC-14` through `ZC-27`) in Jira under project `ZC` with complete technical breakdowns, impact analysis, code references, and acceptance criteria.
       - Standardized issue type to top-level Task (`10071`).
    2. **Audit Mapping & Cross-Linking (`scripts/audit-issues-map.json`, `scripts/link-gh-to-jira.mjs`):**
       - Complete taxonomy mapping of all 14 audit issues across security, push/PWA robustness, timezone math, and rate limiting.
       - Cross-linked Jira keys to GitHub issues `#30` through `#43` with automated linking comments.
    3. **Transition Script Hardening (`scripts/transition-jira-issue.mjs`, `.github/workflows/jira-transition.yml`):**
       - Added credential sanitization, improved error handling, and transition idempotency.
       - Added GitHub Actions workflow dispatch options.
    4. **Documentation & Handoff Updates (`HANDOFF.md`):**
       - Documented Phase 59–61 audit findings, Jira issue mappings, and current production release status.
* **Verification Check:**
  - `npm run test:unit` clean (19/19 suites passed).
  - `npx tsc --noEmit` clean (0 errors).

### Phase 62: Review Remediation — Audit Issue Sync Robustness & Markdown ADF Parsing
* **Resolved All Review Feedback Across Audit Issue Scripts & Deployment Specs:**
  1. **Deployment Guidance & Production Security Preconditions (`HANDOFF.md`):**
     - Updated production deployment instructions to clarify that `SESSION_SECRET` and `PIN_SALT` are strictly mandatory environment configurations, not optional.
     - Documented that configuring `SESSION_SECRET` alone does not secure authentication while fallback-secret verification remains active in `src/lib/auth.ts`.
     - Specified that `ZC-16` / GH #30 must be resolved (removing hardcoded fallback session secrets and enforcing fail-closed secret validation in production) before claiming the deployment is protected.
  2. **Standardized Issue Type in Audit Definitions (`scripts/create-all-audit-issues.mjs`):**
     - Updated `issueTypeId` across all 14 audit issue definitions to the top-level Task type (`10071`) so `audit-issues-map.json` retains `10071` consistently.
  3. **Robust Mapping Load/Write Flow (`scripts/create-all-audit-issues.mjs`):**
     - Updated `createGitHubIssues()` to load existing mappings and incorporate saved Jira keys from `audit-issues-synced.json`.
     - Changed entries only after their corresponding issue creation succeeds, ensuring failed or partial runs never discard existing entries.
     - Implemented `--reset` / `RESET_MAP=true` as the sole mechanism for clearing mapping state.
     - Guarded direct execution via `fileURLToPath(import.meta.url) === path.resolve(process.argv[1])` to prevent accidental execution when imported.
  4. **Markdown ADF Description Parsing Fix (`scripts/sync-audit-issues-to-jira.mjs`):**
     - Updated `markdownToAdf()` to parse headings on an individual line basis rather than treating entire blank-line-delimited blocks as a single heading.
     - Preserved and processed all text following each heading as section content (paragraphs, ordered lists, bullet lists, code blocks), ensuring summaries, root causes, and remediation plans are fully populated in Jira.
  5. **Jira Checkpointing, Remote Link Retries & Failure Exit Codes (`scripts/sync-audit-issues-to-jira.mjs`):**
     - Checkpointed `jiraKey` and `jiraUrl` immediately upon successful Jira issue creation before requesting remote links.
     - Separated remote link failures from Jira creation errors; retries now link the existing Jira issue rather than creating duplicates.
     - Set process exit code to failure (`process.exitCode = 1`) whenever creation or remote linking fails, while still persisting result files (`audit-issues-synced.json` and `audit-issues-map.json`).
     - Hardened top-level rejection handler to exit with status code 1.
  6. **Authoritative Mapping Synchronization (`scripts/sync-audit-issues-to-jira.mjs`):**
     - Updated load/write flow to incorporate saved Jira keys by stable audit ID before creating issues, writing the authoritative mapping to both `audit-issues-synced.json` and `audit-issues-map.json`.
  7. **Automated Unit Testing (`scripts/test-audit-issue-sync.mjs`, `scripts/run-tests.mjs`):**
     - Added a dedicated test suite verifying ADF heading parsing, section content preservation, issueTypeId conformance, and checkpointing/retry flows.
     - Integrated `test-audit-issue-sync.mjs` into `UNIT_TESTS` in `scripts/run-tests.mjs`.
* **Verification Check:**
  - `npm run test:unit` clean (20/20 suites passed).
  - `npx tsc --noEmit` clean (0 errors).

### Phase 61: Comprehensive Website & PWA Code Audit, GitHub Issues & Jira Synchronization
* **Full-Stack Robustness & Security Audit:**
  - Executed a deep-dive code audit across `src/lib/`, `src/app/api/`, `src/components/`, `public/sw.js`, and PWA lifecycle handlers to identify robustness flaws, edge cases, race conditions, and security risks.
  - Identified 14 distinct issues categorized into three priority tiers:
    - **P1 - High Priority (Security & Authorization Integrity):** Issues 1–5 (`#30`–`#34` / `ZC-16`–`ZC-20`).
    - **P2 - Medium Priority (PWA, Push Desync & Timing Race Conditions):** Issues 6–10 (`#35`–`#39` / `ZC-21`–`ZC-25`).
    - **P3 - Low/Medium Priority (State Machine Inconsistencies & Caching):** Issues 11–14 (`#40`–`#43` / `ZC-26`, `ZC-27`, `ZC-14`, `ZC-15`).
* **GitHub Issues & Taxonomy:**
  - Established taxonomy labels: `security`, `pwa`, `backend`, `frontend`, `bug`, `enhancement`, `priority: high`, `priority: medium`, `priority: low`.
  - Created 14 detailed GitHub issues (`#30` through `#43`) with comprehensive technical breakdowns including Problem Statement, Root Cause Analysis, Impact & Threat Model, Exact File & Line References, and Actionable Remediation Plans.
* **Jira Cloud Project `ZC` Synchronization:**
  - Created 14 matching Jira issues in project `ZC` (Project ID `10033`, Cloud Domain `krishjaiswal2182003.atlassian.net`) using top-level Task type (`10071`).
  - Parsed structured Markdown into compliant Atlassian Document Format (ADF) v1 with headings, bullet lists, ordered lists, code blocks, and hard breaks.
  - Mapped priorities cleanly (`High` for P1, `Medium` for P2/P3-medium, `Low` for P3-low) and attached corresponding labels.
* **Bidirectional Issue Cross-Linking:**
  - Added native Atlassian remote links on Jira tickets pointing directly to corresponding GitHub issue URLs.
  - Posted cross-linking comments on each GitHub issue (`#30` through `#43`) pointing back to its corresponding Jira issue.
* **Comprehensive Cross-Reference Matrix:**
  | Issue # | Jira Key | Priority | Domain | Summary |
  |---|---|---|---|---|
  | [#30](https://github.com/KrishJdev/Z-Catchers/issues/30) | [ZC-16](https://krishjaiswal2182003.atlassian.net/browse/ZC-16) | High (P1) | Security | Remove hardcoded fallback session secrets & dev PIN salt in production |
  | [#31](https://github.com/KrishJdev/Z-Catchers/issues/31) | [ZC-17](https://krishjaiswal2182003.atlassian.net/browse/ZC-17) | High (P1) | Security / PWA | Fix unauthenticated push endpoint deletion in `/api/push/unsubscribe` |
  | [#32](https://github.com/KrishJdev/Z-Catchers/issues/32) | [ZC-18](https://krishjaiswal2182003.atlassian.net/browse/ZC-18) | High (P1) | Security | Enforce database-backed persistent rate limiting in `cancel-pending` and `push/subscribe` |
  | [#33](https://github.com/KrishJdev/Z-Catchers/issues/33) | [ZC-19](https://krishjaiswal2182003.atlassian.net/browse/ZC-19) | High (P1) | Security | Sanitize and validate `x-forwarded-host` in OAuth redirect base URL |
  | [#34](https://github.com/KrishJdev/Z-Catchers/issues/34) | [ZC-20](https://krishjaiswal2182003.atlassian.net/browse/ZC-20) | High (P1) | Security | Prevent IDOR / unauthenticated claim in `update-schedule` when mod rate limit is exceeded |
  | [#35](https://github.com/KrishJdev/Z-Catchers/issues/35) | [ZC-21](https://krishjaiswal2182003.atlassian.net/browse/ZC-21) | Medium (P2) | PWA / Push | Prevent race condition by recording nag deduplication before sending push |
  | [#36](https://github.com/KrishJdev/Z-Catchers/issues/36) | [ZC-22](https://krishjaiswal2182003.atlassian.net/browse/ZC-22) | Medium (P2) | PWA / Frontend | Add Authorization Bearer header to push test and unsubscribe requests |
  | [#37](https://github.com/KrishJdev/Z-Catchers/issues/37) | [ZC-23](https://krishjaiswal2182003.atlassian.net/browse/ZC-23) | Medium (P2) | Backend / Timezones | Align nag-assist date calculation with `getSleepCycleDate()` |
  | [#38](https://github.com/KrishJdev/Z-Catchers/issues/38) | [ZC-24](https://krishjaiswal2182003.atlassian.net/browse/ZC-24) | Medium (P2) | PWA / Service Worker | Resolve `notificationclick` message dropping during tab navigation |
  | [#39](https://github.com/KrishJdev/Z-Catchers/issues/39) | [ZC-25](https://krishjaiswal2182003.atlassian.net/browse/ZC-25) | Medium (P2) | Backend | Remove `wake_time_local` default destructuring to prevent schedule overwrites |
  | [#40](https://github.com/KrishJdev/Z-Catchers/issues/40) | [ZC-26](https://krishjaiswal2182003.atlassian.net/browse/ZC-26) | Medium (P3) | State Machine | Reconcile Sleep Shield active vs `canVoteStrike` in 60-480m overdue window |
  | [#41](https://github.com/KrishJdev/Z-Catchers/issues/41) | [ZC-27](https://krishjaiswal2182003.atlassian.net/browse/ZC-27) | Low (P3) | State Machine | Enforce mutual exclusion between `is_in_bed` and `is_woke_up` flags |
  | [#42](https://github.com/KrishJdev/Z-Catchers/issues/42) | [ZC-14](https://krishjaiswal2182003.atlassian.net/browse/ZC-14) | Low (P3) | Security / Frontend | Avoid storing plaintext moderator passcode in `sessionStorage` |
  | [#43](https://github.com/KrishJdev/Z-Catchers/issues/43) | [ZC-15](https://krishjaiswal2182003.atlassian.net/browse/ZC-15) | Low (P3) | PWA / Caching | Implement versioned cache invalidation for `_next/static` assets in Service Worker |
* **Verification Check:**
  - `npm run typecheck` clean (0 errors).
  - `npm run test:unit` clean (19/19 suites passed in 10.25s).

### Phase 60: Production Release Pull Request #28 (`dev` → `main`)
* **Created Production Release PR #28:**
  - Opened PR: [#28 `release: promote global IANA timezones, persistent rate limiting, cron idempotency locks, and CI pipeline to main`](https://github.com/KrishJdev/Z-Catchers/pull/28)
  - Targets `main` from `dev`.
  - Promotes all merged Phase 51 through Phase 59 features, security hardenings, and architectural improvements into production:
    1. **Global IANA Timezone Catalog & Searchable GMT Offsets Selector:**
       - Full 424 IANA timezone database and 38 GMT offsets (`GMT-12:00` to `GMT+14:00`).
       - Categorized `<optgroup>`s with real-time query filtering.
       - Reusable `<TimezoneSelect />` component ensuring zero mutation of existing user timezones.
    2. **Persistent Supabase Rate Limiting & Distributed Cron Idempotency:**
       - Persistent `rate_limits` table with sliding window and automatic DB cleanup.
       - Distributed `cron_locks` table preventing duplicate background cron runs and overlapping push/Discord notifications.
       - Idempotent database schema definitions in `supabase/schema.sql`.
    3. **Canonical API Consolidation & Optimistic Concurrency:**
       - Canonical endpoints for strike voting, strikes, and metastrikes with backward compatibility.
       - Optimistic concurrency locking and precision timezone calculations.
    4. **Unified CI/CD Pipeline & Automated Testing Suite:**
       - GitHub Actions CI workflow (`.github/workflows/ci.yml`) on Node.js 22.
       - Unified test runner (`scripts/run-tests.mjs`) with automated CI offline gating for live database calls.
       - Mandatory unit testing directive codified in `AGENTS.md` and `AGENT_RULES.md`.
    5. **CodeRabbit Review Hardening:**
       - All CodeRabbit review findings resolved across rate limiting schemas, cron lease expiries, and test isolation.
* **Verification & Merge Pre-Checks:**
  - `git merge-tree origin/main origin/dev` confirmed 0 conflicts.
  - `npx tsc --noEmit` clean (0 errors).
  - `npm run test:unit` clean (all 19 test suites passed in 21.46s).

### Phase 59: GitHub & Jira Issue Status Audit and Lifecycle Synchronization
* **GitHub Open Issues Audit & Completion:**
  - Audited all 7 open GitHub issues (`#1`, `#5`, `#6`, `#7`, `#8`, `#9`, `#10`).
  - Confirmed 100% of underlying features, APIs, unit tests, and security guardrails are fully implemented, verified, and merged into production:
    - `[ZC-1] Phase 1 MVP: Core Cross-Timezone Accountability`: Updated epic checklist with all 6 deliverables marked done; closed issue #1 as completed.
    - `[ZC-5] Phase 1.4: Self-Service Schedule Edit Modal & 48-Hour Cooldown`: Closed issue #5 with complete audit notes referencing `MyScheduleModal.tsx`, 48-hour cooldown queue, and Discord journal validation regex.
    - `[ZC-6] Phase 1.5: Web Push Notification Engine & Service Worker`: Closed issue #6 with audit notes referencing `public/sw.js`, VAPID key pairing, and multi-device preference management via `/api/push/subscribe`.
    - `[ZC-7] Phase 1.6: 1-Minute Cron Dispatcher & Sleep Shield Guardrail`: Closed issue #7 with audit notes referencing `/api/cron/dispatch-notifications`, distributed locks, short leases, and Sleep Shield guarantees.
    - `[ZC-8] Phase 2: Moderation & Anti-Dodge Controls`: Closed issue #8 with audit notes referencing `ModDrawer.tsx`, passcode/session unlock, and roster admin API `/api/mod`.
    - `[ZC-9] Phase 2.1: Passcode-Protected Moderator Drawer (ModDrawer.tsx)`: Closed issue #9 with audit notes referencing drawer UI, pending queue, and `<TimezoneSelect />`.
    - `[ZC-10] Phase 2.2: Instant Cooldown Override & Roster Admin API`: Closed issue #10 with audit notes referencing `/api/mod` CRUD, rate limiting, and live allowlist authorization.
  - Verified `gh issue list --state open` is now 100% clean (0 open issues).
* **Jira Board & Cloud API Synchronization:**
  - Updated GitHub Repository secret `JIRA_TOKEN` via `gh secret set JIRA_TOKEN` with the refreshed Atlassian API key.
  - Authenticated against `krishjaiswal2182003.atlassian.net` as `krish.jaiswal2182003@gmail.com`.
  - Discovered all 13 issues in project `ZC` and transitioned all active tasks to `Done` (IDs verified on Jira):
    - `ZC-1`: Phase 1 MVP: Core Cross-Timezone Accountability -> `Done`
    - `ZC-2`: Phase 1.1: Database Schema & Supabase Configuration -> `Done`
    - `ZC-3`: Phase 1.2: Luxon Sleep Engine & Cross-Timezone Calculations -> `Done`
    - `ZC-4`: Phase 1.3: Warm Dark Mobile Dashboard UI & Status Buckets -> `Done`
    - `ZC-5`: Phase 1.4: Self-Service Schedule Edit Modal & 48-Hour Cooldown -> `Done`
    - `ZC-6`: Phase 1.5: Web Push Notification Engine & Service Worker -> `Done`
    - `ZC-7`: Phase 1.6: 1-Minute Cron Dispatcher & Sleep Shield Guardrail -> `Done`
    - `ZC-8`: Phase 2: Moderation & Anti-Dodge Controls -> `Done`
    - `ZC-9`: Phase 2.1: Passcode-Protected Moderator Drawer (ModDrawer.tsx) -> `Done`
    - `ZC-10`: Phase 2.2: Instant Cooldown Override & Roster Admin API -> `Done`
    - `ZC-11`: Phase 3: Sleep Streaks, Badges & Discord Webhooks -> `Done`
    - `ZC-12`: Phase 3.1: Bedtime Compliance Scoring & Streak Tracking -> `Done`
    - `ZC-13`: Phase 3.2: Automated Discord Channel Webhooks & Polish -> `Done`
  - Added idempotency check to `scripts/transition-jira-issue.mjs` verifying current status before fetching transitions, preventing errors when issues are already in target status.
  - Updated JQL search endpoint in `scripts/transition-jira-issue.mjs` to request explicit fields (`id,key,summary,status`).
* **Architecture & Roadmap Change of Plans Documentation:**
  - Documented deprecation of legacy unauthenticated registration `POST /api/members` (HTTP 410 Gone) in favor of Discord OAuth2 authentication.
  - Documented evolution of "Custom Quiet Hours" into dynamic Sleep Shield early check-in ("I'm In Bed") and excused Metastrike passes.
  - Documented locking of Discord handles (auto-filled from Discord OAuth) to prevent member impersonation.
  - Documented consolidation of legacy API proxy routes into canonical endpoints (`/api/cron/dispatch-notifications`, `/api/members/strikes`, `/api/members/strikes/metastrike`).
* **Verification Check:**
  - `npx tsc --noEmit` clean (0 errors).
  - `npm run test:unit` clean (19/19 suites passed).

### Phase 58: Mandatory Unit Testing Directive in Agent Specifications
* **Multi-Agent Directive Update (`AGENTS.md`):**
  - Added Rule 7 to **Golden Operating Rules**: Every feature that is implemented **must** have corresponding automated unit tests. Features are never considered complete or merge-ready without automated test coverage (`npm run test:unit` must pass cleanly).
  - Updated Section 2 (Mandatory Handoff Protocol) to mandate recording `npm run test:unit` verification results alongside `npx tsc --noEmit`.
* **Agent Technical Guardrails Update (`AGENT_RULES.md`):**
  - Updated Section 6 (Execution & Verification Protocol) with Step 2: "Mandatory Unit Tests: Every feature or endpoint that is implemented **must** have corresponding automated unit tests. Run `npm run test:unit` and verify all suites pass cleanly before concluding your task or opening a PR."
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified passing (19/19 suites passed cleanly).

### Phase 57: CI Pipeline Test Runner TypeScript Loader, Node 22 & Offline CI Isolation Fixes
* **TypeScript ESM Module Resolution in CI (`package.json`, `package-lock.json`):**
  - Added `tsx` (`^4.23.15`) to `devDependencies` so Node.js environments can cleanly resolve and transpile TypeScript modules (`.ts` files like `src/lib/sleepEngine.ts`, `src/lib/auth.ts`, `src/lib/rateLimit.ts`) imported by `.mjs` test suites.
  - Updated npm test scripts (`"test"`, `"test:unit"`, `"test:all"`) to invoke `node --import tsx scripts/run-tests.mjs ...`.
* **Universal Test Subprocess Loader Propagation (`scripts/run-tests.mjs`):**
  - Enhanced child process argument construction in `scripts/run-tests.mjs` to detect active TypeScript loaders (`tsx` or `strip-types`) in `process.execArgv` and forward them, or prepend `--import tsx` when spawning child test suites via `child_process.spawnSync`.
  - Guarantees all 19 offline unit test suites run cleanly across local workstations and GitHub Actions CI without `ERR_UNKNOWN_FILE_EXTENSION` errors.
* **Node.js 22 LTS CI Upgrade & WebSocket Polyfill (`.github/workflows/ci.yml`, `src/lib/db.ts`):**
  - Upgraded GitHub Actions CI workflow to Node.js 22 LTS (`node-version: 22`), matching `@types/node: ^22.13.1` and satisfying `@supabase/supabase-js`'s requirement for native global `WebSocket`.
  - Added a defensive `DummyWebSocket` polyfill in `src/lib/db.ts` for headless or Node < 22 environments where native WebSocket might be undefined, preventing client initialization crashes.
* **Offline CI Test Isolation (`scripts/test-*.mjs`):**
  - Audited all unit test suites (`test-login-and-auth.mjs`, `test-nag-notifications.mjs`, `test-strikes-system.mjs`, `test-signup-and-profiles.mjs`, `test-discord-webhook-and-assists.mjs`, `test-in-bed-and-streaks.mjs`, `test-phase1-pwa-push.mjs`).
  - Added explicit check `Boolean(supabaseUrl && supabaseKey && !supabaseUrl.includes('placeholder') && !supabaseKey.includes('placeholder'))` so placeholder CI credentials safely skip external network database calls without assertion failures.
* **Specification Sync (`BACKEND_TZ_PWA_SPEC.md`):**
  - Updated Section 5 to reflect Node.js 22 runner environment and `node --import tsx` syntax.

### Phase 56: Code Review & Security Hardening
* **Timezone Selector Accessibility & Touch Target UX (`src/components/TimezoneSelect.tsx`):**
  - Added default accessible name `aria-label="Timezone"` (with optional `ariaLabel` prop override) to `<select>`, ensuring screen readers and automated accessibility checkers can reliably identify the control when parent integrations lack an explicit `<label>`.
  - Updated the clear filter button to meet WCAG 2.5.5 minimum 44x44px touch targets (`min-w-[44px] min-h-[44px] w-11 h-11 flex items-center justify-center`), positioned cleanly in the search control.
  - Increased search input right padding to `pr-11` (44px) so input text does not overlap with the touch-accessible clear button.
* **Cron Execution Lock Concurrency & Memory Hygiene (`src/lib/cronDispatcher.ts`):**
  - Hardened `acquireCronLock` so database update or insert errors immediately delete provisional in-memory lock entries (`inMemoryCronLocks.delete(lockKey)`) before returning false, retaining the local lock only when the database confirms an active lock and its expiry.
  - Conditioned lock renewal updates with `.lte('expires_at', nowIso)` and `.select('lock_key').maybeSingle()` to prevent race conditions where concurrent runners both renew expired locks simultaneously.
* **Atomic Persistent Rate Limiting (`src/lib/rateLimit.ts`):**
  - Implemented `atomicIncrementRateLimitKey` utilizing optimistic concurrency control (CAS) via `.eq('count', existing.count)` on updates, conditional window resets via `.lte('expires_at', nowIso)`, and retry loops handling concurrent first-attempt insert collisions.
  - Applied atomic increments to both `recordPinFailurePersistent` and `recordVoteAttemptPersistent`.
  - Preserved read idempotency and failure-only tracking semantics for `checkPinRateLimit` / `checkPinRateLimitPersistent`, avoiding premature rate limit exhaustion on valid PINs or read checks.
* **Precise Timezone Search Query Filtering (`src/lib/sleepEngine.ts`):**
  - Refined `matchesTimezoneQuery` so hour-only queries (`!nq.m`) match a complete hour token boundary via regex `(?:gmt|utc)?${escapedSign}(?:${nq.h}|${parseInt(nq.h, 10)})(?::|\\b|$)`, preventing queries like `+1` from false-positive matching `+10`..`+14` while preserving partial-minute matches like `+5` matching `GMT+05:30`.
  - Filtered both merged runtime timezones and `BASE_IANA_TIMEZONES` fallback in `ALL_IANA_TIMEZONES` through `isValidTimezone`.
* **Automated Verification (`scripts/test-gmt-timezones.mjs`):**
  - Added assertions verifying `+1` matches `GMT+01:00` without matching `GMT+10:00`/`GMT+12:00`, `+5` matches `Asia/Kolkata` (`GMT+05:30`), and all `ALL_IANA_TIMEZONES` pass `isValidTimezone`.

### Phase 55: Automated CI Pipeline & Unified Test Runner
* **Helper Scripts Configuration (`package.json`):**
  - Added `"typecheck": "tsc --noEmit"` for TypeScript static validation.
  - Added `"test:unit": "node scripts/run-tests.mjs --unit"` executing all 19 offline unit/static test suites.
  - Added `"test:all": "node scripts/run-tests.mjs --all"` executing all 20 verification suites including live DB integration tests.
  - Added `"test": "node scripts/run-tests.mjs --unit"`.
* **Cross-Platform Unified Test Runner (`scripts/run-tests.mjs`):**
  - Built a fast, cross-platform runner that cleanly executes `.mjs` test suites via `child_process.spawnSync`.
  - Categorized suites into offline standalone unit tests (19 suites) and live E2E database suites (`test-e2e-api-endpoints.mjs`).
  - Summarizes execution timing, total suites, passes, and detailed failure outputs.
* **Offline Fallback Hardening (`scripts/test-phase1-security.mjs`):**
  - Added automatic `.env.local` parser and graceful offline handling: runs pure unit tests (`sanitizeMember`) and skips remote database checks when Supabase credentials are not configured.
* **Automated GitHub Actions CI Workflow (`.github/workflows/ci.yml`):**
  - Configured CI pipeline triggered on `push` (to `main`, `dev`, `krish`) and `pull_request` (to `main`, `dev`).
  - Pipeline executes: checkout, Node.js 20 setup with npm cache, `npm ci`, `npm run typecheck`, `npm run build` (with safe dummy env vars), and `npm run test:unit`.
* **Verification Check:**
  - `npm run typecheck`: clean, 0 errors.
  - `npm run build`: compiled all 26/26 routes cleanly.
  - `npm run test:unit`: all 19/19 suites passed in under 10 seconds.
  - `npm run test:all`: all 20/20 suites passed cleanly.

### Phase 54: Task 4 - Global IANA & GMT Timezones Expansion & Reusable Selector
* **Comprehensive Global Timezone Catalog (`src/lib/sleepEngine.ts`, `src/lib/timezone.ts`):**
  - Expanded timezone support from a restricted 35-item list to the full canonical IANA timezone database (424 canonical timezones and regional aliases) plus all standard GMT offsets (`GMT-12:00` to `GMT+14:00`).
  - Added `BASE_IANA_TIMEZONES` guaranteeing complete cross-platform offline coverage for all inhabited continents and cities (Americas, Europe, Asia, Africa, Oceania, Pacific, Polar).
  - Added runtime enrichment with `Intl.supportedValuesOf('timeZone')` for dynamic forward-compatibility.
  - Implemented `ALL_TIMEZONES` uniting all canonical IANA zones with `GMT_OFFSETS`.
  - Implemented `isKnownTimezone(zoneStr)` to recognize canonical zones, offsets, and valid Luxon specifiers.
* **Intelligent Query Matching & Categorized Optgroups (`src/lib/sleepEngine.ts`):**
  - Implemented `getTimezoneGroups()` generating 8 structured groups with live, DST-accurate GMT offset labels:
    - `Popular Timezones` (Curated Discord community hotspots)
    - `Standard GMT Offsets` (All 38 standard GMT / UTC offsets from -12:00 to +14:00)
    - `Americas` (144 canonical cities and territories)
    - `Europe` (58 canonical cities and territories)
    - `Asia` (83 canonical cities and territories)
    - `Africa` (52 canonical cities and territories)
    - `Oceania & Pacific` (49 canonical cities and territories)
    - `Atlantic, Indian & Polar` (34 canonical regions)
  - Implemented `matchesTimezoneQuery(value, label, query)` and `filterTimezoneGroups(groups, query)` supporting intelligent search by city name, country/region, timezone ID, or offset (e.g. `karachi`, `london`, `new york`, `+5`, `-5`, `GMT+5:30`, `+5:30`).
* **Reusable Searchable Timezone Selector Component (`src/components/TimezoneSelect.tsx`):**
  - Created `<TimezoneSelect />` with real-time text filter and clear button styled strictly according to the Warm Dark design system (`#120F0D` bg, `#2A2421` border, `#F5EBE1` text, `#E89D47` amber focus).
  - Guaranteed zero loss or accidental modification of existing user timezones: if a user's current timezone is not in the filtered results or represents a custom/legacy zone, it is automatically pinned at the top as an active option (`[Current Selection]`), preventing any accidental changes or form overrides.
* **Frontend Integration Across All Signup, Member & Mod Views:**
  - `src/app/join/page.tsx`: Upgraded member onboarding/signup form to use `<TimezoneSelect />`, enabling friends in any global timezone or ±GMT offset to easily find or auto-detect their local timezone.
  - `src/components/MyScheduleModal.tsx`: Upgraded member self-service schedule editor to use `<TimezoneSelect />`.
  - `src/components/ModDrawer.tsx`: Upgraded both member schedule editing and new member creation forms to use `<TimezoneSelect />`.
* **Zero Database Mutation of Existing User Timezones:**
  - Strictly preserved all existing user timezones (`Asia/Tokyo`, `America/New_York`, `Europe/London`, `Asia/Kolkata`, etc.) without altering any database records or migrations.
* **Expanded Timezone Test Suite (`scripts/test-gmt-timezones.mjs`):**
  - Added test suites 8, 9, 10, and 11 verifying `ALL_IANA_TIMEZONES`, `ALL_TIMEZONES`, `getTimezoneGroups()`, `filterTimezoneGroups()` with city & offset queries, and verification that all existing user timezones remain valid and intact.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` compiled all 26/26 routes cleanly.
  - `node scripts/test-gmt-timezones.mjs` passed all 11 test suites.
  - `node scripts/test-weekend-hours.mjs` passed all 32 tests.
  - `node scripts/test-schedule-cooldown.mjs` passed all 14 tests.
  - `node scripts/test-wake-up-and-overflow.mjs` passed cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.

### Phase 54: CodeRabbit Review Findings Resolution Across CI, Rate-Limiting, Cron Leases & Test Isolation
* **GitHub Actions CI Security Hardening (`.github/workflows/ci.yml`):**
  - Added top-level `permissions: contents: read` block restricting default workflow token scopes to read-only.
  - Added `with: persist-credentials: false` under `actions/checkout@v4` preventing token persistence in local runner git config.
* **Documented Setup & Copyable Migration RLS Enforcement (`BACKEND_TZ_PWA_SPEC.md`, `HANDOFF.md`):**
  - Added `ALTER TABLE ENABLE ROW LEVEL SECURITY`, `REVOKE ALL FROM anon, authenticated`, `GRANT ALL TO service_role`, and service-role policies for both `public.rate_limits` and `public.cron_locks` in `BACKEND_TZ_PWA_SPEC.md` and `HANDOFF.md`.
* **Rate Limiter OCC Retry Exhaustion Protection (`src/lib/rateLimit.ts`):**
  - Defined and exported `RateLimitConflictError` with code `RATE_LIMIT_RETRY_EXHAUSTED` and key context.
  - Increased compare-and-swap (CAS) retry attempts to 5 with jittered exponential backoff in `atomicIncrementRateLimitKey`.
  - Threw `RateLimitConflictError` upon retry exhaustion instead of discarding attempts, and propagated the error through `recordPinFailurePersistent` and `recordVoteAttemptPersistent`.
  - Added comprehensive automated unit tests in `scripts/test-pin-rate-limiting.mjs` verifying OCC conflict simulation and error propagation.
* **Cron Dispatcher Short Processing Leases & Crash Recovery (`src/lib/cronDispatcher.ts`):**
  - Reduced initial lock lease during active notification dispatch from 24 hours to 5 minutes (`NOTIFICATION_LEASE_SECONDS = 300`), eliminating 24-hour lockout stalls when serverless runners crash mid-dispatch.
  - Added incremental delivery tracking (`delivered_sub_ids`) in lock metadata for personal notifications, community nag alerts, and Discord webhooks.
  - Preserved previously delivered targets across worker crash-recovery renewals so recovered runs never send duplicate push notifications.
  - Upgraded completed dispatches to durable 24-hour locks with `completed: true` via `markCronLockCompleted`.
  - Added automated unit test suite in `scripts/test-push-and-cron.mjs` verifying lease acquisition, worker crash recovery, duplicate prevention, and durable completion sealing.
* **Offline Test Suite Isolation & Explicit Integration Opt-In (`scripts/`):**
  - Updated `scripts/run-tests.mjs` to inject `RUNNER_MODE: mode` into child test process environments.
  - Updated `scripts/test-phase1-security.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-discord-webhook-and-assists.mjs`, `scripts/test-in-bed-and-streaks.mjs`, `scripts/test-nag-notifications.mjs`, `scripts/test-signup-and-profiles.mjs`, `scripts/test-strikes-system.mjs`, and `scripts/test-phase1-pwa-push.mjs` to require both explicit `RUNNER_MODE === 'all'` opt-in AND real credentials, ensuring `npm run test:unit` is 100% offline and never writes to Supabase even when `.env.local` exists.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run test:unit` verified clean with all 19/19 test suites passing (11.44s).

### Phase 53: Task 3 - Database-Backed Rate Limiting & Cron Idempotency Locks
* **Database Schema Enhancement (`supabase/schema.sql`, `src/lib/db.ts`):**
  - Added `public.rate_limits` table with indexes (`idx_rate_limits_expires_at`) for persistent serverless rate limiting.
  - Added `public.cron_locks` table with indexes (`idx_cron_locks_expires_at`) for distributed execution locks and notification idempotency.
  - Added Row-Level Security (RLS) policies for `rate_limits` and `cron_locks` with service-role full access.
  - Added `RateLimitRow` and `CronLockRow` interfaces to `src/lib/db.ts`.
* **Database-Backed Rate Limiter Refactor (`src/lib/rateLimit.ts`):**
  - Upgraded rate limiter to query and store attempt counts and lockouts in the `rate_limits` table via `src/lib/db.ts`.
  - Maintained synchronized dual-layer caching (global in-memory map + Supabase persistence) with graceful offline fallback for unit tests and local development.
  - Preserved 100% backward-compatible function signatures across synchronous and async callers (`checkPinRateLimit`, `checkPinRateLimitPersistent`, `recordPinFailure`, `recordPinFailurePersistent`, `resetPinFailure`, `checkVoteRateLimitPersistent`, etc.).
  - Added opportunistic pruning of expired rate limit rows.
* **Cron Dispatcher Idempotency Locks (`src/lib/cronDispatcher.ts`):**
  - Implemented `acquireCronLock`, `releaseCronLock`, and `clearAllCronLocks` backed by `cron_locks` with in-memory fallback.
  - Added 55-second window-level execution lock (`cron_window:<YYYY-MM-DDTHH:mm>`) to prevent duplicate runs when Vercel Cron and GitHub Actions fire within the same minute window.
  - Added per-member 24-hour event idempotency locks (`notif:<member_id>:<date>:<event_type>`) ensuring zero duplicate Web Push notifications or Discord webhooks during retries or concurrent dispatches.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` compiled all 26/26 routes cleanly.
  - `node scripts/test-pin-rate-limiting.mjs` passed cleanly.
  - `node scripts/test-push-and-cron.mjs` passed cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.
  - `node --env-file=.env.local scripts/test-phase1-security.mjs` passed cleanly.

### Phase 52: Task 2 - Consolidate Redundant API Proxies into Canonical Endpoints
* **API Proxy Redundancy Audit & Elimination:**
  - Audited all occurrences of `/api/cron`, `/api/members/strike`, `/api/members/strikes/vote`, and `/api/members/metastrike` across `src/`, `scripts/`, `.github/workflows/`, and `vercel.json`.
  - Confirmed `.github/workflows/cron-dispatcher.yml` and `vercel.json` already point directly to the canonical `/api/cron/dispatch-notifications` endpoint.
  - Updated [`src/app/page.tsx`](file:///d:/Projects/Z%20Catchers/src/app/page.tsx#L597) to target canonical `/api/members/strikes` directly instead of `/api/members/strikes/vote`.
  - Deleted redundant pass-through proxy routes and directories:
    - `src/app/api/cron/route.ts` (proxied to `./dispatch-notifications/route`)
    - `src/app/api/members/strike/route.ts` (proxied to `../strikes/route`)
    - `src/app/api/members/strikes/vote/route.ts` (proxied to `../route`)
    - `src/app/api/members/metastrike/route.ts` (proxied to `../strikes/metastrike/route`)
* **Route Structure Consolidation:**
  - Standardized canonical endpoints:
    - Cron: `/api/cron/dispatch-notifications`
    - Strikes: `/api/members/strikes`
    - Metastrike: `/api/members/strikes/metastrike`
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` compiled all 26/26 static and dynamic routes cleanly.
  - `node scripts/test-push-and-cron.mjs` passed cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.

### Phase 51: Task 1 - Metastrike Route Resolution & Standardization
* **Metastrike Handler & Export Inspection (`src/app/api/members/strikes/metastrike/route.ts`):**
  - Confirmed `src/app/api/members/strikes/metastrike/route.ts` is the canonical implementation exporting `POST`.
* **Frontend and Codebase Audit:**
  - Audited `src/components/MetastrikeModal.tsx`, `src/components/MemberCard.tsx`, `src/app/page.tsx`, `scripts/test-strikes-system.mjs`, and `scripts/test-e2e-api-endpoints.mjs`.
  - Confirmed all active UI callers (`MetastrikeModal.tsx`) already target the canonical `/api/members/strikes/metastrike` route.
* **Backward-Compatible Re-Export (`src/app/api/members/metastrike/route.ts`):**
  - Verified `src/app/api/members/metastrike/route.ts` cleanly re-exports `POST` from `../strikes/metastrike/route` with zero typecheck or build errors.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` compiled all 30/30 static and dynamic routes cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.

### Phase 50: Production Release PR #26 (`dev` → `main`)
* **Production Release Pull Request Creation:**
  * Created production release Pull Request [#26 (`dev` → `main`)](https://github.com/KrishJdev/Z-Catchers/pull/26) to promote verified features from Phase 49 into production (`main`).
  * Encompasses sleeping state to awake undo action, early wake-up state machine override in `sleepEngine.ts`, `WOKE_UP` notification logging, moderator reset controls, hero greeting dynamic state, and symmetrical flexbox layout eliminating "Leave quiet note" overflow.
* **Comprehensive Release Verification Check:**
  * Clean zero-conflict tree merge verified between `origin/main` and `origin/dev`.
  * `npx tsc --noEmit` verified clean with 0 errors.
  * `npm run build` verified clean with all 30/30 static and dynamic routes compiled.
  * All automated test suites executed and verified passing (`scripts/test-wake-up-and-overflow.mjs`, `scripts/test-nag-notifications.mjs`, `scripts/test-in-bed-and-streaks.mjs`, `scripts/test-strikes-system.mjs`).

### Phase 49: Sleeping State to Awake Undo Action & Leave Quiet Note Overflow Fix
* **Problem Diagnosis & Root Cause:**
  - **Leave Quiet Note Overflow:** In `MemberCard.tsx`, when a member was rendered in `bucket === 'SLEEPING'`, the bottom action row placed the left action button (`Shield On (Muted)` or `Vote Strike`) and right journal link (`Leave quiet note ↗`) side-by-side using `flex items-center justify-between gap-2 w-full`. Because both elements were constrained with `whitespace-nowrap` without `flex-1 min-w-0` or `truncate`, their combined width (~281px) exceeded the available width inside card columns in 2-column or 3-column responsive grids (~240px-260px), pushing `Leave quiet note` horizontally out of the card container.
  - **Lack of Awake Undo Transition:** When a member tapped `"I'm in Bed"` (or was marked sleeping by mistake), there was no prominent button to transition back from sleeping state to awake. Furthermore, if the sleeper's local time fell inside the scheduled 8-hour sleep window (`diffMinutes > 60`), the sleep engine (`computeMemberState`) hardcoded `bucket = 'SLEEPING'`, preventing cancellation from moving the member back to `AWAKE`.
* **Leave Quiet Note Overflow Resolution (`src/components/MemberCard.tsx`):**
  - **Symmetrical Flexbox Distribution:** Applied `flex items-center gap-2 w-full` with `flex-1 min-w-0` on both child action elements in `bucket === 'SLEEPING'`.
  - **Responsive Truncation:** Wrapped the `"Leave quiet note"` label in `<span className="truncate">Leave quiet note</span>` alongside `<ExternalLink className="h-3.5 w-3.5 shrink-0" />`. This guarantees mathematically that neither button can ever overflow the card boundary, even on narrow 240px card viewports.
* **Sleeping State to Awake Undo Architecture & State Machine:**
  - **Database & Runtime Member Entity (`src/lib/db.ts`):** Added `is_woke_up?: boolean` to the `Member` interface to capture active awake overrides.
  - **Sleep Engine Awake Transition (`src/lib/sleepEngine.ts`):** Updated `computeMemberState` to evaluate `member.is_woke_up`. When true, the member immediately transitions to `bucket = 'AWAKE'`, `status = 'AWAKE'`, with `isSleepShieldActive = false`, enabling members to reliably return to awake status even during their scheduled sleep window.
  - **In-Bed API Route Awake & Cancellation Engine (`src/app/api/members/in-bed/route.ts`):**
    - Enhanced `action === 'cancel'` / `action === 'wake_up'` to remove `IN_BED_EARLY` from `notification_logs`, clear `last_notified_stage`, and record a `WOKE_UP` notification log for today's sleep cycle date, returning `is_in_bed: false` and `is_woke_up: true`.
    - Updated `action === 'check_in'` to automatically purge any active `WOKE_UP` record for the cycle date before setting `IN_BED_EARLY`.
    - Supported moderator authorization via `verifyModeratorAuthorization(request)`, enabling moderators (via mod session or passcode) to undo sleep check-ins for any community member.
    - Updated `GET` endpoint to return both `is_in_bed` and `is_woke_up` for the queried member.
  - **Members Hydration Engine (`src/app/api/members/route.ts`):** Hydrated `is_woke_up` by batch-querying recent `WOKE_UP` records from `notification_logs` and returning it across all members in the roster.
  - **Auth Session Hydration (`src/app/api/auth/me/route.ts`):** Hydrated `is_in_bed` and `is_woke_up` for the authenticated member profile.
* **UI Controls & Interactive Undo Buttons:**
  - **MemberCard Wake Up Button (`src/components/MemberCard.tsx`):**
    - In `bucket === 'SLEEPING'`, added a dedicated, touch-target compliant (`min-h-[44px]`) `Wake Up (Undo)` button (`border-status-amber/40 bg-status-amber/15 text-status-amber`) for the viewer, checked-in members, or moderators.
    - Enhanced the in-card confirmation banner with a prominent `[ ☀️ Undo ]` button.
    - Added an `optimisticWokeUp` state and updated status pill to reflect `Awake` when woken up.
    - In `bucket === 'AWAKE'`, added a `[ 🛏️ Go to Bed ]` button if the member had previously woken up and wants to check in again later.
  - **Dashboard Top Banner Wake Up Button (`src/app/page.tsx`):**
    - Replaced the understated `Undo` text link with a prominent `[ ☀️ Wake Up / Undo ]` button (`min-h-[44px]`).
    - Added dynamic personalized greeting for `claimedMember.is_woke_up` (`Good Morning, [Name]! You're marked as awake.` with `Back to Bed` button).
    - Passed `isModerator` to `MemberCard` across all four status buckets.
  - **Moderator Drawer Sleep Reset Control (`src/components/ModDrawer.tsx`):**
    - Added a `Wake Up / Undo Sleep` action directly inside the moderator administration roster table for any checked-in member, enabling server moderators to resolve accidental sleep status toggles instantly.
* **Verification Check:**
  - `npx tsc --noEmit` clean (0 errors).
  - `npm run build` clean (all 30/30 dynamic and static routes compiled).
  - `node scripts/test-wake-up-and-overflow.mjs` passed cleanly.
  - `node scripts/test-nag-notifications.mjs` passed cleanly.
  - `node scripts/test-in-bed-and-streaks.mjs` passed cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.

### Phase 48: Real-Time Bedtime Nag Notifications & Sleep Shield Guardrail Enforcement
* **Real-Time Bedtime Nag Notification Engine (`src/app/api/members/nag-notif/route.ts`):**
  - **Eligibility Verification:** Enables community members to send push notifications to friends who are within 30 minutes before their bedtime (`-30 <= diffMinutes < 0`) or past their bedtime (`0 <= diffMinutes <= 480`). Awake members well before bedtime (`diffMinutes < -30`) or past their 8-hour sleep cycle are strictly protected against reminder dispatch.
  - **Sleep Shield Guardrail:** Non-negotiable defense: if the target member has turned on their Sleep Shield (via early check-in `"I'm in Bed"`, active 8-hour sleep window, or excused Metastrike pass), push notifications strictly **will not go** (`shieldActive: true`), and the endpoint returns an informative response confirming that the recipient's Sleep Shield is safely active.
  - **Multi-Device Push Dispatch & Dead Subscription Pruning:** Dispatches Web Push payloads (`"🌙 Time to Catch Some Z's!"`) directly to all registered client endpoints in `push_subscriptions` via `sendPushNotification()`, automatically pruning expired 404/410 subscriptions.
  - **Anti-Spam Deduplication & Community Assists:** Restricts manual nags to 1 reminder per sender per sleeper per stage (`WIND_DOWN` vs `OVERDUE`) per local cycle date, and automatically records an assist in `notification_logs` to increment the live community assist counter (`"👥 X friends checked in tonight 🦊"`).
* **MemberCard Real-Time Nag Notification UI (`src/components/MemberCard.tsx`):**
  - **Profile Box Nag Notif Button:** Added an intuitive, accessible action button (`min-h-[44px] min-w-[44px]`) on the member's profile card for eligible peers.
  - **Shield Status Feedback:** If the recipient has turned on their Sleep Shield, the button visually reflects `Shield On` (with muted purple styling `border-status-slumber/40 bg-status-slumber/15 text-status-slumber`), and tapping it displays a gentle feedback toast: `"🛡️ [Name] has turned on their Sleep Shield. Nag notifications are muted."` without dispatching notifications.
  - **Optimistic State & Assist Counter Synchronization:** When tapped for active friends, the button transitions to `Sending...` with spinner, then updates to `Nag Sent` with a checkmark badge, emits a 15ms light haptic pulse, and increments the on-card assist counter.
  - **Multi-Bucket Layout Integration:** Elegantly positioned across `NAG NOW` (secondary action row alongside Vote Strike), `WINDING DOWN` (when within 30m of bedtime), and `SLEEPING` (indicating `Shield On (Muted)`).
* **Header Sleep Shield Toggle Live Synchronization (`src/app/page.tsx`):**
  - Synchronized `isSleepShieldActive` with authenticated member `currentUser.is_in_bed` state.
  - Connected the Header `Shield: Active / Off` toggle directly to the member's live Supabase check-in status via `/api/members/in-bed`, enabling instant personal Sleep Shield activation with toast feedback.
* **404 Not Found Page Component (`src/app/not-found.tsx`):**
  - Implemented Next.js 15 root `not-found.tsx` adhering to the Warm Dark low-blue-light design system (`#120F0D` background, `#F5EBE1` text, sleeping FoxMascot vector).
* **Automated Unit & Integration Test Suite (`scripts/test-nag-notifications.mjs`):**
  - Added unit test suite verifying time-window boundary conditions (`-30m` through `+480m`), Sleep Shield guardrail assertions, PostgreSQL unique constraint anti-spam deduplication, and check-in discovery.
* **Verification Check:**
  - `npx tsc --noEmit` clean (0 errors).
  - `npm run build` clean (all 30/30 dynamic and static routes compiled).
  - `node scripts/test-nag-notifications.mjs` passed cleanly.
  - `node scripts/test-strikes-system.mjs` passed cleanly.
  - `node scripts/test-login-and-auth.mjs` passed cleanly.
  - `node scripts/test-logout-flow.mjs` passed cleanly.
  - `node scripts/test-schedule-cooldown.mjs` passed cleanly.
  - `node scripts/test-phase1-pwa-push.mjs` passed cleanly.
  - `node scripts/test-profile-and-schedule-tab.mjs` passed cleanly.

### Phase 47: MemberCard Action Button Layout Stability & UI Button Normalisation
* **Problem Statement & Root Cause Diagnosis:**
  - In `MemberCard.tsx`, the primary `"Nag in Discord Journal"` action button and secondary contextual pills (Grace countdown, Vote Strike, Strike Issued, Metastrike Active) were rendered in a flex row with `flex-wrap` and `flex-1`.
  - When rendered in multi-column desktop grids or mobile single columns, the available width inside the card (~250px-300px) could not accommodate both elements side-by-side without wrapping.
  - Because `"Nag in Discord Journal"` lacked `whitespace-nowrap`, its text wrapped onto 3 vertical lines ("Nag in / Discord / Journal"), causing the button height to balloon from 44px to ~76px.
  - Furthermore, as time progressed (e.g. from 0-5m Grace period to >5m Overdue Vote Strike), the sibling element changed widths. This triggered erratic flex layout recalculations where the button wrapped onto two rows, snapped from 3 lines tall to 1 line tall, or shifted vertically whenever nag assist counters or strike logs updated.
* **MemberCard Action Bar Stabilization (`src/components/MemberCard.tsx`):**
  - **Height-Locked, Full-Width Primary Action:** The primary `"Nag in Discord Journal ↗"` button now spans the full card width (`w-full`) with height-locked dimensions (`h-11 min-h-[44px]`), single-line text (`whitespace-nowrap truncate`), and an invariant rounded shape (`rounded-xl`).
  - **Dedicated Secondary Action / Status Row:** Secondary contextual pills (Grace countdown `Grace: Xm left`, community verification `Vote Strike (X/2)`, `Strike Issued Tonight`, and `Metastrike Active: Reason`) now render in a dedicated, height-locked row directly below the primary button (`w-full h-9 min-h-[36px] whitespace-nowrap`).
  - **Zero Shape Shifting or Jumping:** Regardless of time progression, grace countdown, strike voting, or nag counter increments, the primary button retains its exact shape, size, and position without ever wrapping or distorting.
  - **Normalized Other MemberCard Buttons:** Normalized viewer "I'm in Bed Now" check-in (`h-11 min-h-[44px] whitespace-nowrap`), early check-in (`h-11 min-h-[44px] whitespace-nowrap`), viewer check-in undo banners (`h-11 min-h-[44px] whitespace-nowrap`), and viewer Metastrike excuse buttons (`h-11 min-h-[44px] whitespace-nowrap`).
* **Global UI Button Normalisation:**
  - `src/components/Header.tsx`: Normalized Mod Panel button, Alerts toggle button, member profile pill, log out button, and log in button to `h-11 min-h-[44px] whitespace-nowrap`.
  - `src/components/PwaBanner.tsx`: Normalized native "Install App" and "Turn On" push buttons to `h-10 min-h-[40px] whitespace-nowrap flex items-center justify-center`.
  - `src/components/PushModal.tsx`: Normalized "Send Test Alert", "Turn Off", and "Turn On Bedtime & Nag Alerts" buttons to `h-11 min-h-[44px] whitespace-nowrap`.
  - `src/components/MetastrikeModal.tsx`: Normalized "Cancel" and "Protect Tonight / Convert to Metastrike" submit buttons to `h-11 min-h-[44px] whitespace-nowrap`.
  - `src/components/MyScheduleModal.tsx`: Normalized "Lock", "Queue 48h Schedule Change / Save Profile Changes", and "Log Out of Fox Den" buttons to `h-11 min-h-[44px] whitespace-nowrap`.
  - `src/app/page.tsx`: Normalized banner "I'm in Bed (Goodnight)" button, Buddy filter toggles, and empty state CTA buttons to `h-11 min-h-[44px] whitespace-nowrap`.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` verified clean with all 29/29 routes compiled and prerendered.
  - `node scripts/test-phase2-mobile-touch-ux.mjs` passed cleanly.
  - `node scripts/test-login-and-auth.mjs` passed cleanly.

### Phase 46: Schedule Tab Redundancy Elimination & Discord Handle Auto-fill
* **Header Navigation Redundancy Elimination (`src/components/Header.tsx`):**
  * Removed the duplicate "My Schedule" button from the desktop command bar.
  * Tapping the authenticated member profile pill (`@${currentUser.discord_username}`) directly triggers the unified self-service profile and schedule modal (`onOpenSchedule`).
  * Updated profile pill tooltip to `Logged in as @${currentUser.discord_username}. Tap to view your profile & schedule.`.
* **Profile Modal Form Field Harmonization (`src/components/MyScheduleModal.tsx`):**
  * Auto-filled Discord Handle: Eliminated the confusing optional manual input for "Discord Handle". The Discord handle is now auto-filled from the user's authenticated Discord account (with a checkmark badge `Auto-filled from Discord` and lock icon), and rendered as read-only and disabled.
  * Website Username Modification: Relabeled the editable username input to **"Website Username"** with descriptive caption: *"Your display name shown across Z Catchers. You can modify this anytime."* Members can freely customize their website username without affecting their linked Discord identity.
  * Unified Modal Title: Updated modal heading to **"My Profile & Schedule"** with subtitle *"Accountability settings, sleep schedule & website profile"*.
* **Database & Auth Pipeline Auto-Healing (`src/app/api/auth/me/route.ts`, `src/lib/auth.ts`):**
  * Added fallback auto-population in `/api/auth/me` and `/api/auth/discord/callback` to ensure `discord_handle` is always preserved and auto-healed with `@` formatting.
  * Verified and updated active member database row in Supabase (`discord_id = 617551062102048779`) with `discord_handle = '@krish'`.
* **Automated Regression Test Suite (`scripts/test-profile-and-schedule-tab.mjs`):**
  * Created unit test suite verifying that "My Schedule" is removed from Header, profile pill opens the modal, "Website Username" is editable, and "Discord Handle" is read-only and auto-filled.
* **Verification Check:**
  * `npx tsc --noEmit` clean (0 errors).
  * `npm run build` clean (29/29 routes compiled and prerendered).
  * `node scripts/test-profile-and-schedule-tab.mjs` passed cleanly.
  * `node scripts/test-login-and-auth.mjs` passed cleanly.
  * `node scripts/test-logout-flow.mjs` passed cleanly.
  * `node scripts/test-phase35-pwa-phone-robustness.mjs` passed cleanly.

### Phase 45: Production Release PR #20 (`dev` → `main`)
* **Production Release Pull Request Creation:**
  * Created production release Pull Request [#20 (`dev` → `main`)](https://github.com/KrishJdev/Z-Catchers/pull/20) to promote all verified, hardened features from Phases 33 through 44 into production (`main`).
  * Encompasses Discord OAuth2 authentication & 90-day rolling sessions (Phases 39–42), community 2-vote strikes & excused metastrikes accountability engine (Phases 34, 37, 38), mobile PWA safe areas, keyboard avoidance, and offline caching (Phases 35–36), DST-resilient timezone calculations (Phase 33), database maintenance profile purges (Phase 43), and root layout hydration protection (Phase 44).
* **Comprehensive Release Verification Check:**
  * Clean zero-conflict tree merge verified between `origin/main` and `origin/dev`.
  * `npx tsc --noEmit` verified clean with 0 errors.
  * `npm run build` verified clean with all 29/29 static and dynamic routes compiled.
  * All automated test suites executed and verified passing (`scripts/test-strikes-system.mjs`, `scripts/test-login-and-auth.mjs`, `scripts/test-logout-flow.mjs`, `scripts/test-weekend-hours.mjs`).


### Phase 45: Production Deployment Auth Resilience & Cryptographic Fallback (SESSION_SECRET & PIN_SALT)
* **Resilient Production Key Fallback (`src/lib/auth.ts`):**
  - **Issue Resolved:** On Vercel production deployments, if `SESSION_SECRET` or `PIN_SALT` was not explicitly set in project environment variables, `getSessionSecret()` threw a fatal unhandled error: `"Authentication error: SESSION_SECRET environment variable is required in production."`, redirecting users to `/join` with an error banner upon Discord login callback.
  - **Cryptographic Key Derivation:** Updated `getSessionSecret()` and `getPinSalt()` to never throw unhandled exceptions in production. If the explicit environment variable is omitted, the engine deterministically derives a 256-bit HMAC secret key from server credentials (`SUPABASE_SERVICE_ROLE_KEY` or `DISCORD_CLIENT_SECRET`) via `crypto.createHmac('sha256', serverKey).update(...)` or falls back to a stable den secret string.
  - **Candidate Multi-Key Token Verification (`getVerificationSessionSecrets`):** In `verifySessionToken` and `verifyClaimToken`, incoming HMAC-SHA256 tokens are verified against all candidate secrets (explicit secret, derived key, fallback key). This ensures active 90-day sessions remain valid and seamless even during secret rotations or when `SESSION_SECRET` is later added to hosting provider settings.
  - **Automated Test Suite (`scripts/test-login-and-auth.mjs`):** Added Section 1B verifying that under `NODE_ENV='production'` without `SESSION_SECRET` or `PIN_SALT`, neither helper throws, session and claim tokens are successfully created and verified, and tokens signed under fallback verify cleanly after explicit `SESSION_SECRET` is subsequently defined.
* **Profile & Schedule Redundancy Elimination (`src/components/MyScheduleModal.tsx`, `scripts/test-profile-and-schedule-tab.mjs`):**
  - Clarified user display names by labeling the editable profile input as `"Website Username"`.
  - Displayed the Discord Handle as an auto-filled, read-only field with a green `"Auto-filled from Discord"` checkmark and lock icon to prevent member impersonation.
* **Environment Documentation (`.env.example`):**
  - Updated configuration notes clarifying that while `SESSION_SECRET` and `PIN_SALT` are strongly recommended in production, the engine provides automatic resilient derivation from server credentials to prevent login lockouts.
* **Verification Check:**
  - `npx tsc --noEmit` verified clean with 0 errors.
  - `npm run build` verified clean with 29/29 routes compiled.
  - All automated test suites passed:
    - `node scripts/test-login-and-auth.mjs` (including Section 1B production secret fallback)
    - `node scripts/test-profile-and-schedule-tab.mjs`
    - `node scripts/test-logout-flow.mjs`
    - `node scripts/test-strikes-system.mjs`
    - `node scripts/test-phase35-pwa-phone-robustness.mjs`

### Phase 44: Root Layout Browser Extension Hydration Mismatch Fix
* **Client Attribute Hydration Suppression (`src/app/layout.tsx`):**
  * Added `suppressHydrationWarning` to the root `<html>` and `<body>` elements in [`src/app/layout.tsx`](./src/app/layout.tsx).
  * Resolved the React 19 / Next.js 15 SSR-to-client hydration mismatch error caused by third-party browser extensions (e.g. WebCRX injecting `webcrx` and `webcrx-bridged` attributes onto `<html>` before React loads).
* **Verification Check:**
  * `npx tsc --noEmit` verified clean with 0 errors.
  * `npm run build` verified clean with 29/29 routes compiled and prerendered.
  * Regression test suite passed (`node scripts/test-login-and-auth.mjs`).

### Phase 43: Website Profile Cleanup & Review Remediations (PR #18)
* **Explicit Allowlist Discovery Enforcement (`scripts/purge-old-profiles.mjs`):**
  * Restricted member discovery query to `LEGACY_MEMBER_IDS_TO_PURGE` (`Krish` and `FoxOAuth_1794391141330`), ensuring non-allowlisted community members can never reach the deletion flow.
* **Strict Verification Error Handling (`scripts/purge-old-profiles.mjs`):**
  * Hardened post-purge members count verification to fail explicitly when query errors occur or when remaining count is non-zero, preserving error context.
* **100% Docstring Coverage (`scripts/purge-old-profiles.mjs`):**
  * Added comprehensive JSDoc docstrings for `LEGACY_MEMBER_IDS_TO_PURGE`, `purgeOldProfiles`, and `run` to satisfy the docstring coverage threshold.
* **Verification Check:**
  * Clean execution with `node --env-file=.env.local scripts/purge-old-profiles.mjs` (0 members remaining verified).
  * `npx tsc --noEmit` verified clean with 0 errors.

### Phase 42: Comprehensive Follow-Up CodeRabbit Review Remediations (14/14 Threads Resolved, 27/27 Total on PR #17)
* **Live Allowlist Recheck on Profile Claiming (`src/app/api/auth/claim-profile/route.ts`):**
  * Prevented privilege escalation via cached claim token `payload.isModerator`: caller moderator privileges are now re-checked dynamically against the live `isModDiscordId(payload.discordId)` allowlist at claim time.
  * Corrected `existingLinked` query to select `id, role, is_moderator` and calculate live status rather than trusting stale token claims.
  * Added regression test in `scripts/test-login-and-auth.mjs` verifying that tokens with stale cached `isModerator: true` cannot claim moderator profiles or bypass live authorization checks.
* **Persistent Discord-Scoped Moderator Passcode Rate Limiting (`src/app/api/auth/claim-profile/route.ts`):**
  * Added persistent sliding-window rate limiting scoped to `mod_claim:${payload.discordId}` before `verifyModPasscode`, preventing brute-force attacks against master passcodes during profile claims and returning HTTP 429 when exhausted.
* **Preservation of Database Flag-Only Moderator Roles (`src/app/api/auth/discord/callback/route.ts`):**
  * Updated `isDbMod` calculation to `member.role === 'moderator' || member.is_moderator === true`, preserving database flag-only moderator assignments across Discord OAuth logins.
* **Discord-Linked Cancellation Protection & Atomic Write Guard (`src/app/api/members/cancel-pending/route.ts`):**
  * Blocked PIN cancellations on Discord-linked profiles (`!isModerator && !isSessionOwner && member.discord_id` returns HTTP 403 Forbidden).
  * Guarded cancellation updates with `{ requireUnlinkedDiscord: !isModerator && !isSessionOwner }` to prevent race conditions during concurrent profile claims.
* **Inactive Member Session Rejection (`src/app/api/members/update-schedule/route.ts`, `src/app/api/members/cancel-pending/route.ts`):**
  * Enforced active member checks (`!currentMember.is_active` / `!member.is_active` returns 403) for session owners in schedule update and pending cancellation routes, preserving moderator overrides.
* **Bounded Discord Webhook Network Requests (`src/lib/discordWebhook.ts`):**
  * Added `signal: AbortSignal.timeout(5000)` to all `sendDiscordWebhook` requests, guaranteeing that hanging or slow Discord webhook calls cleanly abort without stalling community strike confirmations.
* **Restored Persistent Rate Limiting on Moderator Webhook Endpoints (`src/app/api/mod/webhook/route.ts`):**
  * Added persistent rate limiting (`checkPinRateLimitPersistent`, `recordPinFailurePersistent`, `resetPinFailurePersistent`) before `verifyModeratorAuthorization` across both GET and POST handlers.
* **UI Moderator Passcode Entry & Label Accessibility (`src/app/join/page.tsx`):**
  * Exposed conditional master moderator passcode input field when claiming an unlinked moderator profile, submitting `mod_passcode` with the claim payload.
  * Associated Profile PIN label with input using matching `htmlFor="claim-profile-pin"` and `id="claim-profile-pin"`.
* **Design System 44px Touch Targets & Notice Cleanliness (`src/components/ModDrawer.tsx`, `src/components/MyScheduleModal.tsx`):**
  * Added `min-h-[44px]` to the session-unlock button in `ModDrawer.tsx` and the secondary `/join` onboarding link in `MyScheduleModal.tsx`.
  * Added `!isOwner` guard to the "Unclaimed Profile: Choose a 4-Digit PIN" notice in `MyScheduleModal.tsx` so verified owners without PINs are not shown inapplicable PIN-claim notices.
* **Live Discord ID Only in Moderator Authorization (`src/lib/auth.ts`):**
  * Updated `verifyModeratorAuthorization` to strictly verify live `isModDiscordId(member.discord_id)`, removing the `session.discordId` fallback.
* **Asynchronous Test Cleanup Persistence (`scripts/test-login-and-auth.mjs`):**
  * Replaced `process.exit(1)` with `process.exitCode = 1` in error/failure blocks to ensure Node executes asynchronous `finally` cleanup.
* **GitHub PR #17 Programmatic Thread Resolution:**
  * Replied to all 14 new review comments with commit references and programmatically resolved all 14 threads via GitHub GraphQL API (`resolveReviewThread`), achieving **100% resolution (27/27 total threads resolved)**.

### Phase 41: Complete CodeRabbit Review Remediations & PR #17 Update
* **Resolution of All 12 CodeRabbit Review Threads on PR #17 (`KrishJdev/Z-Catchers#17`):**
  * **Thread #1 (`/api/auth/claim-profile`):** Resolved. Verified that caller moderator privileges derive strictly from authenticated Discord identity (`payload.isModerator || isModDiscordId(...)`), moderator profile claiming strictly requires moderator authorization (`hasModAuthorization`), legacy PIN profiles enforce `verifyPin` + persistent rate limiting (`checkPinRateLimitPersistent`), and atomic claim writes prevent concurrency races via `.is('discord_id', null)`.
  * **Thread #2 (`/api/auth/discord/callback`, `/api/auth/me`, `/api/auth/claim-profile`):** Resolved. Decoupled `MOD_DISCORD_IDS` environment allowlist from database persistence. Updated `/api/auth/me` to cease writing `role: 'moderator'` on env match, cleaned up stale `is_moderator` flags when `role !== 'moderator'`, and return `effectiveIsMod` dynamically. Removing a Discord ID from `MOD_DISCORD_IDS` immediately revokes moderator privileges across all requests.
  * **Thread #3 (`/api/auth/register`):** Resolved. Confirmed HTTP 410 Gone deprecation and redirection to Discord onboarding.
  * **Thread #4 & #5 (`/api/members/update-schedule`):** Resolved. Verified session owner exemption from PIN requirements while strictly preserving the 48-hour cooldown for regular edits; enforced moderator passcode rate limiting on all failed attempts even from profile owners.
  * **Thread #6 (`/api/mod`):** Resolved / Documented. Maintained dual-authorization architecture supporting verified Discord moderator sessions (with real-time live database active member status and `MOD_DISCORD_IDS` checks) alongside master `MOD_SECRET_PASSCODE` fallback per Phase 39 specification.
  * **Thread #7 (`LoginModal.tsx`):** Resolved. Implemented full accessible modal dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="login-modal-title"`), focus management, tab trapping, Escape key dismissal, previous focus restoration, $\ge 44\text{px}$ close touch target with `aria-label`, and Warm Dark amber styling.
  * **Thread #8 (`ModDrawer.tsx`):** Resolved. Aligned `/api/mod/webhook` with shared `verifyModeratorAuthorization` and enabled session-based drawer re-unlocking.
  * **Thread #9 & #10 (`MyScheduleModal.tsx`):** Resolved. Recomputed owner unlock state whenever modal opens (`isOpen`), and exempted session owners from required PIN input.
  * **Thread #11 (`src/lib/auth.ts`):** Resolved. Removed fast-path trust of session tokens in `verifyModeratorAuthorization`; strictly checks live Supabase database record for `is_active: true` and active `role === 'moderator' || isModDiscordId(...)` eligibility.
  * **Thread #12 (`supabase/schema.sql`):** Resolved. Corrected dollar-quote delimiters from `DO $` to `DO $$` and `END $;` to `END $$;`.
  * **Outside Diff & Minor Comments:** Verified role demotion cleans `is_moderator` flag in `/api/mod`, confirmed strike webhook dispatch on 2-vote confirmation, moved `getAppBaseUrl` to shared `@/lib/auth`, fixed `HANDOFF.md` heading reference to PR #17, and moved test suite cleanup to `finally` block with guarded deletion.
* **GitHub PR #17 Update & Thread Resolution:**
  * Added detailed resolution replies and programmatically resolved all 5 previously open review threads via GitHub GraphQL API (`resolveReviewThread`), achieving **100% resolution (12/12 threads resolved)**.
  * Pushed all 13 commits on branch `krish` to `origin/krish`.

### Phase 40: Comprehensive Code Review Remediations, Session Owner Auth & A11y (PR #17)
* **Live Moderator Authorization & Dynamic Revocation (`src/lib/auth.ts`, `src/app/api/auth/discord/callback/route.ts`):**
  * Updated `verifyModeratorAuthorization` so JWT session claims are used exclusively for identity verification (`session.memberId`). Live database lookup verifies active member status (`is_active`) and real-time eligibility (`role === 'moderator' || is_moderator || isModDiscordId(...)`), ensuring immediate revocation when permissions change.
  * In the Discord OAuth callback, dynamically computed `effectiveIsMod = isDbMod || isEnvMod` on login without mutating database `role` to `'moderator'`, keeping database role status separate and revoking env-derived access immediately if removed from `MOD_DISCORD_IDS`.
* **Atomic Profile Claiming & Rate-Limited Privilege Protection (`src/app/api/auth/claim-profile/route.ts`, `src/lib/db.ts`):**
  * In `src/lib/db.ts`, extended `updateMemberSafe` with `requireUnlinkedDiscord?: boolean` utilizing atomic `.is('discord_id', null)` filtering to prevent race conditions during concurrent claim attempts. Lost claims return HTTP 409 Conflict while database errors preserve HTTP 500 status.
  * Verified review finding at `src/app/api/auth/claim-profile/route.ts`: confirmed existing implementation enforces `requireUnlinkedDiscord: true` during claim updates, differentiates update errors (HTTP 500) from lost claims (0 rows updated returning `data: null`, HTTP 409), and added regression test in `scripts/test-login-and-auth.mjs`.
  * Sanitized unclaimed profile response in `GET /api/auth/claim-profile` to return `has_pin: Boolean(passcode_hash)` without leaking sensitive hashes or auth tokens.
  * In `POST /api/auth/claim-profile` (Option A), derived moderator status strictly from the caller's authenticated Discord identity (`callerIsMod`), requiring moderator authorization to claim a moderator profile.
  * Enforced PIN verification (`verifyMemberPasscode` + persistent rate limiter `checkPinRateLimitPersistent`) or moderator approval for claiming profiles marked `has_pin`.
* **Onboarding & Join Flow Enhancements (`src/app/join/page.tsx`, `src/app/api/members/route.ts`):**
  * Removed redundant `decodeURIComponent` in `src/app/join/page.tsx` on `useState(urlError || null)`.
  * Added `claimPin` state and secure PIN entry prompt in `/join` when claiming a profile marked `has_pin`.
  * Fully deprecated legacy registration `POST /api/members` with HTTP 410 Gone, directing client requests to Discord onboarding (`/api/auth/discord` or `/join`).
* **Session Owner Exemption for Schedule Updates & Cancellation (`src/app/api/members/update-schedule/route.ts`, `src/app/api/members/cancel-pending/route.ts`, `src/components/MyScheduleModal.tsx`):**
  * Updated `/api/members/update-schedule` to accept an authenticated session owner (`isSessionOwner`) without requiring a PIN, while strictly preserving the 48-hour cooldown for regular edits and PIN verification for non-owners.
  * Enforced that Discord-linked profiles cannot be claimed or modified by non-owners without moderator override.
  * Fixed moderator passcode failure rate limiting so invalid passcode attempts always record failures and count toward the moderator rate limit, even when attempted by the session owner.
  * Updated `/api/members/cancel-pending` to recognize the authenticated shift owner (`sessionMemberId === member.id`) to cancel pending cooldown shifts without requiring a PIN.
  * In `MyScheduleModal.tsx`, recomputed owner unlock state on `isOpen`, allowed session owners to submit profile/schedule updates and cancel pending shifts without entering a PIN, rendered a "Verified Owner Session" badge, and replaced legacy registration with a Discord onboarding card.
    * Refined the effect calling `setIsUnlocked` (lines 94–125) to watch `[isOpen, activeMember, members, selectedMemberId, tab, currentUser]` with early return on `!isOpen`. This guarantees owner/unclaimed unlock state is recomputed every time the modal opens even when active member and roster remain unchanged, preserving the `isOwner || !isClaimed` condition and eliminating redundant unlock logic in the reset effect.
* **Moderator Role Synchronization & Shared Webhook Authorization (`src/app/api/mod/route.ts`, `src/app/api/mod/webhook/route.ts`, `src/components/ModDrawer.tsx`):**
  * In `edit_member` (`/api/mod`), updated role change logic so demoting a profile to member clears its `is_moderator` database flag (`is_moderator: isTargetMod`), keeping role and flag synchronized.
  * Evaluated and verified review finding at `src/app/api/mod/route.ts` line 345: confirmed role-change logic already clears `is_moderator` flag on member demotion (`is_moderator: isTargetMod`) and preserves the flag when the role remains moderator in both `/api/mod` and `/api/auth/claim-profile`, ensuring full consistency with `verifyModeratorAuthorization`. Skipped further modifications as the issue is already resolved and verified.
  * Evaluated and skipped comment regarding enforcing `MOD_SECRET_PASSCODE` alone on GET handler: verified Discord moderator sessions are intentionally supported alongside master passcode per project spec and architecture.
  * Replaced custom auth helper in `/api/mod/webhook` with shared `verifyModeratorAuthorization`, aligning webhook authorization with drawer and mod endpoints.
  * In `ModDrawer.tsx`, recomputed `isUnlocked: true` when opening for session moderators and added "Unlock with Moderator Session" button on locked view. Verified review comment at `src/components/ModDrawer.tsx` lines 130–134: confirmed session moderators can regain access after locking via both drawer reopening (`useEffect` watching `[isOpen, isModUser]`) and session-based unlock button (`onClick={() => setIsUnlocked(true)}`), while passcode requirements remain strictly enforced for non-session moderators. Skipped changes as issue is already fully resolved and verified.
* **Warm Dark Design System & Accessibility Remediations (`src/components/LoginModal.tsx`, `src/components/Header.tsx`, `src/app/join/page.tsx`):**
  * In `LoginModal.tsx`, added accessible dialog semantics (`role="dialog"`, `aria-modal="true"`, `aria-labelledby="login-modal-title"`), focus trap, Escape key listener, and focus restoration to trigger element on close.
  * Updated close button in `LoginModal.tsx` to provide `aria-label="Close modal"` and $\ge 44\text{px}$ touch target (`min-w-[44px] min-h-[44px]`).
  * Styled OAuth button in `LoginModal.tsx` with Warm Dark amber (`bg-status-amber text-night-bg hover:brightness-110`), removing cold-blue `#5865F2`.
  * Updated Discord icon accents to `text-status-amber` across `Header.tsx`, `LoginModal.tsx`, and `join/page.tsx`.
* **Discord Webhook Dispatch for Confirmed Community Strikes (`src/app/api/members/strikes/route.ts`):**
  * Dispatched `sendStrikeDiscordWebhook` inside try/catch when a strike is confirmed by community votes, ensuring webhook delivery failure does not prevent vote recording.
  * Verified review comment at `src/lib/discordWebhook.ts` lines 301–305: confirmed `sendStrikeDiscordWebhook` is called once in `src/app/api/members/strikes/route.ts` (lines 172–182) when `result.strikeIssued` is true, safely enclosed within a try/catch block that logs delivery failures without preventing or undoing vote recording. Skipped modifications as the issue is already fully resolved in the active branch.
* **Shared OAuth Base URL & Migration Syntax Corrections (`src/app/api/auth/discord/route.ts`, `supabase/schema.sql`, `scripts/test-login-and-auth.mjs`):**
  * Moved `getAppBaseUrl` into `@/lib/auth` and reused across `/api/auth/discord` and `/api/auth/discord/callback`.
  * Corrected dollar-quote delimiters in `supabase/schema.sql` and `HANDOFF.md` from `DO $` to `DO $$` and `END $;` to `END $$;`.
  * In `scripts/test-login-and-auth.mjs`, moved Supabase cleanup into a `finally` block with guarded deletion.


### Phase 38: PR #16 Code Review Remediations, Batched Strike Queries & Docstring Coverage
* **Isolated Voter Rate Limiting (`src/app/api/members/strikes/route.ts`, `src/lib/rateLimit.ts`):**
  * Replaced the shared IP and target PIN-failure rate-limit check in the strike-voting flow with persistent voter counter `checkVoteRateLimitPersistent` and `recordVoteAttemptPersistent` keyed directly to the authenticated voter (`vote:voter:${voterId}`).
  * Removed `getClientIp` from `/api/members/strikes/route.ts` as it is no longer used, ensuring strike vote tracking neither reads nor modifies shared IP or PIN failure counters.
* **Push Subscription Endpoint Rotation Preference Fallback (`src/app/api/push/subscribe/route.ts`):**
  * Updated endpoint-rotation flow (`old_endpoint && old_endpoint !== subscription.endpoint`) to query and store the old subscription row's `notify_personal` and `notify_community` preferences before deleting it.
  * When no existing preferences are found for the new rotated endpoint, falls back to the saved old preferences so omitted flags during background health sync or device token refresh strictly preserve the member's customized notification settings.
* **Database Consistency & Concurrency Failure Guard (`src/lib/strikes.ts`):**
  * In `recordStrikeVote`, returned failure when Supabase retry loop exhausts or encounters database errors, preventing unpersisted votes from being incorrectly reported as successful.
  * Preserved in-memory fallback exclusively for unconfigured environments (unit tests) and unmigrated table schemas (Postgres error code `42P01`).
* **Row Count Precedence in `resolveMemberStrikeCounts` (`src/lib/strikes.ts`):**
  * Updated `resolveMemberStrikeCounts` so fetched database member rows take precedence over stale serverless in-memory caches (`memoryStore.memberCounts`) when Supabase is configured and the row contains count columns (`strikes_count` / `strikes_used`).
  * Preserved memoryStore fallback for unconfigured environments and offline testing suites.
* **Batched Roster Recent Strikes & Query Date Filtering (`src/lib/strikes.ts`, `src/app/api/members/route.ts`):**
  * Updated `getNightlyStrikeLogsBatch` to collect distinct requested `sleepCycleDate` values and filter Supabase queries by both `target_member_id` and `sleep_cycle_date`, preserving `requestedKeySet` filtering.
  * Implemented `getRecentEligibleStrikeLogsBatch` to query recent strikes within 24 hours in a single batched query across all roster members, grouping in memory per member with zero N+1 database roundtrips and zero monthly-reset write side-effects.
* **100% Docstring Coverage Across Codebase (`src/app/api/...`, `src/components/...`, `src/lib/...`):**
  * Authored comprehensive JSDoc docstrings for all exported and helper functions missing documentation (`/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/cron/dispatch-notifications`, `/api/members/cancel-pending`, `/api/members/in-bed`, `/api/members/nag-assist`, `/api/mod/webhook`, `/api/push/test`, `BottomNav`, `FoxMascot`, `Header`, `LoginModal`, `ModDrawer`, `MyScheduleModal`, `PushModal`, `PwaBanner`, `StatusBucket`, `auth.ts`, `db.ts`, `discordWebhook.ts`, `rateLimit.ts`), completely satisfying the pre-merge check threshold.
* **Test Verification & Regression Suites (`scripts/test-strikes-system.mjs`, `scripts/test-phase1-pwa-push.mjs`):**
  * Added Section 7 tests in `test-strikes-system.mjs` verifying `getNightlyStrikeLogsBatch` cycle date filtering, `getRecentEligibleStrikeLogsBatch` 24h window filtering, and voter rate limiting isolation from PIN rate limits.
  * Added assertion in `test-phase1-pwa-push.mjs` verifying preference preservation across endpoint rotation. All test suites passed cleanly.

### Phase 38: Code Review Remediations: Scoped Preferences, Authoritative Strike Readers & Member Safe Insert
* **Member-Scoped Notification Preferences & Health Sync Isolation (`src/lib/pushClient.ts`, `scripts/test-phase1-pwa-push.mjs`):**
  * Replaced un-scoped global preference storage (`zcatchers_notify_personal`, `zcatchers_notify_community`) with member-scoped keys generated via `getMemberNotificationStorageKey(baseKey, memberId)`.
  * Added `getStoredNotificationPreferences(memberId)` and `setStoredNotificationPreferences(memberId, prefs)` helper functions.
  * In `syncPushSubscriptionHealth`, health sync now reads preferences strictly for the current signed-in member (`memberIdToUse`). If no member is signed in or no member-scoped choice exists, fields remain undefined so `/api/push/subscribe` preserves existing subscription preferences and never leaks or applies another member's stored choices across sessions.
  * Added test assertions to `scripts/test-phase1-pwa-push.mjs` verifying scoped keys and health-sync isolation.
* **Authoritative Database Strike Log Readers & Fallback Hardening (`src/lib/strikes.ts`):**
  * Updated `getNightlyStrikeLog`, `getNightlyStrikeLogsBatch`, `getRecentEligibleStrikeLog`, and `getRecentEligibleStrikeLogsBatch` so that after a successful database query, missing rows are treated as authoritative and are never filled from `memoryStore`.
  * In-memory fallbacks now execute strictly when Supabase is unconfigured or a query fails/throws.
* **Resilient Member Safe Insert Integration (`src/app/api/members/route.ts`):**
  * Replaced raw Supabase `members` insert and inline column-stripping retry block with `insertMemberSafe(insertPayload)`.
  * Preserves PostgREST schema cache adaptation (stripping only unmigrated columns) and retains automatic in-memory weekend-hours caching (`setInMemoryWeekendHours` and `hydrateMemberWeekendHours`).
* **Database-Backed Strike Batch Integration Test & Environment Auto-Loading (`scripts/test-strikes-system.mjs`, `scripts/test-signup-and-profiles.mjs`, `scripts/test-login-and-auth.mjs`):**
  * In `scripts/test-strikes-system.mjs`, added section 7D providing a separate database-backed integration test that seeds valid members with UUIDs directly into the `members` table and strike logs into `nightly_strike_logs`, verifies batched recent strike queries, and cleans up all seeded records in a `finally` block, leaving the existing test fixture intact.
  * Added `.env.local` auto-loading across `test-strikes-system.mjs`, `test-signup-and-profiles.mjs`, and `test-login-and-auth.mjs`.
* **Verification: Retroactive Metastrike Cycle Date Resolution & 24h Window (`src/app/api/members/strikes/metastrike/route.ts`, `src/lib/strikes.ts`, `src/components/MemberCard.tsx`):**
  * Verified review finding regarding retroactive strike conversion targeting the strike's cycle date rather than current `getSleepCycleDate`.
  * Confirmed that `convert_retroactive` in `src/app/api/members/strikes/metastrike/route.ts` and `src/lib/strikes.ts` already accepts client `sleep_cycle_date` and resolves via `getRecentEligibleStrikeLog`, while `MemberCard.tsx` and `GET /api/members` keep the 24-hour conversion option active across sleep cycle changes via `convertible_strike_log`. Verified passing under Test 3C in `scripts/test-strikes-system.mjs`.

### Phase 37: Automated Code Review Remediations, Security Hardening & Concurrency Protection
* **Batched Roster Database Lookups & Required Timezone (`src/app/api/members/route.ts`):**
  * Refactored `GET /api/members` to avoid sequential per-member queries: batched monthly strike count resolutions with `Promise.all` and replaced N per-member strike log queries with a single batched `getNightlyStrikeLogsBatch` query matching each member's canonical sleep cycle date.
  * In `POST /api/members`, removed server-side `detectUserTimezone()` fallback; requires non-empty IANA timezone string and returns 400 when missing. Preserves trimmed client-supplied timezone.
* **Voter Authentication Enforcement & Identity Verification (`src/app/api/members/strikes/route.ts`):**
  * Removed unauthenticated `voterId`/`voter_id` destructuring from request body. Strictly requires authenticated session member ID from `getRequestSessionMemberId(request)`.
  * Verifies session member ID belongs to an active existing member in the database, rejecting inactive or nonexistent voters with 403 Forbidden.
  * Preserved self-voting guardrail rejecting attempts to vote on oneself.
* **Moderator Passcode Failure Tracking & Flexible 24h Retroactive Window (`src/app/api/members/strikes/metastrike/route.ts`, `src/components/MemberCard.tsx`, `src/components/MetastrikeModal.tsx`):**
  * In `/api/members/strikes/metastrike`, records failed `candidatePasscode` attempts via `recordPinFailurePersistent(clientIp, member.id)` and enforces persistent sliding-window rate limiting on moderator passcode attempts.
  * In `convert_retroactive`, accepts explicit `sleep_cycle_date` payload from client or resolves most recent eligible strike within 24 hours via `getRecentEligibleStrikeLog`.
  * Updated `MemberCard.tsx` and `MetastrikeModal.tsx` so retroactive Metastrike conversion remains available within the 24-hour window even after the member's current sleep cycle rolls over to the next day.
* **Per-IP & Per-Member Scoped Moderator Rate Limiting (`src/app/api/mod/route.ts`, `src/app/api/members/update-schedule/route.ts`, `src/lib/rateLimit.ts`):**
  * Replaced shared global `'mod_admin'` and `'mod_passcode_gate'` rate limit target buckets with isolated keys scoped per client IP (`mod_ip:${ip}`) and session member (`mod_member:${sessionMemberId}`), mitigating cross-tenant DoS attacks.
  * Updated `resetPinFailurePersistent` to clear corresponding IP-scoped keys for moderator operations while preserving client IP attempt counters during regular member PIN resets to prevent brute-forcing.
  * In `/api/mod` `clear_strike_log` action, added explicit 404 response when target member is not found and validated `cycleDate` before invoking `modClearStrikeLog`.
* **Complete Low-Blue-Light Warm Dark UI Tokenization & Viewport Zoom Accessibility (`src/app/layout.tsx`, `src/components/MemberCard.tsx`, `src/components/BottomNav.tsx`, `src/components/StatusBucket.tsx`, `src/app/page.tsx`):**
  * In `src/app/layout.tsx`, updated `viewport` `maximumScale: 5` to allow low-vision users to zoom up to 500% while preserving `initialScale: 1` and preventing iOS auto-zoom on 16px inputs.
  * In `src/components/MemberCard.tsx`, `BottomNav.tsx`, `StatusBucket.tsx`, and `src/app/page.tsx`, eliminated all remaining hardcoded hex colors (`#F4A261`, `#E07A5F`, `#A89F91`, `#C8B6A6`, `#120F0D`, `#1A1412`, `#261E1A`, `#2C221E`, `#6B9E78`) across all cards, navigation bars, section headers, counters, and status badges.
  * Standardized strictly on Tailwind design system tokens: `status-amber`, `status-coral`, `status-sage`, `cream-primary`, `cream-secondary`, `cream-muted`, `night-bg`, `night-surface`, `night-elevated`, and `night-border`.
  * In `src/app/page.tsx`, updated background `/api/auth/me` session check: when server responds with `authenticated === false`, executes `clearAuthSession()`, clears `currentUser` and `claimedMemberId`, and redirects to `/join`.
* **Client & Server Push Notification Preference Persistence (`src/lib/pushClient.ts`, `src/app/api/push/subscribe/route.ts`, `scripts/test-phase1-pwa-push.mjs`):**
  * Added `STORAGE_KEY_NOTIFY_PERSONAL` and `STORAGE_KEY_NOTIFY_COMMUNITY` in `pushClient.ts` to mirror user preferences in `localStorage`.
  * In `syncPushSubscriptionHealth`, reads stored client preferences and transmits them to `/api/push/subscribe` so background/foreground health syncs preserve explicit member preferences alongside backend fallback preservation.
  * Verified review comment regarding health-sync requests omitting notification preferences: confirmed `/api/push/subscribe` queries existing preferences for the endpoint and preserves `notify_personal` and `notify_community` whenever fields are omitted or nullish, while retaining default `true` for new subscriptions.
  * Hardened null-safety defense in `/api/push/subscribe` (`undefined || null` checks for both preferences).
  * Added regression test assertion to `scripts/test-phase1-pwa-push.mjs` verifying preference preservation logic. All Phase 1 PWA tests passing.
* **Cross-Instance Concurrency, Notification Guard & Monthly Reset Sync (`src/lib/strikes.ts`):**
  * In monthly reset, replaced direct Supabase update with `updateMemberStrikeCounts(member.id, 0, 0, strike_cycle_month)` to keep in-memory store and database synchronized across both `strikes_used`/`strikes_count` and `metastrikes_used`/`metastrikes_count` alias pairs.
  * In `recordStrikeVote`, verified in-bed status against `notification_logs` for `IN_BED_EARLY` on the current `cycleDate`, ensuring subsequent `last_notified_stage` transitions cannot revoke check-in protection.
  * Implemented atomic cross-instance concurrency protection: optimistic locking and conflict retry (`23505`) on nightly strike logs, and conditional atomic update (`.lt('metastrikes_used', 3)`) on metastrike consumption.
  * Added `isSupabaseConfigured` check in `src/lib/db.ts` to cleanly fall back to in-memory store during offline test execution.
* **In-Memory Rate Limit Mirroring in `recordPinFailurePersistent` (`src/lib/rateLimit.ts`):**
  * Verified review comment regarding `recordPinFailurePersistent`: confirmed that in-memory rate-limit keys in `pinRateLimits` map are updated immediately prior to attempting best-effort Supabase writes (lines 208–215). Preserves synchronous fallback behavior for `checkPinRateLimitSync` when Supabase is unreachable or in offline mode. Verified via `node scripts/test-pin-rate-limiting.mjs` (all tests passing).
* **Production Function Test Suite & JSDoc Docstring Coverage (`scripts/test-strikes-system.mjs`):**
  * Replaced duplicated `StrikeTestEngine` class with direct imports and tests against real production functions in `src/lib/strikes.ts`. All 26 test sections passing.
  * Added comprehensive JSDoc docstrings across all modified routes, helper functions, and components to satisfy CodeRabbit pre-merge review threshold.

### Phase 36: Ubiquitous Member Log Out & Auth Session De-identification
* **Ubiquitous Log Out Access in Header Navigation (`src/components/Header.tsx`):**
  * Added `LogOut` icon button right alongside the `@username` member profile badge.
  * Formatted with Warm Dark styling (`hover:border-status-coral/40 hover:bg-status-coral/10 hover:text-status-coral`) and standard 44px min touch target.
  * Responsive layout: displays `[icon] Log Out` on desktop/tablet (`sm:`) and compact touch-friendly icon on mobile viewports.
  * Unauthenticated state polish: made "Log In" accessible across all screen sizes.
* **Dual Log Out Touchpoints in My Schedule Modal (`src/components/MyScheduleModal.tsx`):**
  * Header Log Out button: positioned directly beside the modal close (`X`) button for fast 1-tap exit.
  * Dedicated "Account & Session Management" card inside the "My Profile" tab: displays authenticated fox avatar, username, and a full-width `"Log Out of Fox Den"` button, accessible regardless of whether the profile edit form is locked or unlocked with PIN.
* **Profile Badge Quick Log Out in Alerts Modal (`src/components/PushModal.tsx`):**
  * Added a secondary Log Out action within the active user badge in `PushModal.tsx`, allowing members managing notifications to log out directly.
* **Session Cleanup Orchestration & Redirect (`src/app/page.tsx`):**
  * Implemented `handleLogout` orchestrator:
    1. Invokes `/api/auth/logout` endpoint to expire the HttpOnly `zcatchers_session` cookie.
    2. Calls `clearAuthSession()` in `src/lib/pushClient.ts` to purge `zcatchers_auth_token`, `zcatchers_auth_member`, and `zcatchers_member_id` from `localStorage`.
    3. Resets component session states (`currentUser`, `claimedMemberId`, `activeModal`).
    4. Triggers user-facing toast feedback and routes directly to `/join` onboarding.
* **Hardened Logout API Endpoint (`src/app/api/auth/logout/route.ts`):**
  * Added dual method handling (`POST` and `GET`) to eliminate 405 Method Not Allowed exceptions.
  * Hardened cookie deletion with both `maxAge: 0` and `expires: new Date(0)`.
* **Verification & Automated Test Suite (`scripts/test-logout-flow.mjs`):**
  * Created `scripts/test-logout-flow.mjs` verifying 18 automated checks across Header, Schedule modal, Push modal, page controller, API route, and cookie deletion. 18/18 checks passing.
  * `npx tsc --noEmit`: clean (0 errors).
  * `npm run build`: 26/26 routes compiled cleanly.

### Phase 35: PWA Phone Robustness, Safe Areas, Keyboard dvh & Mobile Offline Resilience
* **iOS Notch & Dynamic Island Safe-Area Clipping Fix (`src/components/Header.tsx`, `src/app/join/page.tsx`):**
  * Added `pt-[env(safe-area-inset-top,0px)]` to the sticky `<header>` container in `Header.tsx`, preventing iPhone status bar clocks, battery badges, and Dynamic Islands from overlapping the Sleepy Fox icon and "Z Catchers" brand wordmark.
  * Added top safe area spacing to `/join/page.tsx` (`pt-[calc(2rem+env(safe-area-inset-top,0px))]`).
* **Virtual Keyboard Avoidance via Dynamic Viewport Height (`dvh`):**
  * Upgraded slide-up bottom sheet containers across `PushModal.tsx`, `MyScheduleModal.tsx`, `ModDrawer.tsx`, and `MetastrikeModal.tsx` from static `vh` to `max-h-[90dvh]` / `max-h-[92dvh]`.
  * Allows bottom sheets to dynamically contract when mobile software keyboards open, ensuring input fields and submission buttons stay accessible without being pushed off-screen.
* **Warm Dark Palette Compliance in Bottom Navigation (`src/components/BottomNav.tsx`):**
  * Eliminated cool slate-blue hex tokens (`#12141c` and `#262936`).
  * Re-anchored bottom navigation to official Warm Dark tokens: `bg-[#1C1714]/95`, `border-t border-[#332B24]`, and `ring-[#1C1714]`.
* **Touch Ergonomics & Double-Tap Latency Elimination (`src/app/globals.css`):**
  * Applied `touch-action: manipulation;` across `html, body, button, a, input, select, textarea`, eliminating the standard 300ms mobile browser double-tap zoom delay for immediate button responsiveness.
  * Added `-webkit-tap-highlight-color: transparent;` to eliminate default gray/blue tap flashes.
  * Added `overscroll-behavior-y: contain;` to prevent elastic scroll bounces from flashing white browser backgrounds.
  * Added `user-select: none;` on buttons and bottom navigation to prevent accidental text selections during fast taps.
* **Interactive Push Notification Actions in Service Worker (`public/sw.js`):**
  * Added interactive lockscreen notification action buttons to `showNotification`: `"🛌 I'm in Bed"` (`in_bed`) and `"💬 Nag in Discord"` (`open_journal`).
  * Enhanced `notificationclick` to parse `event.action`, route `in_bed` directly to `/?action=in-bed`, and route `open_journal` straight to the member's Discord journal thread.
* **Expanded Web App Manifest Shortcuts (`public/manifest.json`, `src/app/page.tsx`):**
  * Added 1-tap **"My Schedule"** home screen long-press shortcut pointing to `/?action=schedule`.
  * Wired up `processDeepLinkAction` in `page.tsx` to automatically trigger `setActiveModal('schedule')`.
* **Offline Roster Caching, Connectivity Banner & App Badging API (`src/app/page.tsx`):**
  * Implemented localStorage snapshot caching (`STORAGE_KEY_CACHED_ROSTER = 'zcatchers_cached_roster'`) in `fetchRoster` to immediately hydrate the den roster during cold boots or when offline.
  * Added real-time network connectivity listeners (`online`/`offline`) with a gentle Warm Dark offline notification banner: *"You are offline • Showing cached Fox Den times"*.
  * Automated silent background roster and push health re-sync when network reconnects.
  * Integrated mobile Home Screen **App Badging API** (`navigator.setAppBadge` / `clearAppBadge`) syncing the active overdue nag count (`categorized.nagNow.length`) directly to the PWA icon.
* **Verification:**
  * Created `scripts/test-phase35-pwa-phone-robustness.mjs`: 15/15 checks passed cleanly.
  * Verified all existing test suites: `test-phase1-pwa-push.mjs` (25/25), `test-phase2-mobile-touch-ux.mjs` (28/28), `test-weekend-hours.mjs` (32/32), `test-strikes-system.mjs` (24/24).
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: 26/26 static & dynamic pages successfully compiled.

### Phase 29: Mobile Layout Bugfixes & Standalone Onboarding Flow (`/join`)
* **Standalone Onboarding & Join Page (`src/app/join/page.tsx`):**
  * Created dedicated onboarding route `/join` with centered Sleepy Fox mascot logo (`FoxMascot state="logo" size={56}`), "Z Catchers" title, and warm subtitle: `"Cross-timezone bedtime accountability for the Fox Den"`.
  * Built two-tab switcher card (`max-w-md mx-auto`):
    1. **"New Fox (Join Den)":** Display Name, Discord Journal Thread URL (with regex verification and sample URL helper), Target Bedtime (24h), Auto-detected IANA Timezone (with GMT offset selector), and 4-digit PIN.
    2. **"Returning Fox (Enter PIN)":** Allows selecting an existing profile from the active den roster or entering username directly, plus 4-digit PIN authentication.
  * On submission, automatically saves authentication session (`setStoredAuthToken`, `setStoredAuthMember`, HttpOnly cookie) and redirects to `/`.
  * Included reverse route guard: if user already has an active session, redirects to `/` immediately.
* **Dashboard Route Guard & Join Button Cleanup (`src/app/page.tsx`):**
  * Added client-side Route Guard: checks localStorage (`getStoredAuthMember`, `getStoredAuthToken`, `getStoredMemberId`) and cookies (`/api/auth/me`). If no member profile is claimed or logged in, automatically redirects to `/join`.
  * Deleted the orange `"Join Den"` button from the top header.
  * Deleted the mid-page `"✨ Join Den: Create profile & PIN ->"` pill button.
  * Updated empty roster state CTA to redirect cleanly to `/join`.
  * Updated logout flow in `LoginModal` to redirect cleanly to `/join`.
* **Mobile Top Header Layout Crowding Fix (`src/components/Header.tsx`):**
  * Replaced rigid height with `flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8 max-w-7xl`.
  * Left side: Sleepy Fox icon (`shrink-0`) + `"Z Catchers"` (`whitespace-nowrap font-bold text-lg`) with detected timezone rendered as a tiny muted subtitle directly underneath (`text-xs text-[#A89F91]`, e.g. `GMT+05:30`).
  * Removed the bulky separate mobile timezone pill.
  * Right side: Shows logged-in user's compact profile pill/avatar (`@{currentUser.discord_username}`).
  * Hidden redundant push notification bell button and key/login buttons on mobile screens (`hidden md:flex`), relying on the mobile bottom navigation bar.
* **iOS Safari Install Banner Text Formatting Fix (`src/components/PwaBanner.tsx`):**
  * Fixed broken 4-column layout caused by `flex` on the text container.
  * Converted text wrapper to standard block paragraph `<p className="text-sm leading-relaxed text-[#A89F91] mt-1">` so sentences flow naturally from left to right.
  * Formatted Share icon inline using `<span className="inline-flex items-center align-middle mx-1">` and bolded `'Add to Home Screen'` with `<strong className="text-[#F4F1EA] font-semibold">`.
* **Mobile Bottom Navigation Bar Cleanup (`src/app/page.tsx`):**
  * Configured exactly 4 evenly spaced columns using `grid grid-cols-4`: `Roster`, `My Time`, `Alerts`, and `Mod`.
  * Removed redundant 5th Join/Profile tab.
  * Maintained `md:hidden` so navigation is strictly mobile-only and hidden on desktop and `/join`.
* **Next.js Dev Indicator Overlay Disabled (`next.config.mjs`):**
  * Added `devIndicators: false` to eliminate the floating "N" badge from overlapping the bottom-left "Roster" navigation icon.
* **Type & Build Verification:**
  * Fixed typing issue in `src/lib/db.ts` (`insertMemberSafe` conversion to `(data as unknown as Member)`).
  * Created `src/app/not-found.tsx` to satisfy Next.js 15 App Router prerendering invariants.
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: Compiled 25/25 static and dynamic pages with 0 errors.

### Phase 30: MemberCard & Status Bucket Headers Warm Dark Refactor
* **Identical Card Dimensions & Unified Skeleton (`src/components/MemberCard.tsx`):**
  * Refactored `MemberCard` to use a single unified layout with standard container `w-full p-5 rounded-2xl bg-[#1A1412] border transition-colors flex flex-col justify-between gap-4`.
  * Added fixed avatar dimensions: `w-11 h-11 rounded-full shrink-0 flex items-center justify-center` preventing flexbox squeezing into vertical ovals.
  * Unified header metadata placement: Member Name, `YOU` badge, `MOD` badge, Star button, and Streak badge are now positioned identically across all states.
  * Prevented status pill text wrapping with `whitespace-nowrap px-2.5 py-1 text-xs rounded-full inline-flex items-center gap-1.5` and shortened verbose copy to clean single-line labels (`58m overdue` / `4m grace`, `in 28m`, `in 6h 15m`, `In Bed` / `Sleeping`).
* **Unified Warm Dark Color Palette (No Cool Blue or Green):**
  * Anchored all card surfaces to `#1A1412` espresso surface.
  * **NAG NOW (Overdue / Grace):** Border `border-[#E07A5F]/40`, status pill `bg-[#E07A5F]/15 text-[#E07A5F]`.
  * **WINDING DOWN:** Border `border-[#F4A261]/30`, status pill `bg-[#F4A261]/15 text-[#F4A261]`.
  * **AWAKE:** Border `border-[#2C221E]`, status pill `bg-[#261E1A] text-[#A89F91]`.
  * **SLEEPING (Shield Active):** Border `border-[#2C221E]`, status pill `bg-[#261E1A] text-[#C8B6A6]`, rested opacity `opacity-85 hover:opacity-100`. Removed cool slate blue (`#5B6B94`) and bright green.
* **Native 3D Emoji Removal (Strict Lucide Icons):**
  * Removed all native OS emojis (`🛌`, `🛡️`, `🌙`, `🔥`, `⏳`, `🔄`, `🦊`) from buttons, badges, and status pills.
  * Replaced with dedicated `lucide-react` icons: `Flame` for streak badges, `BedDouble` for in-bed actions, `Clock` for grace and pending notices, `Shield` for metastrikes, `RefreshCw` for retroactive conversions, and `Moon` for weekend and slumber states.
* **Status Bucket Headers Unification (`src/components/StatusBucket.tsx` & `src/app/page.tsx`):**
  * Streamlined bucket titles to `"Nag Now"`, `"Winding Down"`, `"Awake"`, and `"Sleeping"`.
  * Styled collapsible bucket header with `rounded-xl border border-[#2C221E] bg-[#1A1412] px-4 py-3 hover:border-[#382C27] hover:bg-[#201917]`.
  * Updated bucket accent colors and icons to match the warm dark palette: Nag Now (`#E07A5F`), Winding Down (`#F4A261`), Awake (`#A89F91`), Sleeping (`#C8B6A6`).
  * Updated top hero banner quick counters to `#E07A5F` (Nag), `#F4A261` (Wind), and `#C8B6A6` (Asleep).
* **Verification:**
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: 25/25 static & dynamic pages successfully generated.

### Phase 31: Mobile PWA Lifecycle, Service Worker & Multi-Device Push Reliability (Phase 1 Execution)
* **Service Worker Lifecycle & Offline Fallback Shell (`public/sw.js`):**
  * Implemented `install` and `activate` listeners calling `self.skipWaiting()` and `self.clients.claim()` for immediate client control without waiting for stale tabs to close.
  * Defined versioned static cache `z-catchers-shell-v1` pre-caching `/manifest.json`, `/icons/icon-192x192.png`, `/icons/icon-512x512.png`, `/icons/badge-72x72.png`, and `/icons/icon.svg`, and pruning legacy cache names on activate.
  * Configured network-first navigation strategy with Warm Dark Sleepy Fox offline fallback HTML response (`#120F0D` background, `#1C1714` card, embedded vector mascot, and "Reconnect" retry button) while strictly bypassing `/api/*` routes.
  * Enhanced `notificationclick` handler: matches window clients on origin, focuses existing window client, navigates or postMessages target action, or opens new window via `clients.openWindow(targetUrl)`.
  * Added `pushsubscriptionchange` listener that re-subscribes via `self.registration.pushManager.subscribe()` and POSTs the refreshed token to `/api/push/subscribe` for background token rotation recovery.
* **Web App Manifest Hardening (`public/manifest.json`):**
  * Explicitly configured `"id": "/"`, `"scope": "/"`, `"start_url": "/"`, `"display": "standalone"`, and `"orientation": "portrait"`.
  * Split icon declarations into distinct objects for `"purpose": "any"` and `"purpose": "maskable"` across 192x192 and 512x512 png assets to avoid Android launcher clipping.
  * Added 1-tap **"I'm In Bed"** shortcut pointing to `"url": "/?action=in-bed"` with `/icons/icon-192x192.png`.
* **Foreground State Sync & Deep-Link Action Handling (`src/app/page.tsx` & `src/lib/pushClient.ts`):**
  * Added `syncPushSubscriptionHealth()` in `src/lib/pushClient.ts` to silently verify and re-sync active push subscriptions with Supabase on boot and foreground resume.
  * Implemented throttled foreground sync in `src/app/page.tsx`: triggers on `visibilitychange` (when `visible`) and `window.focus`, throttled to at most once every 5 seconds. Recalculates countdown timers (`setTick`), parallel fetches `/api/members` and `/api/auth/me`, and runs silent push health checks.
  * Handled deep-link query parameter `/?action=in-bed`: if authenticated, automatically triggers check-in flow (`/api/members/in-bed`) and sanitizes URL query parameters using `window.history.replaceState`.
  * Added `message` event listener on `navigator.serviceWorker` to handle in-bed actions posted from notification clicks.
* **Cross-Platform Install Banner (`src/components/PwaBanner.tsx`):**
  * Detected standalone mode via `matchMedia('(display-mode: standalone)')` and `navigator.standalone`, immediately suppressing the banner if installed.
  * Preserved `beforeinstallprompt` event capture and install button for Chromium/Android.
  * Added Apple mobile Safari detection (iOS/iPadOS touch devices) with Warm Dark banner instructing: **Tap Share → Add to Home Screen**.
  * Persisted banner dismissals in `localStorage` (`zcatchers_pwa_banner_dismissed_at`) with a 7-day cooldown timestamp (`7 * 24 * 60 * 60 * 1000`).
* **Multi-Device Push Subscriptions & Stale Pruning (`supabase/schema.sql`, `src/app/api/push/subscribe/route.ts`, `src/app/api/push/unsubscribe/route.ts`, `src/lib/pushServer.ts`):**
  * Verified and updated `supabase/schema.sql` so push subscriptions are uniquely constrained on `endpoint`, allowing a single member to maintain concurrent subscriptions on both mobile PWA and desktop without overwriting.
  * Updated `/api/push/subscribe/route.ts` to support background token rotation recovery (`old_endpoint`) and upserting on `endpoint`.
  * Updated `/api/push/unsubscribe/route.ts` to delete only the specific `endpoint` passed in the body, falling back to all member subscriptions only if no specific endpoint is provided.
  * In `src/lib/pushServer.ts`, wrapped `webpush.sendNotification` to inspect `statusCode === 404 || statusCode === 410`, automatically pruning dead endpoints from Supabase while allowing delivery to continue to the member's remaining active devices. Added `sendPushToMemberSubscriptions` helper.
* **Verification:**
  * Created `scripts/test-phase1-pwa-push.mjs` test suite verifying all 6 phases: 25/25 checks passed.
  * `node scripts/test-push-and-cron.mjs`: all tests passed.
  * `node scripts/test-e2e-api-endpoints.mjs`: all tests passed.
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: 25/25 static & dynamic routes compiled cleanly.

### Phase 32: Mobile Navigation, Standalone Onboarding & Touch UX (Phase 2 Execution)
* **Mobile Bottom Navigation Bar (`src/components/BottomNav.tsx`, `src/app/page.tsx`):**
  * Created dedicated `BottomNav.tsx` component fixed to the bottom of mobile viewports (`md:hidden`) with frosted Warm Dark glassmorphism styling (`bg-[#12141c]/90 backdrop-blur-md border-t border-[#262936]`).
  * Four active tabs: **Roster** (`Home`), **My Time** (`Clock`), **Alerts** (`Bell`, with indicator dot when push is enabled), and **Mod** (`Shield`, conditionally displayed only when `currentUser?.role === 'moderator'`).
  * Dynamic layout: renders 3 columns (`grid-cols-3`) for regular members and 4 columns (`grid-cols-4`) for moderators.
  * Enforced minimum $44\text{px} \times 44\text{px}$ touch targets (`min-h-[44px] min-w-[44px]`), safe area padding (`pb-[env(safe-area-inset-bottom)]`), and 10ms haptic feedback (`navigator.vibrate(10)`).
  * In `src/app/page.tsx`, integrated `BottomNav` with `mobileTab` state (`'roster' | 'schedule' | 'alerts' | 'mod'`), opening sheet modals or scrolling to top on Roster tap.
* **Mobile Slide-Up Bottom Sheet Conversions (`src/components/PushModal.tsx`, `src/components/MyScheduleModal.tsx`, `src/components/ModDrawer.tsx`):**
  * Transformed `PushModal`, `MyScheduleModal`, and `ModDrawer` into clean mobile slide-up bottom sheets (`flex items-end justify-center md:items-center rounded-t-3xl md:rounded-2xl`).
  * Added visible mobile drag handle indicator bar (`h-1.5 w-12 rounded-full bg-night-border md:hidden shrink-0`).
  * Added dynamic safe-area bottom padding (`pb-[calc(1.5rem+env(safe-area-inset-bottom))] md:pb-6`) and enforced $\ge 44\text{px}$ touch targets across all dismiss, close, tab, and action buttons.
* **Standalone Onboarding & Join Route (`src/app/join/page.tsx`, `src/components/LoginModal.tsx`):**
  * Created full standalone onboarding and login route at `/join` designed specifically for mobile screens without virtual keyboard overlap (`min-h-[100dvh]`, `p-4 sm:p-6 pb-20`).
  * Two-tab switcher: **"New Fox (Join Den)"** and **"Returning Fox (Enter PIN)"** with full timezone selection, 24h bedtime input, Discord journal validation, 4-digit PIN setup/login, and Sleepy Fox mascot branding.
  * Added light 15ms haptic pulses on submit and tab changes.
  * Updated root auth checks in `src/app/page.tsx` and 401 unauthenticated handlers across check-in and strike voting to cleanly navigate to `/join`.
  * Deprecated `src/components/LoginModal.tsx` into a lightweight redirect shim to preserve backward compatibility.
* **Viewport Safe Areas, Dynamic Height & iOS Input Zoom Fixes (`src/app/layout.tsx`, `src/app/globals.css`):**
  * Configured `viewport: { width: 'device-width', initialScale: 1, maximumScale: 1, viewportFit: 'cover' }` in `src/app/layout.tsx` to handle notched mobile displays.
  * Set root body `min-h-[100dvh]` for mobile browser viewports.
  * Enforced `--safe-area-bottom: env(safe-area-inset-bottom, 0px)` and `--safe-area-top: env(safe-area-inset-top, 0px)` in `src/app/globals.css`.
  * Enforced `font-size: 16px !important` on all `<input>`, `<select>`, and `<textarea>` elements across the project to eliminate iOS Safari and PWA viewports auto-zooming when focusing fields.
* **Optimistic UI, Touch Targets & Haptics (`src/components/MemberCard.tsx`):**
  * Added instant optimistic state transitions for **"I'm In Bed"** check-in (`optimisticInBed`) and **"Nag / Assist"** button (`localNagCount`, `hasNagged`) with light 15ms haptic feedback (`triggerHaptic(15)`).
  * Implemented automated rollback with user-facing error toast alerts if the background API mutation fails.
  * Enforced minimum $44\text{px} \times 44\text{px}$ touch target sizes (`min-h-[44px] min-w-[44px]`) across all card actions, links, and buttons.
* **Verification:**
  * Created `scripts/test-phase2-mobile-touch-ux.mjs` test suite verifying all 28 requirements: 28/28 checks passed.
  * `node scripts/test-phase1-pwa-push.mjs`: 25/25 checks passed.
  * `node scripts/test-push-and-cron.mjs`: all tests passed.
  * `node scripts/test-e2e-api-endpoints.mjs`: all tests passed.
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: 25/25 static & dynamic routes compiled cleanly.

### Phase 34: Community Accountability Mechanics & Serverless Security (Phase 4 Execution)
* **Supabase Schema & Table Hardening (`supabase/schema.sql` & `src/lib/db.ts`):**
  * Added `strikes_count` and `metastrikes_count` alias columns to `members` table in `supabase/schema.sql` with check constraints (`0 <= count <= 3`).
  * Created persistent serverless rate limiting table `rate_limit_entries` keyed by `key` (indexed on `key + reset_at` and `target_member_id + ip_address`) with service role RLS policies.
  * Added stored PostgreSQL function `reset_monthly_strikes()` for database-level calendar month rollovers.
  * Updated TypeScript interfaces in `src/lib/db.ts` (`RateLimitRecord`, `Member.strikes_count`, `Member.metastrikes_count`) and automated alias synchronization in `updateMemberSafe`.
* **Persistent Serverless Rate Limiter (`src/lib/rateLimit.ts`):**
  * Refactored from ephemeral in-memory maps to a persistent Supabase-backed table counter keyed by `target_member_id + ip_address` across ephemeral serverless instances.
  * Implemented dual sync + async interface (`checkPinRateLimitSync`, `checkPinRateLimitPersistent`, `recordPinFailurePersistent`, `resetPinFailurePersistent`, `clearAllPinRateLimitsPersistent`).
  * Provided thenable return structure on `checkPinRateLimit` ensuring 100% backward compatibility for synchronous unit test suites and awaitable serverless runtime usage.
  * Applied persistent rate limiting to PIN login attempts in `/api/auth/login/route.ts`, schedule updates in `/api/members/update-schedule/route.ts`, in-bed check-ins in `/api/members/in-bed/route.ts`, and administrative mutations in `/api/mod/route.ts`.
* **Moderator Route Consolidation & Server-Side Security (`src/app/api/mod/*` & `src/lib/auth.ts`):**
  * Deleted redundant re-export `src/app/api/mod/members/route.ts` to eliminate duplicate and ambiguous endpoints.
  * Implemented centralized `verifyModeratorAuthorization` in `src/lib/auth.ts` enforcing strict server-side validation across all handler operations in `/api/mod/route.ts` (supporting master `MOD_SECRET_PASSCODE` and authenticated moderator sessions).
  * Audited all administrative mutations with structured audit logs.
* **Community 2-Vote Strike Verification System (`/api/members/strike`, `/api/members/strikes`, `src/lib/strikes.ts`):**
  * Enforced 2 distinct community member verification votes to confirm a strike against an overdue member.
  * Strictly locked strike voting during the 5-minute bedtime grace period (`BEDTIME_GRACE`) and blocked voting if the target member has checked into bed for tonight.
  * Created strike endpoints at `/api/members/strike` and `POST /api/members/strikes` supporting `target_member_id`, `member_id`, and `targetMemberId`.
* **24-Hour Metastrike Emergency Window & Monthly Resets (`/api/members/metastrike`, `src/lib/strikes.ts`):**
  * Created `/api/members/metastrike` enabling members or moderators to claim proactive excuse passes or convert active strikes into excused Metastrikes within a strict 24-hour window following missed bedtimes.
  * Enforced automated monthly resets via `checkMonthlyStrikeReset` and database function `reset_monthly_strikes()`.
* **Interactive UI Buttons & Status Badges (`src/components/MemberCard.tsx`):**
  * Updated `MemberCard.tsx` to support both `strikes_count` and `strikes_used` aliases.
  * Rendered interactive peer 2-vote verification buttons (`Vote Strike (0/2)`, `Voted (1/2)`, `Strike Issued`) with haptic feedback.
  * Maintained out-of-strikes warning banners, grace countdowns, and self-service Metastrike excuse triggers.
* **Verification:**
  * `npx tsc --noEmit`: 0 errors.
  * `npm run build`: 26/26 static & dynamic routes compiled cleanly.
  * All test suites passed: `test-pin-rate-limiting.mjs`, `test-phase1-security.mjs`, `test-strikes-system.mjs`, `test-in-bed-and-streaks.mjs`, `test-gmt-timezones.mjs`, `test-weekend-hours.mjs`, `test-push-and-cron.mjs`, `test-e2e-api-endpoints.mjs`, `test-login-and-auth.mjs`.

### Phase 33: DST-Aware IANA Timezones, Canonical Sleep Cycle Anchor & Idempotent Cron Dispatcher (Phase 3 Core Spec Implementation)
* **DST-Aware IANA Timezone Refactoring (`src/lib/timezone.ts` & `src/lib/sleepEngine.ts`):**
  * Transitioned all member timezone storage and sleep calculations from static GMT offsets to strict IANA timezone identifiers (e.g., `Europe/Athens`, `America/New_York`, `Asia/Kolkata`).
  * Implemented `toValidLuxonZone`, `isValidTimezone`, `COMMON_IANA_TIMEZONES`, and `detectUserTimezone()`.
  * Preserved full Luxon `Zone` instances across `getNightBedtimeDateTime` and `computeMemberState`, guaranteeing resilience against Daylight Saving Time (DST) shifts (such as EDT/EST and EEST/EET transitions).
* **Client-Side IANA Auto-Detection & Onboarding (`src/app/join/page.tsx`, `src/app/api/auth/register/route.ts`, `src/app/api/members/route.ts`, `src/app/api/members/update-schedule/route.ts`, `src/components/MyScheduleModal.tsx`, `src/components/ModDrawer.tsx`):**
  * Auto-detects client timezone via `Intl.DateTimeFormat().resolvedOptions().timeZone` during onboarding (`/join`), self-service schedule editing (`MyScheduleModal`), and profile registration routes.
  * Validates timezone strings against Luxon's valid zones (`DateTime.now().setZone(tz).isValid`) before writing to Supabase, persisting the raw IANA identifier.
  * Formatted dropdown items using `formatGmtOffset` to render clear city names and localized GMT offsets without obscuring IANA identifiers.
* **Canonical Evening Sleep Cycle Anchor (`src/lib/sleepEngine.ts`, `src/app/api/members/in-bed/route.ts`):**
  * Implemented canonical "Sleep Cycle Date" anchor in `sleepEngine.ts` defined by the local evening date the sleep window begins.
  * Formulated circular time-delta math across midnight ($\pm 12$ hours / $\pm 720$ minutes relative to target bedtime) so early check-ins before midnight and grace-period check-ins after midnight resolve to the exact same sleep cycle date.
  * Updated check-in and cancellation flows (`/api/members/in-bed`) to persist `last_notified_stage` (`'IN_BED_EARLY'` / `null`) and `last_notified_cycle_date`.
* **Weekend Night Schedule Rules (`src/lib/sleepEngine.ts`, `scripts/test-weekend-hours.mjs`):**
  * Refactored weekend schedule rules (`isWeekendNight`, `isWeekendCycle`) so that weekend bedtimes strictly anchor to Friday and Saturday *nights* (the evenings when sleep begins), rather than Saturday and Sunday mornings.
  * Expanded `scripts/test-weekend-hours.mjs` with 32 comprehensive tests verifying canonical cycle anchors across midnight and Friday/Saturday evening rules.
* **Idempotent Cron Dispatcher & Rolling 30m Lookback Window (`src/lib/cronDispatcher.ts`, `supabase/schema.sql`, `src/lib/db.ts`):**
  * Added persistent tracking columns (`last_notified_stage`, `last_notified_cycle_date`) to `members` table in `supabase/schema.sql` and `Member` interface in `src/lib/db.ts`.
  * Refactored `executeNotificationDispatcher` in `src/lib/cronDispatcher.ts` to evaluate a rolling 30-minute lookback window (`0 <= diff <= 30` for `BEDTIME_HIT`, `-30 <= diff < 0` for `WIND_DOWN_30M`), protecting against GitHub Actions cron runner queue delays and jitter.
  * Implemented double-layer idempotency (persistent member row columns + `notification_logs` unique constraint) guaranteeing at most one notification dispatch per stage per sleep cycle.
* **Verification & Test Suite Hardening:**
  * Expanded `scripts/test-gmt-timezones.mjs` with tests for strict IANA timezones, Luxon zone mapping, and DST shifts across EDT/EST and EEST/EET (all 7 sections passing).
  * Expanded `scripts/test-weekend-hours.mjs` to 32 tests verifying Friday/Saturday night anchors and circular midnight boundaries (all 32 checks passing).
  * Expanded `scripts/test-push-and-cron.mjs` with rolling 30m lookback tests simulating cron runner jitter (+12m, -20m, +45m) and persistent column idempotency (all 4 sections passing).
  * Verified `npx tsc --noEmit` (0 errors) and `npm run build` (25/25 static & dynamic routes compiled cleanly).

---

## 5. Current File Tree & Key Components

```text
d:\Projects\Z Catchers\
├── .github/
│   ├── workflows/
│   │   ├── jira-sync.yml               # Syncs GitHub events to Jira
│   │   └── jira-transition.yml         # Auto-transitions Jira issues on push
│   └── scripts/
│       └── sync-github-to-jira.mjs     # Jira remote link integration
├── public/
│   ├── icons/
│   │   ├── badge-72x72.png             # Crisp notification badge
│   │   ├── icon-192x192.png            # App & push notification icon (192x192)
│   │   ├── icon-512x512.png            # Splash & PWA icon (512x512)
│   │   └── icon.svg                    # Vector Sleepy Fox mascot icon
│   ├── manifest.json                   # PWA web manifest
│   └── sw.js                           # Service worker handling push & Discord deep linking
├── scripts/
│   ├── create-and-sync-issues.mjs      # Creates ZC-1 to ZC-12 issues in Jira
│   ├── purge-demo-members.mjs          # Purges initial seed profiles from database
│   ├── seed-demo-members.mjs           # Restores demo seed profiles
│   ├── test-demo-seed-fingerprint.mjs  # Demo profile fingerprint & safe purge tests
│   ├── test-discord-webhook-and-assists.mjs # Discord Webhook & Nag Assist unit & live DB tests
│   ├── test-e2e-api-endpoints.mjs      # Live DB & Sleep Shield integration tests
│   ├── test-gmt-timezones.mjs          # GMT/UTC label formatting and offset tests
│   ├── test-in-bed-and-streaks.mjs     # Check-in, anti-spam & streak unit tests
│   ├── test-login-and-auth.mjs         # Member PIN login, session token & profile binding tests
│   ├── test-phase1-pwa-push.mjs        # 25-check suite for SW lifecycle, manifest, and multi-device push
│   ├── test-phase1-security.mjs        # Credential stripping & Phase 1 auth tests
│   ├── test-phase2-mobile-touch-ux.mjs # 28-check suite for BottomNav, 100dvh, iOS input zoom, and touch UX
│   ├── test-phase35-pwa-phone-robustness.mjs # 15-check suite for notch insets, dvh sheets, warm tokens, badging & offline
│   ├── test-pin-rate-limiting.mjs      # Shared per-member & per-IP rate limiting tests
│   ├── test-push-and-cron.mjs          # Push engine & cron Sleep Shield tests
│   ├── test-schedule-cooldown.mjs      # Verification tests for 48h cooldown logic
│   ├── test-signup-and-profiles.mjs    # Self-service profile creation tests
│   ├── test-strikes-system.mjs         # 24-test suite for community strikes, grace period, & metastrikes
│   ├── test-weekend-hours.mjs          # Weekend night scheduling & midnight crossover tests
│   └── transition-jira-issue.mjs       # Script invoked by GitHub Action to transition issues
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts      # POST verify/claim 4-digit PIN & issue session cookie
│   │   │   │   ├── logout/route.ts     # POST clear session cookie
│   │   │   │   └── me/route.ts         # GET current authenticated member session
│   │   │   ├── cron/
│   │   │   │   ├── route.ts            # Alias dispatcher endpoint
│   │   │   │   └── dispatch-notifications/
│   │   │   │       └── route.ts        # 1-minute cron notification dispatcher
│   │   │   ├── members/
│   │   │   │   ├── route.ts            # GET roster (with strikes, streaks, checkins & nag assists), POST member
│   │   │   │   ├── cancel-pending/     # POST cancel pending schedule change
│   │   │   │   ├── in-bed/
│   │   │   │   │   └── route.ts        # POST / GET "I'm in Bed" check-in & undo
│   │   │   │   ├── nag-assist/
│   │   │   │   │   └── route.ts        # POST / GET "Nagged!" community assist counter & deduplication
│   │   │   │   ├── strikes/
│   │   │   │   │   ├── route.ts        # GET member strike counts & tonight's strike log
│   │   │   │   │   ├── metastrike/
│   │   │   │   │   │   └── route.ts    # POST proactive metastrike & 24h retroactive swap
│   │   │   │   │   └── vote/
│   │   │   │   │       └── route.ts    # POST community 2-vote strike endpoint
│   │   │   │   └── update-schedule/    # POST request schedule change (48h queue)
│   │   │   ├── mod/
│   │   │   │   ├── route.ts            # Moderator action dispatcher (approve, reject, pin reset, strike adjust, clear log)
│   │   │   │   ├── members/route.ts    # Moderator member CRUD
│   │   │   │   └── webhook/route.ts    # Moderator Discord webhook test & morning digest trigger
│   │   │   └── push/
│   │   │       ├── subscribe/route.ts  # POST link device push subscription
│   │   │       ├── test/route.ts       # POST send test alert & dead token pruning
│   │   │       └── unsubscribe/route.ts# POST remove push subscription
│   │   ├── join/
│   │   │   └── page.tsx                # Standalone Onboarding & Join Den page
│   │   ├── globals.css                 # Warm dark theme CSS variables & Tailwind directives
│   │   ├── layout.tsx                  # Root layout with warm dark bg, metadata, PWA links
│   │   ├── not-found.tsx               # Warm dark 404 handler with Sleepy Fox mascot
│   │   └── page.tsx                    # Responsive dashboard (Desktop grid + Mobile PWA)
│   ├── components/
│   │   ├── BottomNav.tsx               # Mobile frosted bottom bar with 4 active tabs & moderator badge
│   │   ├── FoxMascot.tsx               # Minimalist Sleepy Fox mascot vector states
│   │   ├── Header.tsx                  # Top desktop command bar & clean mobile top bar
│   │   ├── LoginModal.tsx              # Member 4-digit PIN login & profile claiming modal
│   │   ├── MemberCard.tsx              # Dual-tz card, accountability row, strike voting, metastrike buttons & star
│   │   ├── MetastrikeModal.tsx         # Proactive & 24h retroactive Metastrike excuse modal
│   │   ├── ModDrawer.tsx               # Moderator drawer with approvals, roster, strike controls, and Discord webhook
│   │   ├── MyScheduleModal.tsx         # Self-service edit modal with check-in card & PIN verification
│   │   ├── PushModal.tsx               # Push notification preferences & Sleep Shield modal
│   │   ├── PwaBanner.tsx               # iOS/Android PWA install instructions & push gate
│   │   └── StatusBucket.tsx            # Bucket container (Nag Now, Winding Down, Awake, Sleeping)
│   └── lib/
│       ├── auth.ts                     # Moderator passcode & PIN hashing/verification & sessions
│       ├── cronDispatcher.ts           # Core cron dispatch, early check-in suppression, Discord webhook & Sleep Shield
│       ├── db.ts                       # Supabase client & TypeScript data models (strikes, metastrikes, nightly logs)
│       ├── demoSeed.ts                 # Pre-seeded demo profile fingerprints & matching logic
│       ├── discordWebhook.ts           # Discord webhook API client, embed formatters, and color tokens
│       ├── pushClient.ts               # Client-side Web Push & service worker registration
│       ├── pushServer.ts               # Web Push VAPID helper functions & error handling
│       ├── rateLimit.ts                # Sliding-window shared per-member & per-IP PIN rate limiter
│       ├── sleepEngine.ts              # Luxon timezone calculations, grace period, strikes & streaks
│       └── strikes.ts                  # Community 2-vote, proactive pass, 24h swap, & lazy reset engine
├── .coderabbit.yaml                    # CodeRabbit AI code review configuration & guardrails
├── AGENT_RULES.md                      # Hard guardrails & architectural constraints for AI agents
├── AGENTS.md                           # Multi-agent directives & handoff protocol
├── BACKEND_TZ_PWA_SPEC.md              # Technical specification for backend, timezones, & PWA
├── DESIGN_SYSTEM.md                    # Visual tokens, Warm Dark palette, & mascot specs
├── HANDOFF.md                          # (This file) Complete handoff & project state log
├── next.config.mjs                     # Next.js configuration (devIndicators: false)
├── PROJECT_SPEC.md                     # Master project roadmap & Jira milestone specifications
├── tailwind.config.ts                  # Tailwind configuration with warm dark colors
└── vercel.json                         # Vercel 1-minute automated cron deployment config
```

---

## 6. Current Status of Jira Tasks & Milestones

| Review milestone | Status | Verification |
|---|---|---|
| Punishments accountability and roster strike permissions integration | DONE | PRs #112–#119 merged into `dev`. |
| November punishments and reviewed Metastrikes production release | DONE | [PR #120](https://github.com/KrishJdev/Z-Catchers/pull/120) merged. See the dated release notes above for rollout history. |
| Moderation Phase 4 code and local rehearsal | DONE | Fresh-schema recovery, 53 unit suites, TypeScript, build, and browser upgrade with fixture data |
| Moderation Phase 4 hosted smoke and installed PWA rehearsal | DONE | [PR #109](https://github.com/KrishJdev/Z-Catchers/pull/109) includes the passing smoke run and standalone Edge upgrade results |
| Moderation production cutover | TODO | Verify installed devices and live Discord sessions on the release origin, then record the checklist results |
| Strike and reminder fixes on `krish` | DONE | Dispatcher retry tests, transactional PostgreSQL tests and project checks |
| Live device delivery evidence | TODO | Verify a wind-down push on a subscribed physical device and confirm Sleep Shield suppression. |
| Reminder and strike code release | DONE | [PR #96](https://github.com/KrishJdev/Z-Catchers/pull/96) merged into `main`. |

### Active Backlog Tasks: Decluttering & PWA Enhancements (Phases 1–4, P0–P3)

| Issue Key | Priority | Summary | Target Files | Linked GitHub Issue | Status |
|---|---|---|---|---|---|
| **ZC-28** | **Critical (P0)** | Pinned Self-Action Bar for One-Tap Check-Ins | `src/components/PinnedSelfActionBar.tsx`, `src/app/page.tsx` | [#62](https://github.com/KrishJdev/Z-Catchers/issues/62) | **DONE** (PR #72 merged into `dev`, included in PR #76 to `main`) |
| **ZC-29** | **Critical (P0)** | Compact Member Cards with Progressive Disclosure | `src/components/MemberCard.tsx`, `src/lib/timezone.ts`, `src/components/SleepCalendarModal.tsx` | [#63](https://github.com/KrishJdev/Z-Catchers/issues/63) | **DONE** (PR #74 merged into `dev`, included in PR #76 to `main`) |
| **ZC-30** | **Critical (P0)** | Smart Status Bucket Folding by Default | `src/components/StatusBucket.tsx`, `src/lib/sleepEngine.ts`, `src/app/page.tsx` | [#64](https://github.com/KrishJdev/Z-Catchers/issues/64) | **DONE** (PR #73 merged into `dev`, included in PR #76 to `main`) |
| **ZC-31** | **High (P1)** | Consolidated Profile & Settings Drawer | `src/components/Header.tsx`, `src/components/BottomNav.tsx`, `src/components/MyScheduleModal.tsx`, `src/components/PushModal.tsx` | [#65](https://github.com/KrishJdev/Z-Catchers/issues/65) | **TODO** |
| **ZC-32** | **High (P1)** | Unified PWA Install & Push Onboarding Card | `src/components/PwaBanner.tsx`, `src/components/PushModal.tsx`, `src/app/page.tsx`, `src/lib/pushClient.ts` | [#66](https://github.com/KrishJdev/Z-Catchers/issues/66) | **DONE** (PR #77 and PR #78 merged into `dev`, included in PR #79 to `main`) |
| **ZC-33** | **High (P1)** | Silent Timezone Auto-Detection | `src/lib/timezone.ts`, `src/app/join/page.tsx`, `src/components/MyScheduleModal.tsx`, `src/components/TimezoneSelect.tsx` | [#67](https://github.com/KrishJdev/Z-Catchers/issues/67) | **DONE** (PR #75 merged into `dev`, included in PR #76 to `main`) |
| **ZC-34** | **Medium (P2)** | Interactive Lock-Screen Push Notification Actions | `src/lib/pushServer.ts`, `src/lib/cronDispatcher.ts`, `public/sw.js` | [#68](https://github.com/KrishJdev/Z-Catchers/issues/68) | **TODO** |
| **ZC-35** | **Medium (P2)** | Home Screen App Icon Shortcuts | `public/manifest.json`, `public/icons/`, `src/app/page.tsx` | [#69](https://github.com/KrishJdev/Z-Catchers/issues/69) | **TODO** |
| **ZC-36** | **Medium (P2)** | App Icon Badging for Unread Nags & Wind-Down Alerts | `public/sw.js`, `src/app/api/cron/dispatch-notifications/route.ts`, `src/lib/pushClient.ts` | [#70](https://github.com/KrishJdev/Z-Catchers/issues/70) | **TODO** |
| **ZC-37** | **Low (P3)** | Offline Check-In Queue via Background Sync | `src/app/api/members/in-bed/route.ts`, `src/app/api/members/wake-up/route.ts`, `public/sw.js`, `src/app/page.tsx` | [#71](https://github.com/KrishJdev/Z-Catchers/issues/71) | **TODO** |

### Active Backlog Tasks: Phase 61 Robustness & Security Audit

| Issue Key | Priority | Summary | Target Files | Linked GitHub Issue | Status |
|---|---|---|---|---|---|
| **ZC-16** | **High (P1)** | Security: Remove hardcoded fallback session secrets & dev PIN salt in production | `src/lib/auth.ts` | [#30](https://github.com/KrishJdev/Z-Catchers/issues/30) | **DONE** |
| **ZC-17** | **High (P1)** | Security: Fix unauthenticated push endpoint deletion in `/api/push/unsubscribe` | `src/app/api/push/unsubscribe/route.ts` | [#31](https://github.com/KrishJdev/Z-Catchers/issues/31) / [#46](https://github.com/KrishJdev/Z-Catchers/issues/46) | **DONE** |
| **ZC-18** | **High (P1)** | Security: Enforce database-backed persistent rate limiting in `cancel-pending` and `push/subscribe` | `src/app/api/members/cancel-pending/route.ts`, `src/app/api/push/subscribe/route.ts` | [#32](https://github.com/KrishJdev/Z-Catchers/issues/32) / [#47](https://github.com/KrishJdev/Z-Catchers/issues/47) | **DONE** |
| **ZC-19** | **High (P1)** | Security: Sanitize and validate `x-forwarded-host` in OAuth redirect base URL | `src/lib/auth.ts` | [#33](https://github.com/KrishJdev/Z-Catchers/issues/33) / [#48](https://github.com/KrishJdev/Z-Catchers/issues/48) | **DONE** |
| **ZC-20** | **High (P1)** | Security: Prevent IDOR / unauthenticated claim in `update-schedule` when mod rate limit is exceeded | `src/app/api/members/update-schedule/route.ts` | [#34](https://github.com/KrishJdev/Z-Catchers/issues/34) | **DONE** |
| **ZC-21** | **Medium (P2)** | PWA / Notifications: Prevent race condition by recording nag deduplication before sending push | `src/app/api/members/nag-notif/route.ts` | [#35](https://github.com/KrishJdev/Z-Catchers/issues/35) | **DONE** (Unit and isolated integration tests passed in PR #95.) |
| **ZC-22** | **Medium (P2)** | PWA / Push: Add Authorization Bearer header to push test and unsubscribe requests | `src/components/PushModal.tsx`, `src/lib/pushClient.ts` | [#36](https://github.com/KrishJdev/Z-Catchers/issues/36) | **DONE** |
| **ZC-23** | **Medium (P2)** | Backend: Align nag-assist date calculation with `getSleepCycleDate()` | `src/app/api/members/nag-assist/route.ts` | [#37](https://github.com/KrishJdev/Z-Catchers/issues/37) | **TODO** |
| **ZC-24** | **Medium (P2)** | PWA / Service Worker: Resolve `notificationclick` message dropping during tab navigation | `public/sw.js` | [#38](https://github.com/KrishJdev/Z-Catchers/issues/38) | **TODO** |
| **ZC-25** | **Medium (P2)** | Backend: Remove `wake_time_local` default destructuring to prevent schedule overwrites | `src/app/api/members/update-schedule/route.ts` | [#39](https://github.com/KrishJdev/Z-Catchers/issues/39) | **TODO** |
| **ZC-26** | **Medium (P3)** | State Machine: Reconcile Sleep Shield active vs `canVoteStrike` in 60-480m overdue window | `src/lib/sleepEngine.ts`, `src/components/MemberCard.tsx` | [#40](https://github.com/KrishJdev/Z-Catchers/issues/40) | **DONE** (Commits `7c0ae88`, `a809952`, `25e1d3e`, PR #78 merged into `dev`, included in PR #79 to `main`) |
| **ZC-27** | **Low (P3)** | State Machine: Enforce mutual exclusion between `is_in_bed` and `is_woke_up` flags | `src/app/api/auth/me/route.ts`, `src/app/api/members/route.ts` | [#41](https://github.com/KrishJdev/Z-Catchers/issues/41) | **DONE** (Resolved in Phase 111, commit `ee3c809` on `fix/early-wakeup-snapback`) |
| **ZC-14** | **Low (P3)** | Security / ModDrawer: Avoid storing plaintext moderator passcode in `sessionStorage` | `src/components/ModDrawer.tsx` | [#42](https://github.com/KrishJdev/Z-Catchers/issues/42) | **DONE** in the role-only code. Verified removal of the old browser entry. |
| **ZC-15** | **Low (P3)** | PWA / Cache: Implement versioned cache invalidation for `_next/static` assets in Service Worker | `public/sw.js` | [#43](https://github.com/KrishJdev/Z-Catchers/issues/43) | **TODO** |

### Passcode-free moderation

| Milestone | Status | Next action |
|---|---|---|
| Phase 0 · Access inventory | DONE | Owner and zero moderator carryovers verified. Addressed the review on [PR #105](https://github.com/KrishJdev/Z-Catchers/pull/105). See the [rollout checklist](MODERATION_ROLLOUT_CHECKLIST.md). |
| Phase 1 · Owner and role assignment | DONE | Role migration, operator bootstrap and owner-only assignment API implemented at `2349670`. TypeScript, 52 unit suites and production build passed. |
| Phase 2 · Live role authorization | DONE | Live authorization, explicit schedule actions, passcode retirement and CodeRabbit fixes are in [PR #107](https://github.com/KrishJdev/Z-Catchers/pull/107). |
| Phase 3 · Drawer and moderator assignment | DONE | [PR #108](https://github.com/KrishJdev/Z-Catchers/pull/108) merged after roster, browser and signed-session checks. |
| Phase 4 · Release rehearsal | DONE | [PR #109](https://github.com/KrishJdev/Z-Catchers/pull/109) covered the isolated Supabase and installed PWA rehearsals. |
| Production moderation verification | IN PROGRESS | [PR #110](https://github.com/KrishJdev/Z-Catchers/pull/110) merged and Owner access was confirmed. Follow the [live checklist](MODERATION_ROLLOUT_CHECKLIST.md#switch-to-the-role-only-release). |

### Historical Implementation Milestones (Completed & Verified)

| Issue Key | Summary / Milestone | Status | Completed In |
|---|---|---|---|
| **ZC-1** | Epic: Phase 1 MVP Core Application | DONE | MVP Complete |
| **ZC-2** | Phase 1.1: Database Schema & Supabase Configuration | DONE | Commit `a7d7d29` |
| **ZC-3** | Phase 1.2: Luxon Sleep Engine & Cross-Timezone Calculations | DONE | Commit `a7d7d29` |
| **ZC-4** | Phase 1.3: Warm Dark Mobile Dashboard UI & Status Buckets | DONE | Commit `733ea23` |
| **ZC-5** | Phase 1.4: Self-Service Schedule Edit Modal & 48h Cooldown | DONE | Commit `46025db` |
| **ZC-6** | Phase 1.5: Web Push Notification Engine & Service Worker | DONE | Commit `fee9f22` |
| **ZC-7** | Phase 1.6: 1-Minute Cron Dispatcher & Sleep Shield Guardrail | DONE | Commit `fee9f22` |
| **ZC-8** | Epic: Phase 2 Moderation & Anti-Dodge Controls | DONE | Commit `f8ddcb2` |
| **ZC-9** | Phase 2.1: Passcode-Protected Moderator Drawer (`ModDrawer.tsx`)| DONE | Commit `d66de1f` / `4339402` |
| **ZC-10**| Phase 2.2: Instant Cooldown Override & Roster Admin API | DONE | Commit `a3fc7fa` |
| **ZC-11**| Epic: Phase 3 Sleep Streaks, Badges & Discord Webhooks | DONE | Phase 8 Complete |
| **ZC-12**| Phase 3.1: Bedtime Compliance Scoring & Streak Tracking | DONE | Phase 5 / Phase 8 |
| **ZC-13**| Phase 3.2: Automated Discord Channel Webhooks & Nag Assists | DONE | Phase 8 Complete |

---

## 7. Immediate Next Steps (For the Next Agent / Session)

1. Prepare the separate `dev` → `main` privilege hardening release. Match the production deployment to its Supabase project and check the migration ledger, restore point, and aggregate baselines. Use the [Phase 4 production checklist](PUNISHMENTS_RELEASE_CHECKLIST.md#verify-privilege-hardening-phase-4) for migration order, staff access, the Owner task, and dispatcher and ledger checks.
2. Continue any outstanding installed-device checks in the [moderation rollout checklist](MODERATION_ROLLOUT_CHECKLIST.md) and the [Punishments release checklist](PUNISHMENTS_RELEASE_CHECKLIST.md).
