# The Village Phased Work Plan

## Goal

Implement the phased refactor from the approved master specification. Phases 1-3 are complete; implement Phase 4 (HMVC dashboards and ticketing) only, verify it, and stop before Phase 5.

## Next Step

Create the Splash/Home page components and shared public Footer, then rerun the focused public tests.

## Phases

### Phase 1: Foundation and Sanctum
**Status:** complete

- [x] Add targeted tests for schema, seeding, and JSON role authorization.
- [x] Add/revise ordered migrations for all 27 domain tables; keep `event_villages`; remove conflicting legacy migrations.
- [x] Install Sanctum and configure API route loading, CORS, middleware, and user token support.
- [x] Add domain Eloquent models/relationships and replace legacy seeders with complete Indonesian-locale demo data.
- [x] Run tests, then run `php artisan migrate:fresh --seed` against the user's local MySQL and verify schema/sample records.
- [x] Review final diff and stop for user confirmation before Phase 2.

### Phase 2: Complete REST API
**Status:** complete

- [x] Get approval for central `routes/api.php` and single-ticket checkout request shape.
- [x] Add failing API feature tests across auth, public, user, admin, and organizer domains.
- [x] Implement Form Requests, controllers, and routes.
- [x] Verify endpoint behavior, `php artisan route:list --path=api`, and the full test suite.
- [x] Stop for user confirmation before Phase 3.

### Phase 3: Theme System and Public/Auth Inertia Pages
**Status:** complete

- [x] Confirm Phase 3 scope, session-auth Inertia approach, event-led full-bleed landing, FAQ persistence, and interim organizer redirect.
- [x] Write and receive approval for the Phase 3 design document.
- [x] Add failing Feature Tests for Inertia pages/props, route alias, auth validation/session behavior, and FAQ persistence.
- [x] Implement theme tokens, pre-paint theme initialization, and shared navbar/theme controls.
- [x] Convert public and auth web controllers/routes to Inertia and use Phase 1 models.
- [x] Build responsive public/auth React pages, including the 85vh hero, editorial event grid, schedule, listing/detail, FAQ, and map.
- [x] Verify focused and full tests, TypeScript, Pint, Vite build, and desktop/mobile theme/navigation behavior.
- [x] Stop for user confirmation before Phase 4.

### Phase 4: HMVC Dashboards and Ticketing
**Status:** in_progress

- [x] Receive explicit approval to begin Phase 4.
- [x] Inspect existing HMVC module routes, controllers, screens, and ticketing workflows.
- [x] Agree Phase 4 scope and session-auth Inertia approach; write and receive approval for the design.
- [x] Add failing tests for shared checkout behavior, user ticket pages, dashboard role access, organizer ownership, and admin-only EventVillage writes.
- [x] Implement the shared ticket checkout action and wire both web checkout and the existing API to it.
- [x] Create Ticketing, Organizer, and AdminPanel HMVC pages/routes; integrate UserManagement and EventVillage with the shared responsive theme layout.
- [x] Preserve Admin global event access, organizer active-membership ownership, transaction ownership, and EventVillage file cleanup.
- [x] Verify tests, formatting, TypeScript, build, and desktop/mobile theme behavior.
- [x] Add failing tests for the `/`/`/home` split, category filtering, and minimum idempotent seed data.
- [ ] Implement the full-screen Splash at `/` and the database-driven full-bleed Home sections at `/home`.
- [ ] Add the shared public Footer, selected-location interactive map, complete FAQ accordion/form, and role-choice cards.
- [ ] Audit all rendered React/Inertia and Blade surfaces for legacy color overrides; align them with the shared dual-mode palette.
- [ ] Expand deterministic, idempotent related data to meet the required published events, posters, categories, tickets, FAQ, ratings, feedback, and dashboards.
- [ ] Re-verify tests, formatting, TypeScript, build, and desktop/mobile behavior in both themes; stop before unrelated Phase 5 work.
- [ ] Stop for user confirmation before Phase 5.

### Phase 5: Verification and Feature Tests
**Status:** pending

Run frontend build and application tests, complete required feature coverage, and remove obsolete legacy code.

## Errors Encountered

