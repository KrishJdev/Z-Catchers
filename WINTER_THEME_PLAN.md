# Winter theme implementation plan

**Proposed scope** — One Owner switch under **Mod Panel → Advanced → Appearance → Winter theme**. It starts off, applies to everyone on the website and installed PWA, and stays at the saved value until the Owner changes it. No seasonal schedule, per-device setting or redeploy is needed to switch it.

**Estimate** — 5–8 hours for one developer, including automated tests and a two-session check with a working test environment. The existing Advanced panel, shared layout and SVG fox keep this small. The main work is protecting the shared setting and keeping open clients in sync.

## What visitors see

Keep the espresso background, cream text and existing status colors. Give the Sleepy Fox logo a little rust scarf with a cream stripe. Add a thin line of snow along the header edge, a soft amber glow behind the brand and gentle continuous snowfall behind the sign-in, join and dashboard views. Keep the roster, forms and dialogs clear. Use still flakes when reduced motion is enabled. Turning the switch off restores the current design.

## Implementation order

1. **Save one setting and protect writes (2–3 hours).**

   - Add a Supabase migration and update `supabase/schema.sql` with a single site appearance row containing `winter_enabled` (default false) and a revision. Keep it independent of punishment rollout controls. Block direct browser access with grants and RLS.
   - Add `set_winter_theme` to the Owner-only actions in `src/app/api/mod/route.ts`. Require same origin, a verified active Owner and the existing recent Discord sign-in check. Send the desired boolean and expected revision so a retry cannot accidentally reverse the switch.
   - In a service-only database function, recheck the live Owner and session, lock the row and reject stale writes with HTTP 409. Increment the revision and record the change in `moderation_actions` in the same transaction. Use a null member target and store the old and new values in `details`. Return the saved state.

2. **Wire the switch and sync clients (1–2 hours).** Add an accessible 44 px switch above the webhook card in `src/components/ModDrawer.tsx` with the caption “Applies to everyone on the website and installed app.” Disable it while loading or saving. Show the confirmed value after success. On failure, reload the saved value and offer retry or Discord sign-in as appropriate. Keep webhook requests independent.

   - A small client component in `src/app/layout.tsx` reads `GET /api/appearance` on load, foreground return and every 60 seconds while visible, including on `/join`. Return only the boolean and revision with `Cache-Control: no-store`. The service worker already bypasses API requests.
   - Apply the successful write immediately for the Owner and ignore older responses. Other online viewers see the change on their next successful refresh, normally within a minute.
   - Start in Warm Dark if the first read fails. Keep the last confirmed appearance on transient failures and retry when online. Never delay sign-in or roster loading for decorations.

3. **Style the shared surfaces (1–1.5 hours).** Set `data-season="winter"` on the document root only when enabled. Scope the effects in `src/app/globals.css` to explicit hooks in `Header.tsx`, `src/app/page.tsx` and `src/app/join/page.tsx`. Draw the scarf inside the logo variant in `FoxMascot.tsx`. Use decorative SVG or CSS with no pointer events or layout shifts. Respect safe areas, reduced motion and the existing Warm Dark palette. Keep the PWA icon, notifications and sleep logic unchanged.

4. **Test and release (1–1.5 hours).** Register unit and database tests in `scripts/run-tests.mjs`. Cover default off, persistence in both directions, unauthorized and stale sessions, malformed requests, concurrent changes, audit records, failed reads and out-of-order responses. Verify only the Owner sees the control. Run `npx tsc --noEmit` and `npm run test:unit`.

   In an isolated test environment, open the Owner panel and a second member session. Switch on, reload, resume a backgrounded PWA and switch off again. Check signed-out screens and `/join`, mobile and desktop layouts, keyboard access, contrast, scrolling and check-in controls. Compare the off state against the original. Update the product, backend and design specs alongside the implementation.

## Rollout and rollback

Implement on `krish` and review through `dev`. Apply the migration with the switch off before deploying the app. Verify the unchanged default before the Owner enables winter. To roll back the visuals, turn the same switch off and verify from another session. A disconnected device will catch up when it reconnects.
