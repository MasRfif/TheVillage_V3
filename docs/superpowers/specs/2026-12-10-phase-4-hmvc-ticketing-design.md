# Phase 4: HMVC Dashboards and Ticketing

## Intent

Complete the authenticated dashboard and ticket-buyer experience with React/Inertia pages that use the existing Laravel session. Admins need operational oversight, organizers need event operations, and attendees need persistent tickets and transactions instead of session-only checkout records.

## Goals

- Add role-aware Admin and Organizer dashboard pages and route them through the shared Village layout.
- Convert the user profile, checkout, and invoice flow to Inertia and persist purchases through the existing ticketing domain.
- Create the missing `Ticketing`, `Organizer`, and `AdminPanel` HMVC modules using the repository's existing module conventions.
- Keep the existing `UserManagement` and `EventVillage` modules integrated with the shared theme and navigation.
- Preserve role checks, organizer event ownership, transaction ownership, file cleanup, validation, and current API behavior.
- Restrict EventVillage create/update/delete actions to admins while retaining its separate legacy data model.

## Non-goals

- Add organizer ticket-type creation or editing.
- Migrate or bridge `event_villages` records to the core `events`/`tiket` model. EventVillage remains an independent admin-managed catalog.
- Add payment-gateway settlement, refunds, or manual payment verification.
- Remove obsolete Blade templates or perform Phase 5 cleanup.
- Enable Sanctum stateful API authentication for browser pages or store bearer tokens in browser storage.

## Approaches considered

1. **Laravel session-authenticated Inertia pages and web actions (selected).** Load page data in authenticated web controllers and submit writes through web routes/Form Requests. Extract the ticket checkout operation into a shared domain action used by both the existing REST API and the new web flow. This preserves the Phase 3 boundary and avoids duplicating the transaction/stock algorithm.
2. **Make the central REST API first-party session-aware.** Enable Sanctum stateful API middleware and have React call existing Admin, Organizer, and User endpoints with same-origin fetch. This reuses more API controllers but changes the authentication boundary and requires additional session/CSRF integration.
3. **Use browser-managed Sanctum tokens.** Rejected because it adds a second browser credential lifecycle and conflicts with the established web-session design.

The user selected approach 1. It is consistent with the Phase 3 decision to use server-loaded Inertia props and Laravel session authentication while keeping Sanctum for API clients.

## Current state

- `Modules/` contains `EventVillage` and `UserManagement`; `Ticketing`, `Organizer`, and `AdminPanel` modules do not exist yet.
- The Phase 4 module boundaries are `Ticketing` for attendee purchases, `Organizer` for organizer operations, and `AdminPanel` for administration; existing `UserManagement` and `EventVillage` remain their own modules.
- Admin and Organizer REST controllers already provide dashboard metrics and core operational APIs. Their feature tests cover the existing API behavior.
- The API checkout uses a database transaction and ticket row lock, checks publication, expiry, stock, and active payment methods, creates transaction/payment/ticket records, and decrements stock.
- The current web profile/checkout/invoice controller uses session/demo data instead of those persisted records.
- `EventVillage` stores formatted ticket prices in its own table, has no owner column, and is not connected to core tickets. Its write routes currently allow all four roles. The selected scope keeps it separate and makes writes admin-only.
- `UserManagement` already has Inertia list/create/edit pages, but its API role values and frontend role labels are inconsistent.
- The shared `VillageLayout` uses the old green/cream palette, has no theme toggle or responsive collapse, and its dashboard navigation must be aligned with real role-specific routes.
- EventVillage route/page links use inconsistent singular and plural paths. Use named route URLs consistently.

## Routes and page responsibilities

### Shared authenticated shell

- Use the shared Village layout for all Phase 4 pages, with the approved light/dark theme tokens and persistent theme preference used by public pages.
- Render compact, role-appropriate navigation; do not show admin-only destinations to organizers or attendees.
- Keep navigation responsive and keyboard accessible. Use the existing project's interaction standards: action-linked pressed confirmation, in-place expansion, crossfading state icons, and reduced-motion support.
- Provide role-aware dashboard entry routes for attendees, organizers, and admins. `/organizer` and `/admin` must be real authenticated destinations; route names and sidebar links must agree.

### Attendee ticketing

