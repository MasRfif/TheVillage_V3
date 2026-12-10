# Phase 3: Theme System and Public/Auth Inertia Pages

## Intent

Replace the public and authentication Blade screens with React/Inertia pages while giving The Village a consistent, persistent light/dark theme. The event-discovery landing page should put local events first and use the provided village photo as a full-bleed introduction.

## Goals

- Implement the dual-mode theme with a light first-visit default, persisted user choice, and pre-paint initialization to avoid a theme flash.
- Convert the public/auth screens to Inertia: `/`, `/role`, `/home`, `/events`, `/events/{id}`, `/faq`, `/map`, `/login`, and `/register`.
- Make `/` the event-discovery landing; preserve `/home` as an alias to the same experience.
- Preserve Laravel session authentication and existing named web routes; keep Sanctum for API clients.
- Use Phase 1 domain data for event, category, location, ratings, FAQ, and map content. Remove fake metrics and do not invent content presented as database facts.
- Retain responsive behavior, keyboard access, readable contrast, and reduced-motion support.

## Non-goals

- Convert profile, checkout, or invoice pages; those remain for the later ticketing phase.
- Build dashboards, HMVC modules, or new API endpoints.
- Replace session authentication with browser-managed Sanctum tokens.
- Delete the old Blade page templates in this phase; their cleanup can be considered during final legacy cleanup.

## Anti-goals

- No invented statistics, demo-password callouts, decorative section numbering, generic three-icon feature rows, pill above the main heading, repeated arrow buttons, or blanket card wrappers.
- No cream/beige theme, blurred radial glow, idle pulsing, repeated section fade-ins, decorative grain, or `Instrument Serif`.
- Do not duplicate the discovery landing as two independent pages at `/` and `/home`.

## Approaches considered

1. **Laravel session auth with Inertia pages and server-loaded props. (Selected.)** Convert the existing web controllers to return Inertia responses and use Phase 1 Eloquent models for page data. This aligns with the existing session middleware and named routes, avoids browser token storage, and leaves the REST API available to other clients.
2. **React pages that authenticate and fetch through the REST API.** This reuses the new API but would introduce a separate browser token lifecycle alongside current session-authenticated web routes.
3. **Keep the Blade pages and embed React widgets.** This would retain duplicate legacy UI and would not satisfy the requested Inertia page conversion.

### Visual direction considered

- **Event-led discovery (selected):** lead with the village photograph, headline, and search, then move directly into event imagery and the nearest-event schedule. This supports browsing by event and keeps the map available as its own destination.
- **Place-led discovery:** lead with the map and location pins, then list nearby events. This would make geography the primary navigation model and duplicate the dedicated map page's role.

The selected event-led page uses an edge-to-edge hero at least 85vh tall, overlaid by the transparent navbar, followed by full-image event tiles and the schedule.

## Design

### Routes and page responsibilities

- `/` renders the event-led discovery page.
- `/home` remains a compatibility alias to `/`.
- `/role` explains the user and organizer registration paths.
- `/events` supports search and category/city filters using real event data.
- `/events/{id}` presents the selected public event and its relevant details.
- `/faq` displays answered FAQs and accepts a question through the existing web route, persisting it in the `faq` table for Admin review.
- `/map` presents published events and their actual locations from `LokasiPin` coordinates and addresses.
- `/login` and `/register` use Laravel session authentication. Registration preserves the existing user/organizer role selection and field validation.
- Successful organizer login or registration returns to the discovery landing until the organizer dashboard is implemented in a later phase.
- Profile, checkout, and invoice behavior is unchanged in this phase.

Current `PageController` queries the legacy `Acara`, `Kategori`, and `Testimoni` models against tables replaced in Phase 1. Replace those reads with the Phase 1 event-domain models and pass concise typed props to Inertia. Do not have a controller call the application's own REST API.

Use Form Requests for login, registration, and FAQ writes, and use only validated request data. Persist FAQ questions in the `faq` table so they appear in the existing Admin pending-FAQ workflow. Preserve the current web behavior that requires a signed-in user to submit a question, as well as field-level validation feedback and redirect/flash behavior through Inertia.

