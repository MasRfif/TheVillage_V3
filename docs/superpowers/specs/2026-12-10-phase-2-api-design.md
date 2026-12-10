# Phase 2: REST API Design

## Intent

Provide the API parity specified for The Village using the Phase 1 schema and Sanctum, without starting the later Inertia pages or dashboard-module work.

## Goals

- Implement `/api/auth/*`, public discovery/FAQ, authenticated user/profile/checkout, Admin, and Organizer API routes from the master specification.
- Validate every submitted payload with a domain-specific Form Request and use only `$request->validated()` for request data.
- Use Sanctum bearer tokens for API authentication, consistent JSON response envelopes, and the specified 200/201/401/403/404/409/422 outcomes.
- Enforce administrator/organizer role checks, self-demote/self-delete protections, and ownership checks in controllers.
- Make checkout atomic and prevent overselling while creating its transaction, detail, payment, and ticket-user rows.
- Add focused Feature Tests for auth/token lifecycle, authorization, ownership, validation, and checkout.

## Non-goals

- Build React pages, dashboard views, HMVC modules, or API-specific business features not named in the master specification.
- Change existing web routes or make the legacy public pages compatible with the new schema in this phase.
- Add Axios, Redux, GraphQL, or another client/server framework.

## Approaches considered

1. **Central `routes/api.php` with domain-grouped controllers and requests. (Selected.)** This is the least moving parts and directly matches one of the specified options; the repository currently has no API module route structure.
2. **Central public/auth/user routes plus module-local Admin/Organizer routes.** This is more HMVC-oriented, but requires module route registration and new module structures before their scheduled Phase 4 work.

## Design

- Keep the API route definitions in `routes/api.php`; use `App\Http\Controllers\Api` controllers grouped by Auth, Public, User, Admin, and Organizer, with matching `App\Http\Requests\Api` sub-namespaces.
- Keep the existing Sanctum `/api/user` scaffold route for compatibility with the Phase 1 token setup while adding the specified `/api/auth/me` endpoint.
- Auth routes are `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, and `GET /auth/me`.
- Public routes are `GET /events`, `GET /events/{id}`, `GET /categories`, `GET /cities`, `GET /locations`, `GET /testimonials`, `GET /payment-methods`, `GET /faq`, and `POST /faq-submit`.
- Auth endpoints register with a forced `USER` role, issue a Sanctum token on login, revoke only the current token on logout, and return the authenticated user from `/me`.
- Authenticated user routes are `GET /profile`, `GET /my-tickets`, `GET /my-transactions`, `GET /my-transactions/{id}`, and `POST /checkout`. Responses return only the current user's profile, tickets, and transactions. A transaction belonging to a different user returns 403.
- Checkout accepts one ticket type per request with `ticket_id`, `jumlah`, and `payment_method_id`, matching the existing `/checkout/{ticketId}` web flow. Lock the ticket row inside `DB::transaction()`, return 409 when stock is insufficient, decrement stock once, then create the transaction, detail, payment, and ticket-user record.
- Admin routes use `auth:sanctum` plus `role:admin`: dashboard stats, event/pending-event lists, event verification, user list/create/update/delete, transactions, CCTV, geographic stats, pending FAQs, and FAQ answer.
- Organizer routes use `auth:sanctum` plus `role:PENYELENGGARA,ADMIN_BG,ADMIN_SYSTEM`: dashboard stats, event list/create/update/delete, payments, tickets, reports, and team list/create/update/delete. Verify event and team-member ownership in the controller before writes.
- Successful JSON responses use a `data` key. Creates return 201; reads/updates/deletes return 200. Laravel Form Request failures remain 422; absent resources return 404; forbidden access returns 403; authentication failures return 401. Duplicate registration may return 422.
- Organizer event create/update requests validate the supplied schema fields and optional `image` uploads (`image|mimes:jpg,jpeg,png,webp|max:2048`), save paths on the public disk, and delete replaced/removed files on update/delete.
- Use the Phase 1 models and fields, conventional pagination, and database transactions where several related records must change atomically. Do not add a generic service abstraction for one-off controller logic.

## Remaining implementation choices

Use concise resource shapes derived from the Eloquent models, paginate collection endpoints with a bounded `per_page`, and select status/field validation from the Phase 1 schema. Preserve current role enum values and avoid adding statuses or columns beyond the approved schema.