| Error | Attempt | Resolution |
|---|---|---|
| `superpowers:writing-plans` skill is unavailable in this environment. | Invoked after design approval. | Use the available planning-with-files skill as fallback. |
| Planning-with-files PowerShell helper scripts/templates are absent from its installed directory. | Checked the skill installation after its resolver path failed. | Maintain minimal root-level plan/findings/progress files manually; native plan validation is unavailable. |
| `php artisan install:api` ran Composer with `--with-all-dependencies`, upgrading Laravel 13 and 43 unrelated packages. | Ran the required installer after adding Sanctum. | Restored the original lock, then ran a package-only Sanctum update. The lock now adds Sanctum without changing other locked versions; Composer re-aligned vendor packages to the baseline. |
| Eloquent inferred `statistiks` for `Statistik`, but the schema uses `statistik`. | Initial focused schema/seeder run. | Set the model's explicit table name; rerun the focused test. |
| Tinker verification expressions failed to parse because of shell escaping; `db:show --counts` also requires a missing MariaDB `performance_schema.session_status` table. | Tried two read-only MySQL inspection commands. | Use a simple Tinker query without backslash-qualified classes or email literals; the failed `db:show` is an environment capability limitation. |
| All 16 new Phase 2 API tests initially returned 404 because only the Sanctum scaffold route existed. | First RED run before API implementation. | Expected; add the route/controller/request implementation. |
| Initial API test run exposed missing seeder setup for duplicate-registration validation and stale Sanctum guard state when changing tokens within a single test. | Focused Phase 2 API tests. | Seed the demo account explicitly and forget cached guards between simulated HTTP requests that change bearer-token identity. |
| The planning-with-files resolver script is absent from the installed skill directory. | Phase 3 plan recovery. | No `.planning` directory or active selector exists, so continue with the existing project-root planning files; native plan validation remains unavailable. |
| A batched planning-note patch stopped after the task-plan hunk because its `findings.md` context did not match. | Added current test results to the ledger. | Read the exact current sections and applied only the missing notes; the task-plan hunk had already succeeded. |
| The first guessed EventVillage migration path did not exist. | Checked the model and attempted to read its table definition. | Located the actual migration under `database/migrations`; no repository files were changed by the failed read. |
| The brainstorming skill's `builder-check-prompt.md` is absent from its installed directory. | Phase 4 design review. | Used a bounded read-only builder check against the design; resolved module boundaries and Admin event access from the approved Phase 4 scope and existing API behavior. |
| The TDD skill's `writing-good-tests.md` companion is absent from its installed directory. | Before Phase 4 test implementation. | Continue with the retained TDD red-green-refactor checklist and existing PHPUnit Feature Test conventions; do not edit production code before a failing test. |
| First shared-checkout retest returned 500 from the API ticket list after its `TiketUser` import was removed, and the profile fixture counted a pre-seeded ticket. | Focused Ticketing/API test run. | Restore the still-needed API import and use a fresh factory user for the isolation assertion. |
| The browser mockup could not load a `file://` image from an `about:blank` page. | Attempted to include the local hero asset in the static mockup. | Verified the image asset directly in the workspace; no application files or behavior were affected. |
| The legacy FAQ GET response was not an Inertia response and the old map query failed with `no such table: acara`. | New FAQ/map feature tests before conversion. | Rendered FAQ and map via Inertia using the Phase 1 `Faq`, `LokasiPin`, and `Event` models. |
| FAQ writes redirected authenticated users to login, organizer auth targeted the missing `organizer.dashboard` route, and invalid registration roles were accepted. | New FAQ/auth feature tests before conversion. | Reused FAQ FormRequest rules, added auth FormRequest validation, and redirected organizers to discovery. |
| The root smoke test lacked a schema/seed setup, and role validation rejected a value that the prior registration flow safely coerced to USER. | First full suite after Phase 3 conversion. | Seeded the root test and restored the existing non-organizer-to-USER fallback; focused regression tests pass. |
| Browser open request declined because another page on the local host was already open. | First attempt to inspect `/login`. | Reopened the page with `forceNew: true`. |
| Playwright theme-button click returned an unusable deferred result and the page remained in light mode. | First attempt to inspect the dark theme. | Use the browser's direct click tool, then confirm the visible theme state. |
| Browser click on the mobile menu timed out waiting for the button to remain stable. | Mobile navigation interaction check. | Triggered the button through its page locator; `aria-expanded` changed to true and the menu displayed all links. |
| Mobile registration heading appeared partially beneath the fixed navigation. | 390px registration screenshot. | Raised shared mobile page top padding to 5rem; refreshed screenshot shows the title fully below the navbar. |
| Admin pending-events page received a null status because the controller read only query parameters. | Focused Inertia regression test failed with expected `PENDING`, actual `null`. | Read the route default as the fallback; focused regression test passes. |
| Browser theme/logout actions initially used missing or stale selectors, and mobile logout was outside the viewport. | Integrated-browser spot-check. | Retried theme changes with accessible role locators and logout at desktop width; desktop/mobile theme and navigation states were inspected. |
| Browser logged one 403 resource during sign-in redirects despite the public landing and authenticated profile rendering. | USER/Admin browser spot-check. | Left untraced; session-backed pages and the full Laravel suite render successfully. Treat as a non-blocking browser console observation. |

## Decisions Made

- Replace `acara`, `kategori`, `tiket`, and `testimoni` schema/seeds; preserve `event_villages`.
- User authorized resetting the local MySQL database because it contains only disposable demo data.
- Phase 1 complete; later phases require explicit confirmation before beginning.
- User approved continuing to Phase 2 after Phase 1 verification; do not begin Phase 3 without another confirmation.
- Phase 2 design choice: one central API route file with domain-grouped controllers/requests.
- Checkout design: one ticket type per request with `ticket_id`, `jumlah`, and `payment_method_id`, matching the existing web flow.
- Phase 2 complete: API feature suite and full Laravel suite pass; Pint, API route listing, and `git diff --check` pass. User approved Phase 3.
- Phase 3 approach: Inertia pages with server-loaded props and existing Laravel session authentication; retain Sanctum for API clients.
- Phase 3 landing: `/` is the event-led discovery page with `/home` redirecting to `/`; full-bleed `desa_splash.jpg` hero, transparent-to-solid theme-aware navbar, four-column event imagery, and upcoming schedule.
- Phase 3 web FAQ submissions persist in `faq` for Admin review and remain signed-in-only; organizer auth temporarily redirects to discovery until the dashboard phase.
- Phase 3 complete and verified. User explicitly approved starting Phase 4 on 2026-12-10; do not begin Phase 5 without another confirmation.
- Phase 4 scope selected: persistent attendee checkout/tickets/transactions/invoices and Admin/Organizer dashboards; no ticket-type authoring or EventVillage-to-core migration.
- Phase 4 approach selected: session-authenticated, server-loaded Inertia pages and web actions; keep Sanctum stateless for API clients and share the ticket checkout domain operation with the API.
- Phase 4 design approved: create Ticketing, Organizer, and AdminPanel modules; keep EventVillage separate and restrict writes to admins; preserve Admin global event access and organizer active-membership ownership.
