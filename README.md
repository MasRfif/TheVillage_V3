<div align="center">

<img
  width="100%"
  src="https://capsule-render.vercel.app/api?type=waving&color=0:603D24,50:E2DDCA,100:FBFBFE&height=230&section=header&text=THE%20VILLAGE&fontSize=54&fontColor=603D24&fontFamily=Merriweather&fontAlignY=36&desc=Satu%20Desa,%20Ribuan%20Cerita%20%E2%80%94%20Sistem%20Informasi%20Acara%20Desa&descSize=18&descAlignY=58&animation=fadeIn"
  alt="The Village Banner"
/>

<p>
  <strong>The Village</strong> adalah platform digital yang memudahkan warga, penyelenggara, dan pengurus desa untuk menemukan, mempublikasikan, dan mengelola berbagai kegiatan desa dalam satu tempat.
</p>

<p>
  <a href="https://thevillage-v3.onrender.com">
    <img src="https://img.shields.io/badge/Buka%20Website%20Live-C85C00?style=for-the-badge&logo=googlechrome&logoColor=FFFFFF" alt="Buka Website Live"/>
  </a>
  <a href="https://thevillage-v3.onrender.com/api">
    <img src="https://img.shields.io/badge/Cek%20REST%20API%20Publik-603D24?style=for-the-badge&logo=postman&logoColor=FFFFFF" alt="Cek API Publik"/>
  </a>
  <a href="#coba-langsung-akun-demo">
    <img src="https://img.shields.io/badge/Akun%20Demo-35301D?style=for-the-badge&logo=keycdn&logoColor=FFFFFF" alt="Akun Demo"/>
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=FFFFFF" alt="Laravel 13"/>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19"/>
  <img src="https://img.shields.io/badge/Inertia.js-SPA-9553E9?style=flat-square&logo=inertia&logoColor=FFFFFF" alt="Inertia.js"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=FFFFFF" alt="Tailwind v4"/>
  <img src="https://img.shields.io/badge/Hosted%20on-Render%20%2B%20TiDB%20Cloud-16A34A?style=flat-square" alt="Render & TiDB Cloud"/>
</p>

</div>

---

## Apa Itu The Village?

Di banyak desa, informasi kegiatan seperti festival budaya, bazar UMKM, pengajian, lomba 17 Agustus, hingga kerja bakti sering kali tersebar di banyak grup pesan atau hanya dipasang di papan pengumuman. Akibatnya, warga mudah ketinggalan jadwal dan panitia kesulitan mendata peserta maupun tiket.

**The Village** hadir sebagai jembatan informasi desa yang rapi dan mudah digunakan dari HP maupun komputer. Warga cukup membuka satu website untuk melihat jadwal acara terdekat, lokasi di peta, hingga memesan tiket digital (E-Ticket) secara langsung.

> [!NOTE]
> Proyek ini dikembangkan sebagai **Tugas Besar Mata Kuliah Pemrograman Aplikasi Berbasis Web (PABW)** oleh **Tim TeraKota (Kelompok 3)**, Program Studi D4 Sistem Informasi Kota Cerdas, Fakultas Ilmu Terapan, Universitas Telkom.

---

## Apa yang Bisa Dilakukan di The Village?

| Siapa yang Memakai | Manfaat & Fitur Utama |
|---|---|
| **Warga & Pengunjung** | Mencari acara berdasarkan kategori atau wilayah, melihat titik lokasi di peta interaktif, membaca FAQ, memesan tiket gratis maupun berbayar, serta mendapatkan **E-Ticket resmi dengan QR Code** yang siap dicetak. |
| **Penyelenggara Acara** | Membuat dan mengelola halaman acara desa, mengatur jenis dan kuota tiket, memantau laporan penjualan & pengunjung, serta mengundang anggota tim/staf untuk membantu operasional acara. |
| **Admin Desa** | Memverifikasi acara baru sebelum tayang ke publik, mengelola akun pengguna, memantau transaksi dan statistik wilayah desa, melihat pantauan CCTV, serta menjawab pertanyaan warga di halaman FAQ. |

