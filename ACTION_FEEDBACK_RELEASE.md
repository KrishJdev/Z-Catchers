# Action feedback and wake dates

The six phases are complete locally on `feature/action-feedback-release`. The target is `dev`. This is a retrospective of the implemented changes and a checklist for the remaining release work.

## What changed

| Phase | What members and staff can do | Implementation |
| --- | --- | --- |
| 1. Manual wake dates | Enter a wake date in the member's time zone, review the night, see replacement warnings and open the saved night across a month boundary. A wake without a check-in has no inferred duration. | [#186](https://github.com/KrishJdev/Z-Catchers/pull/186), `99033c6` |
| 2. Shared feedback | See accessible status messages and errors with a relevant recovery action. Sleep history introduced the shared error codes, safe local copy and private responses. Older clients still receive an error string. | [#187](https://github.com/KrishJdev/Z-Catchers/pull/187), `ac673c8` |
| 3. Member actions | Check the result of interrupted sleep, profile, schedule and Metastrike changes. Keep drafts, distinguish cooldowns from delivery failures, and manage device preferences. | `94e717d`, `6455b75` |
| 4. Moderator and owner actions | Refresh the affected record before repeating a decision. Review schedule, strike, task, admission and settings changes. Confirm Discord permissions and check the channel after an uncertain webhook send. | `79a1f3e`, `6455b75` |
| 5. Integration tests | Exercise real React forms against controlled API and worker replies. Cover stale history, lost replies, competing decisions, expired sessions, preserved drafts, and checks that never replay a mutation. | `de0ab72` |
| 6. Release review | Preserve staff drafts on unverified 404s, restore local check-in times from timestamp evidence, reject stale wake reviews after reopening and apply the shared amber warning color. | `e00075c`, `61ca0dc` |

## Review the combined branch

The base at review was `origin/dev` at `5187eb6`. The branch includes both open PR heads, `7f2ab92` and `1e712ec`. Their combined tree matches `ecfab8c`. The Phase 6 fixes for the three review comments are on this branch only.

Use **one combined PR into dev** if both earlier PRs are still open. Link #186 and #187 in the description and mark them superseded after the combined change lands. If either lands separately first, refresh the base and recheck the resulting diff and CI. Avoid applying the same changes twice.

- Review the full change with `git diff origin/dev...HEAD`. To focus on Phases 3–6, use `git diff ecfab8c..HEAD`.
- No database migrations, new environment variables or runtime packages are required. The new dependency, jsdom, runs only in tests.
- The service worker checks push binding and unlink acknowledgements. Keep the existing API success shapes and legacy error field during rollout.

## Verification

From a clean checkout, use the CI Node 22 toolchain and run `npm ci`, `npm run typecheck`, `npm run build` and `npm run test:unit`. The test runner supplies the isolated environment for fixture-backed routes. For a quick feedback check, run the following commands.

```sh
node --import tsx scripts/test-action-feedback.mjs
node --import tsx scripts/test-action-feedback-dom.cjs
```

Local browser checks used Edge at 390 × 844 and 1280 × 844 with intercepted API calls. The roster used six time zones including Asia/Kolkata. The checks covered the fox, stacked and multi-column cards, viewport overflow, a lost check-in response, a read-only status check, the Discord consent link and the webhook resend guard. The wake scenario used the application's date calculation with simulated persistence. An Athens wake at 09:15 on January 1 with a 02:00 bedtime opened December 31 through **View night**. Editing the wake kept that night.

## Before production

- [ ] Check hosted CI and review the final PR diff against the current `dev`.
- [ ] In a signed-in preview, verify a consent challenge returns to the expected account and that a changed staff role removes access.
- [ ] On an installed PWA, let the worker update, edit notification preferences, reopen, and verify retained preferences. Test a device repair and a manual wake across midnight.
- [ ] If testing delivery in an approved Discord channel, verify actual receipt before repeating any uncertain send. A configuration read cannot prove delivery.
- [ ] Promote verified `dev` through the normal release PR to `main`.

If recovery breaks, revert the combined change through the normal PR flow and verify the previous client and service worker together. Recheck saved records before resubmitting. Rolling back application code leaves saved changes and delivered notifications in place.
