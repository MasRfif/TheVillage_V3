# Phase 1: Foundation and Sanctum Design

## Intent

Replace the prototype schema with the complete Village domain foundation so later API and Inertia phases can use one relational model. Keep the existing HMVC `event_villages` table and retain Laravel 13.

## Goals

- Add the 27 application-domain tables specified in the master refactor request, with ordered migrations, foreign keys, appropriate cascading/null-on-delete behavior, and Eloquent relationships.
- Extend the existing `users` table and `User` model without changing the existing `UserRole` values.
- Install Sanctum and configure API route loading, API-aware role denials, and CORS.
- Replace legacy seed data with Indonesian-locale sample records and the four requested demo accounts.
- Verify a clean seeded database with `php artisan migrate:fresh --seed` against the user's authorized local MySQL database.

## Non-goals

- Implement REST API endpoints, public/auth pages, dashboard modules, theme UI, or feature tests beyond what is necessary to validate this phase.
- Remove `event_villages`.
- Preserve the disposable legacy demo rows or migrate them into the new schema.

## Approaches considered

1. **Keep the legacy schema alongside the new schema.** This would ease a gradual cutover, but the user explicitly authorized replacing/removing the legacy migrations and asked for a clean schema.
2. **Replace the legacy schema in place and keep `event_villages`. (Selected.)** This avoids the `tiket` name collision, yields one clean domain schema, and follows the user's instruction. Local MySQL data is explicitly disposable.
3. **Convert the existing tables in-place with data-preserving migrations.** This adds migration and mapping complexity for demo data the user has said can be discarded.

## Design

- Keep the existing `event_villages` migration and Laravel framework tables.
- Replace the old `acara`, `kategori`, `tiket`, and `testimoni` schema/seeders with the new tables: `desa`, `users`, `user_phones`, `lokasi_pin`, `event_categories`, `events`, `event_images`, `auto_validation_rules`, `event_verifications`, `cctv`, `statistik`, `laporan_event`, `organizer_profiles`, `event_organizers`, `kategori_tiket`, `tiket`, `produk_event`, `transaksi`, `detail_transaksi`, `tiket_user`, `payment_methods`, `payments`, `dompet`, `wallet_transactions`, `faq`, `feedback`, and `ratings`.
- Use `UserRole`'s existing backed values for the `users.role` column. Keep `users.id_desa` nullable; use a nullable desa reference for user profiles and a required desa reference for events.
- Add conventional primary keys and timestamps, required fields and defaults from the supplied schema, and explicit foreign-key delete behavior: dependent records cascade; optional references such as user desa and verifier/rule references become null where retaining the child record is useful.
- Add Eloquent models and typed relationships for the new domain, extending the existing `User` model with Sanctum's token trait and its new relations.
- Seed reproducible Indonesian sample data in FK order, including all requested domain examples and demo accounts (`user@village.test`, `organizer@village.test`, `admin@village.test`, `system@village.test`). Keep credentials suitable for local demo use and make them identical across seed runs.
- Register `routes/api.php`, keep the existing `role` alias, make role middleware return JSON for JSON/API requests, and configure CORS from environment values without broadening allowed origins by default.
- Do not alter unrelated untracked `.github/` content.

## Transitional behavior

Existing public controllers and Blade-era models currently read the legacy tables. Because their refactor is scheduled for later phases, routes that still query those tables can be temporarily incompatible after this phase's database reset. The compatibility table used by the existing EventVillage module remains intact.

## Remaining implementation choices

Use Laravel conventions for field types, indexes, and model relationship names where the supplied list does not specify them. Do not invent extra domain entities or endpoint behavior in this phase.