- `/profile` presents persisted tickets and transactions for the authenticated user, with clear empty states.
- `/checkout/{ticketId}` displays the selected core ticket, quantity, payment method, and server-calculated total. A checkout request buys one ticket type per transaction.
- `/checkout/{ticketId}` POST validates input through a Form Request and uses the authenticated user as the purchaser; never accept a client-supplied user ID.
- `/invoice/{id}` displays the persisted transaction and payment details only after checking transaction ownership; return 403 for another user's transaction.
- Successful checkout creates the transaction, detail, payment, and issued ticket records atomically. Free purchases are immediately successful/active; paid purchases remain pending, matching the API behavior.
- A web checkout and API checkout must call the same domain operation so stock locking, purchase eligibility, and record creation cannot drift.

### Organizer dashboard

- Provide database-backed dashboard metrics for the organizer's active event memberships.
- Provide event list/create/edit/delete pages/actions with existing Form Request validation, pending publication status, uploaded image handling, and replacement/deletion from `Storage::disk('public')`.
- Provide pages for payments, ticket types (read-only in this phase), reports, and team membership using the existing ownership-scoped domain behavior.
- Every resource mutation must resolve the event through the organizer's active membership; return 403 for a non-owned event or team member.
- Admin roles retain the existing API behavior: they may use organizer operations across all events. Non-admin organizers remain limited to their active memberships.
- Ticket-type management is intentionally read-only until its workflow is separately approved.

### Admin dashboard and UserManagement

- Provide real aggregate statistics from database records; do not invent metrics.
- Provide event verification with the existing pending/approve/reject semantics and recorded verification audit data.
- Integrate user management, transactions, CCTV, geo statistics, and pending FAQ review/answers using the existing domain records and validation.
- Preserve self-delete and self-demotion protections in UserManagement.
- Normalize backend role enum values into a single typed frontend representation so admin/user badges and role filters work consistently.

### EventVillage module

- Keep the current independent `event_villages` table and its CRUD behavior; do not imply these records are purchasable through core checkout.
- Keep authenticated read access for the current supported roles and restrict create/update/delete routes to `ADMIN_BG` and `ADMIN_SYSTEM`.
- Preserve file upload, replacement, and deletion behavior, including deletion of old public-disk files.
- Use named route URLs and plural `/event-villages` paths consistently in page requests and navigation.

## Validation and authorization

- All write routes, including payload-free deletes, use Form Requests and consume only `$request->validated()`; delete requests may have empty validation rules while authorizing the target resource.
- Apply role middleware on route groups and repeat resource-level authorization where data is owned: Admin-only management, organizer event/team ownership, and attendee transaction ownership.
- Invalid input returns standard validation errors; unauthorized ownership access returns 403; missing records return 404.
- Preserve the existing REST API contracts. Refactoring checkout into a shared action must not change its request/response shape or API status behavior.
- Surface storage failures rather than returning success-shaped responses; preserve existing file cleanup semantics.

## Visual and interaction constraints

- Use the approved light/dark palette and Instrument Sans/Inter already available in the project.
- Avoid generic card grids, decorative metrics, unsupported statistics, repeated uppercase eyebrows, and idle animation.
- Give primary purchase, submit, and verification controls comfortable hit areas; visually distinguish destructive actions.
- Include explicit loading, empty, validation, and error states. Keep action feedback immediate and motion below the project's reduced-motion requirements.

## Constraints and implementation calls

- Use Laravel 13, React 19, TypeScript, Inertia, Tailwind CSS v4, and existing Laravel Form Request/storage conventions.
- Keep Laravel web session auth for browser pages and Sanctum for API clients; do not enable stateful API middleware as part of this phase.
- Reuse existing models and API domain behavior rather than creating duplicate transaction or event schemas.
- Keep the current EventVillage data separate from core events/tickets. No migration or backfill is required.
- Make changes only for Phase 4 and stop before Phase 5.

## Verification

- Add failing Feature Tests before implementation for role-gated dashboard pages, attendee persisted checkout/profile/invoice behavior, transaction ownership, organizer ownership, admin EventVillage write access, and any route/path corrections.
- Run focused tests red before implementation and green after it, then run the full Laravel suite.
- Run PHP formatting, TypeScript, and production frontend build checks.
- Verify desktop and mobile layouts in both themes, role-appropriate navigation, empty/error states, checkout validation, and keyboard/reduced-motion behavior.
- Confirm existing API checkout and Admin/Organizer API tests still pass after sharing the checkout action.