### Discovery landing and shared navigation

- Use `public/assets/desa_splash.jpg` as the full-bleed hero background, with a featured event image as an optional fallback when the hero is repurposed for an event context.
- The hero begins at the top edge and is at least 85vh tall. The transparent navbar overlays it with white text and a subtle white border. On scroll, it transitions to the active theme's solid surface.
- Apply a directional dark scrim over the image so the large “Temukan Kegiatan di Desamu” heading, short subtitle, and search form remain legible in both theme modes.
- Keep the hero content left-aligned and the search hit area generous. Do not place an eyebrow pill or decorative statistic above the heading.
- Below the hero, show database-backed event tiles as full-image editorial cards with title and location at the bottom. Use four columns on desktop, two at medium widths, and one on narrow screens.
- Follow the cards with a compact nearest-events schedule sorted by event start time. Use explicit empty states when the database has no matching events.
- The event list, event detail, FAQ, and map pages share the same header and theme controls without repeating the hero treatment.
- Discovery queries only expose events marked `PUBLISHED` and `PUBLIC`; map pins and schedules must follow the same public visibility rules.
- Event detail may show a rating average and count derived from actual `Rating` rows; do not generate testimonial text because the current rating schema has no review-text field.

### Theme and visual system

- Light mode is the default when there is no stored preference. Persist an explicit choice in `localStorage` and apply it before the first paint from the Inertia root view.
- Keep the approved light palette: background `#F4F5F7`, surface `#FFFFFF`, elevated surface `#EAECEF`, border `rgba(26, 23, 20, 0.12)`, accent `#C85C00` with hover `#A84B00`, text `#1A1714`, and muted text `#6B7280`.
- Keep the approved dark palette: background `#191411`, surface `#25211F`, elevated surface `#2E2825`, border `rgba(200, 92, 0, 0.18)`, accent `#C85C00` with hover `#E06A00`, text `#F0E8E0`, and muted text `#A89888`.
- Use Instrument Sans, already configured in the project, for the interface. Do not add a font dependency or use Instrument Serif.
- Use the theme accent sparingly; the village photograph and event imagery provide the visual character.

### Interaction and accessibility

- The navbar changes surface based on scroll position, not a looping animation.
- Theme and menu icon changes use a brief opacity/blur crossfade. Clickable controls give a short pressed/pulse confirmation only after interaction.
- Event media uses a restrained mask/clip-path reveal; respect `prefers-reduced-motion`.
- Preserve visible keyboard focus, semantic headings/landmarks, labeled inputs, and sufficient contrast. Keep mobile navigation compact and provide accessible hit areas.
- Keep transitions short and action-linked; avoid motion on every section or card.

## Constraints and implementation calls

- Use React 19, TypeScript, Inertia, Tailwind CSS v4, and Lucide icons already in the repository; do not introduce Axios, Redux, or another UI framework.
- Existing Laravel session auth remains authoritative for web pages. Do not put Sanctum bearer tokens in browser storage.
- The initial theme fallback is Light because the workspace defines `:root` as Light. User selection persists across page visits.
- Keep `/home` as a route alias to avoid breaking existing internal links while establishing `/` as the sole discovery landing.
- Implement `/home` as a redirect to `/` so there is one canonical discovery page.
- Until the organizer dashboard route is added, redirect organizer web-auth success to the discovery landing rather than an unavailable route.
- Leave obsolete Blade templates in place but unused until the later cleanup phase.

## Verification

- Add focused Laravel Feature Tests for Inertia page responses, route alias behavior, database-backed props, session login/registration, validation errors, and FAQ writes.
- Run the full Laravel test suite, PHP formatting checks, and frontend production build/type check.
- Manually inspect the landing at desktop and mobile widths in both themes, including navbar state at the top and after scrolling, image fallback, no-results state, keyboard focus, and reduced motion.
