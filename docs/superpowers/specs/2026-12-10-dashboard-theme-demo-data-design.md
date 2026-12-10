# Theme Consistency and Demo Data Expansion

## Intent

Restore the missing web experience while keeping the new dual-mode design: `/` becomes a full-screen welcome splash, `/home` becomes the complete event-discovery home, public pages share a footer, and all user-facing areas receive enough linked demo data to explore.

## User Goals

- A separate welcome screen at `/` and a full-bleed, database-driven Home page at `/home`.
- A shared footer on `/home`, `/events`, `/events/{id}`, `/map`, `/faq`, and `/role`.
- Interactive location selection on `/map`, answered FAQ accordion plus submission form, and clear role-choice cards.
- Consistent, readable text and surfaces across public pages, Admin, Organizer, UserManagement, Ticketing, and EventVillage in both themes.
- Dense enough demo content to make dashboards, tables, pagination, event pages, and attendee profiles visibly populated.
- Seeded records must connect through real model relationships so dashboard numbers come from persisted records.

## Approaches

1. **Targeted patch:** fix only the clearly outdated EventVillage and UserManagement styles and add a smaller dataset for the primary pages. This is fastest but could leave other legacy surfaces inconsistent.
2. **Comprehensive audit — selected:** audit every Inertia page and shared component, replace legacy hard-coded palette values with the existing theme tokens, then expand deterministic relational seed data across the existing domains. This matches the request to cover all major areas without introducing new visual systems or changing application behavior.
3. **Full page redesign:** replace layouts and component patterns throughout the application while adding a much larger dataset. This has the highest cost and risks moving away from the supplied visual reference.

The user selected the comprehensive audit approach and then supplied the detailed mandatory scope above. That explicit specification is the approved design for implementation.

## Design and Implementation

### Visual consistency

- Keep the existing light and dark theme variables in `resources/css/app.css` as the palette source for React/Inertia pages; inspect and align the separate legacy Blade stylesheet if any of its pages remain served.
- Use the supplied public screenshots as the dark-theme reference: dark brown surfaces, orange accents, readable warm text, and subtle borders.
- Audit all rendered pages and shared components for hard-coded green/cream/white/gray colors that override the theme. Replace them with semantic `background`, `surface`, `elevated`, `border`, `accent`, `text`, and `muted` classes.
- Specifically include EventVillage, UserManagement, the shared confirmation dialog and alert, and any status indicators that conflict with dark surfaces.
- Preserve existing role/access rules and light mode. Keep destructive actions visually distinct; do not make status colors depend on green text over brown backgrounds.
- Organizer dashboard already uses semantic theme tokens; adjust it only if the full audit finds an actual contrast defect.
- Serve a full-viewport `/` splash with `/assets/desa_splash.jpg`, a directional dark scrim, the requested exact copy, `/home` primary action, and `/login` link; do not add invented stats or an eyebrow pill.
- Make `/home` the full-bleed hero plus category strip, four-column desktop upcoming-event cards, schedule, real ratings/feedback, and organizer CTA. Categories come from `event_categories`; cards use database event/category/location/ticket data.
- Add the requested `Footer` to each specified public page. `/map` presents an embedded map centered from the selected `lokasi_pin` coordinates and a selectable list of locations/events. `/faq` keeps the authenticated question submission flow; `/role` links to existing role-specific auth flows.
- Keep `/` and `/home` as distinct named routes; adjust existing controller redirects and auth redirects consistently.

### Visual direction

- **Color:** dark ground `#191411`, dark surface `#25211F`, elevated surface `#2E2825`, accent `#C85C00`, warm text `#F0E8E0`; light ground `#F4F5F7`, white surface `#FFFFFF`, and ink `#1A1714`. Keep the existing muted/border tokens.
- **Type:** use the existing Inter/Instrument Sans family for headings, body copy, and controls; do not introduce serif display styles.
- **Layout:** the splash is a single cinematic image with a centered welcome message; Home returns to an editorial event-discovery rhythm rather than a dashboard/card grid.

```text
SPLASH (/)
┌──────────────────────────────────────┐
│      desa_splash.jpg + dark scrim    │
│                                      │
│             The Village              │
│       tagline + short description   │
│     [ Mulai Jelajahi ]  Masuk       │
└──────────────────────────────────────┘

HOME (/home)
┌──────── transparent navbar over hero ────────┐
│ hero image + search / event discovery         │
├ category icons, horizontal on small screens ─┤
│ upcoming events: 4 columns desktop, 1 mobile  │
├ schedule: compact chronological list ─────────┤
│ real ratings summary + participant feedback  │
├ organizer invitation ─────────────────────────┤
│ shared footer ────────────────────────────────┘
```

- **Principles:** local event imagery is the memorable element; use orange for focus and actions, not green-on-brown status text. Keep list content open and scannable, use cards only where event imagery or a choice needs containment, and make category browsing work by both click and keyboard.
- **Critique against the brief:** the visual center remains the village-event photography and real schedule; no decorative metrics, hero pills, universal card grids, cream palette, serif/italic headline, or repeated section eyebrows. The splash and Home have distinct jobs and routes, rather than duplicating the current homepage.

### Demo data

- Extend the existing main demo seeder and populate the existing empty EventVillage module seeder; do not add or alter database tables.
- Seed at least 8 future, public, `PUBLISHED` core events, each with a distinct locally available poster image; seed categories including the names in the user brief, multiple locations, and both free and paid tickets.
- Retain the proposed balanced demo scale: 8 villages, 10 event categories, 12 locations, 30 core events with published and pending review states, 60 ticket types, 20 attendee accounts plus the existing demo accounts, and about 50 linked transactions.
- Add at least 20 FAQs (including at least 5 answered), 20 EventVillage records, and related organizer memberships, payments, products, issued tickets, reports/CCTV, ratings, feedback, phones, and wallet rows where those tables support them.
- Ensure the fixed demo attendee has enough purchases and issued tickets to exercise profile and invoice views; ensure the fixed organizer owns enough events and activity to exercise dashboard and paginated pages.
- Seed at least 20 rating/feedback pairs across events and users. Keep each home-page average and report derived from persisted rows rather than hard-coded display values.
- Use deterministic dates, stable record keys, and idempotent upserts so rerunning `db:seed` does not duplicate records. EventVillage has no foreign keys or unique business key; use stable names and an explicit idempotent lookup there.
- Do not wipe existing local data. Database reset commands are not part of this implementation.

## Non-goals and Anti-goals

- No schema changes, new product workflows, API contract changes, authentication changes, or permission changes.
- Do not replace the supplied visual identity, add a third theme, or introduce a separate palette for Organizer/Admin.
- Do not use fabricated front-end counters; demo metrics must be backed by the seeded records.
- Do not add images from external sources; retain the app's local image/fallback behavior.

## Verification

- Add focused tests for `/`/`/home` routing, homepage data/sections, Footer coverage, selected-map coordinates, and seed minimums/relationship integrity/idempotent reruns.
- Run the full Laravel suite, Pint, TypeScript, production build, and `git diff --check`.
- Inspect Splash/Home/catalog, map, FAQ, role, profile, Organizer/Admin, and EventVillage at desktop and mobile widths in both themes; confirm read/write affordances remain role-correct.
- Stop after this revision's verification; do not begin unrelated Phase 5 work.

## Builder Decisions

- The user specified eight published core events as a minimum; the larger counts above are the selected comprehensive-audit proposal and can be adjusted for current schema constraints.
- Keep the existing named demo accounts and password unchanged.
