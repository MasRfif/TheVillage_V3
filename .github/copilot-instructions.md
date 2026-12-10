# Copilot Workspace Rules — The Village V3

## 1. Engineering & Stack Guardrails (PABW)
- Backend: PHP >= 8.3, Laravel 13, MySQL, HMVC (`nwidart/laravel-modules`), Laravel Sanctum REST API.
- Frontend: Inertia.js (`@inertiajs/react`), React 19 TypeScript (`.tsx`), Tailwind CSS v4, `lucide-react`, native `fetch()`.
- Jangan pasang Redux, Axios, Livewire, GraphQL, atau Spatie Permission.
- Semua endpoint tulis wajib pakai Form Request (`$request->validated()`), ownership check (`403`), dan hapus file lama via `Storage::disk('public')->delete($path)` saat update/delete.
- Komentar kode hanya untuk menjelaskan rationale/keputusan penting (tanpa komentar line-by-line). Dilarang memakai emoji di kode maupun UI.

## 2. UI/UX & Interaction Standards (The Village)
Terapkan di semua halaman React (Publik, Auth, User, Organizer, Admin):
1. **Pulse to Confirm:** Berikan pulse scale/opacity singkat pada elemen yang diklik sebagai konfirmasi aksi (simpan, salin kode tiket, toggle tema, submit). Dilarang memakai pulse idle yang berulang.
2. **Expand the Same Element:** Gunakan transisi ekspansi/morph in-place saat tombol/item membuka form, detail tiket, atau modal (misal modal CRUD EventVillage & Checkout).
3. **Crossfade Icons with Blur:** Saat ikon berganti state (misal `Sun` <-> `Moon` pada ThemeToggle, menu <-> close, copy <-> check), gunakan crossfade opacity cepat dengan subtle `filter: blur(...)`.
4. **Rubber-Band Past the Edge:** Terapkan feel elastis/spring pada batas scroll, drawer, atau carousel.
5. **Reveal with Masks:** Gunakan `clip-path` / mask reveal untuk media event dan container utama, bukan generic opacity fade.
6. **Stage the Focus:** Arahkan fokus lewat kontras, hierarki, spacing, dan dimming halus saat modal/drawer aktif.
7. **Fitts's Law:** Beri hit area nyaman pada tombol utama (beli tiket, submit, verifikasi); pisahkan dan bedakan aksi destruktif (hapus user/event) secara visual.
8. **Hick's Law:** Jaga navbar dan sidebar tetap ringkas; gunakan progressive disclosure untuk filter lanjutan.
9. **Doherty Threshold:** Jaga respons interaksi terasa di bawah 400ms dengan pressed state instan, optimistic UI, dan skeleton ringan saat fetch data AJAX/API.

## 3. Dual-Mode Theme System (Dark & Light)
- Dark Mode (`.dark`, default visual S2): Background `#191411`, Surface `#25211F`, Elevated `#2E2825`, Border `rgba(200, 92, 0, 0.18)`, Accent `#C85C00` (hover `#E06A00`), Text `#F0E8E0`, Muted `#A89888`.
- Light Mode (default `:root`, selaras dengan panel admin S2): Background `#F4F5F7`, Surface `#FFFFFF`, Elevated `#EAECEF`, Border `rgba(26, 23, 20, 0.12)`, Accent `#C85C00` (hover `#A84B00`), Text `#1A1714`, Muted `#6B7280`.
- Font: Gunakan `Inter` / `Instrument Sans`.

## 4. Strict Anti-AI-Slop Blacklist
Dilarang menghasilkan pola berikut di seluruh komponen React maupun copywriting:
- **Layout:** Tidak membungkus semua konten ke dalam card ber-border; tidak memakai 3 icon card sejajar; tidak menaruh pill/badge di atas `H1` hero; tidak memakai nomor dekoratif pada section (`01 / ...`); tidak memakai colored left border pada card/callout; tidak menaruh ikon panah (`ArrowRight`/`ChevronRight`) di setiap tombol; tidak mengobral uppercase eyebrow di setiap heading.
- **Visual & Motion:** Tidak memakai `Instrument Serif`; tidak memakai background cream/beige generik; tidak memakai blurry radial glow di belakang hero; tidak memakai pulsing green dot; tidak memakai ikon sparkle (`✨`/`Sparkles`); tidak memakai scroll-triggered `opacity: 0 -> 1` pada setiap section; tidak memakai efek dithering/grain dekoratif.
- **Copywriting:** Tidak memiringkan satu kata di headline; tidak memakai middle dots (`·`) pemisah kata; tidak memakai kata "quiet" atau "real" sebagai filler; tidak mengarang statistik palsu (gunakan data asli dari database `statistik`/`events`/`transaksi`); tidak memakai kalimat marketing patah-patah dua kata.

## 5. Pre-Output Check
Sebelum mengembalikan kode UI atau copywriting, audit ulang terhadap Bagian 2, 3, dan 4, lalu hapus pola yang melanggar.