### Pengalaman Penggunaan yang Nyaman
- **Tampilan Responsif:** Nyaman dibuka di layar ponsel maupun laptop.
- **Mode Terang & Mode Gelap:** Dilengkapi tombol pergantian tema yang halus agar tetap nyaman di mata saat siang maupun malam.
- **Aman dari Salah Klik:** Aksi penting seperti menghapus data dilengkapi tombol konfirmasi tahan (*hold-to-confirm*) dan notifikasi instan di layar.

---

## Coba Langsung (Akun Demo)

Aplikasi sudah aktif secara online dan bisa langsung dicoba tanpa perlu instalasi apa pun di:  
**https://thevillage-v3.onrender.com**

*(Catatan: Karena menggunakan layanan cloud gratis, akses pertama setelah website lama tidak dibuka membutuhkan waktu sekitar 30–60 detik untuk menyalakan server.)*

Gunakan akun berikut untuk mencoba masing-masing peran (password semua akun: **`password`**):

| Peran | Email | Halaman yang Bisa Dicoba |
|---|---|---|
| **Administrator** | `admin@village.test` | Dashboard Admin, Verifikasi Acara, Kelola Pengguna, Transaksi, FAQ, CCTV |
| **Penyelenggara** | `organizer@village.test` | Dashboard Penyelenggara, Buat & Edit Acara, Kelola Tim/Staf, Laporan Keuangan |
| **Warga (Pengguna)** | `user@village.test` | Jelajah Acara, Pesan Tiket, Profil, E-Ticket QR Code, Riwayat Transaksi |

---

## Akses REST API Publik

Selain tampilan website, The Village juga menyediakan **REST API** (terhubung dengan Laravel Sanctum) untuk kebutuhan integrasi aplikasi mobile maupun pengujian melalui Postman.

- **Indeks API Publik:** `https://thevillage-v3.onrender.com/api`
- **Daftar Acara (GET):** `https://thevillage-v3.onrender.com/api/events`
- **Kategori Acara (GET):** `https://thevillage-v3.onrender.com/api/categories`
- **Lokasi Peta (GET):** `https://thevillage-v3.onrender.com/api/locations`
- **Login Token (POST):** `https://thevillage-v3.onrender.com/api/auth/login`

Endpoint administratif (`/api/admin/*`) dan penyelenggara (`/api/organizer/*`) dilindungi autentikasi token serta hak akses peran.

---

## Informasi Teknis (Untuk Pengembang)

<details>
<summary><strong>1. Teknologi & Arsitektur</strong></summary>

- **Backend:** Laravel 13 (PHP 8.4), arsitektur modular HMVC (`AdminPanel`, `EventVillage`, `Organizer`, `Ticketing`, `UserManagement`), Laravel Sanctum.
- **Frontend:** Inertia.js v3, React 19, TypeScript, Tailwind CSS v4, Vite 8, Lucide Icons, serta sistem animasi UX ringan tanpa dependensi tambahan.
- **Database:** MySQL / TiDB Cloud Serverless.
- **Deployment:** Container Docker di Render.com (`Dockerfile` + `docker-entrypoint.sh`).

</details>

<details>
<summary><strong>2. Cara Menjalankan di Komputer Lokal</strong></summary>

**Prasyarat:** PHP 8.2+ (disarankan 8.4), Composer, Node.js 20+, dan MySQL/MariaDB.

```bash
# 1. Clone repositori
git clone [https://github.com/MasRfif/TheVillage_V3.git](https://github.com/MasRfif/TheVillage_V3.git)
cd TheVillage_V3

# 2. Pasang dependensi backend dan frontend
composer install
npm install

# 3. Siapkan file environment
cp .env.example .env
php artisan key:generate
