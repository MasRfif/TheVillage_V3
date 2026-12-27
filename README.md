<div align="center">

<img
  width="100%"
  src="https://capsule-render.vercel.app/api?type=waving&color=0:35301D,35:603D24,75:E2DDCA,100:FBFBFE&height=230&section=header&text=THE%20VILLAGE&fontSize=54&fontColor=FBFBFE&fontFamily=Merriweather&fontAlignY=36&desc=Satu%20Desa,%20Ribuan%20Cerita%20%E2%80%94%20Sistem%20Informasi%20Acara%20Desa%20Pintar&descSize=18&descAlignY=58&animation=fadeIn"
  alt="The Village Banner"
/>

<p>
  <strong>The Village</strong> adalah platform digital terpusat yang memudahkan warga, penyelenggara, dan pengurus desa untuk menemukan, mempublikasikan, memverifikasi, serta mengelola tiket acara desa dalam satu ekosistem.
</p>

<p>
  <a href="https://thevillage-v3.onrender.com">
    <img src="https://img.shields.io/badge/Website-Buka%20Live-C85C00?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Buka Website Live"/>
  </a>
  <a href="https://thevillage-v3.onrender.com/api">
    <img src="https://img.shields.io/badge/REST%20API-Cek%20Publik-603D24?style=for-the-badge&logo=postman&logoColor=white" alt="Cek API Publik"/>
  </a>
  <a href="#coba-langsung-akun-demo">
    <img src="https://img.shields.io/badge/Demo-Akun%20Login-35301D?style=for-the-badge" alt="Akun Demo"/>
  </a>
</p>

<p>
  <img src="https://img.shields.io/badge/Laravel-13-FF2D20?style=flat-square&logo=laravel&logoColor=white" alt="Laravel 13"/>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19"/>
  <img src="https://img.shields.io/badge/Inertia.js-v3-9553E9?style=flat-square&logo=inertia&logoColor=white" alt="Inertia.js"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind v4"/>
  <img src="https://img.shields.io/badge/API-44%20Endpoints-603D24?style=flat-square" alt="44 REST API"/>
  <img src="https://img.shields.io/badge/Hosting-Render-46E3B7?style=flat-square&logo=render&logoColor=black" alt="Render"/>
  <img src="https://img.shields.io/badge/Database-TiDB%20Cloud-16A34A?style=flat-square" alt="TiDB Cloud"/>
</p>

</div>

---

## Daftar Isi

- [Tentang The Village](#tentang-the-village)
- [Arsitektur & Cara Kerja Sistem](#arsitektur--cara-kerja-sistem)
- [Use Case & Pembagian Peran](#use-case--pembagian-peran)
- [Coba Langsung (Akun Demo)](#coba-langsung-akun-demo)
- [Akses REST API Publik](#akses-rest-api-publik)
- [Panduan Instalasi Lokal](#panduan-instalasi-lokal)
- [Tim Pengembang](#tim-pengembang)

---

## Tentang The Village

Di banyak desa, informasi kegiatan seperti festival budaya, bazar UMKM, pengajian, lomba 17 Agustus, hingga kerja bakti masih tersebar di banyak grup pesan atau papan pengumuman fisik. Akibatnya, warga mudah ketinggalan jadwal dan panitia kesulitan mengontrol kuota peserta, pembayaran, maupun validasi tiket.

**The Village** hadir sebagai jembatan informasi desa yang rapi, responsif, dan terintegrasi. Warga cukup membuka satu website dari ponsel maupun komputer untuk melihat jadwal acara, mengecek lokasi di peta, memesan tiket, hingga mengunduh **E-Ticket resmi ber-QR Code**.

> [!NOTE]
> Proyek ini dikembangkan sebagai **Tugas Besar Mata Kuliah Pengembangan Aplikasi Berbasis Web (PABW)** oleh **Tim TeraKota (Kelompok 3)**, Program Studi D4 Sistem Informasi Kota Cerdas, Fakultas Ilmu Terapan, Universitas Telkom.

---

## Arsitektur & Cara Kerja Sistem

The Village dibangun dengan arsitektur **Hybrid Monolith + REST API** menggunakan **Laravel 13 (HMVC 5 Modul)** sebagai backend, **React 19 + Inertia.js v3** untuk antarmuka web modern, serta **Laravel Sanctum** untuk 44 endpoint REST API yang siap terhubung ke aplikasi mobile maupun Postman.

```mermaid
flowchart LR
    subgraph Client[Sisi Pengguna]
        WEB[Browser Web Desktop & Mobile<br/>React 19 + Inertia.js v3 + Tailwind v4]
        API_CLIENT[Klien API / Penguji<br/>Postman / Aplikasi Mobile Flutter]
    end

    subgraph Server[Render.com — Docker Container]
        LARAVEL[Laravel 13 Core & Middleware<br/>CSRF • Session • Sanctum • Role Guard]
        subgraph HMVC[5 Modul HMVC]
            M1[AdminPanel<br/>Verifikasi, CCTV, Geo-Stats]
            M2[Organizer<br/>Acara, Tim Staf, Laporan]
            M3[Ticketing<br/>Checkout, Invoice, QR Code]
            M4[EventVillage & UserManagement<br/>Katalog, Profil, RBAC]
        end
    end

    subgraph Data[Cloud Database]
        TIDB[(TiDB Cloud Serverless<br/>MySQL Compatible TLS)]
    end

    WEB <-->|HTTPS Inertia / JSON| LARAVEL
    API_CLIENT <-->|HTTPS /api/* + Bearer Token| LARAVEL
    LARAVEL --> HMVC
    HMVC <-->|Eloquent ORM / SQL| TIDB
```

### Alur Kerja Singkat
1. **Akses Web (Inertia.js):** Browser meminta halaman ke Laravel. Controller mengambil data dari TiDB Cloud lalu mengirimnya ke komponen React 19 tanpa *full page reload*.
2. **Akses API (Sanctum):** Aplikasi mobile atau Postman mengakses `/api/*`. Endpoint privat memverifikasi `Bearer Token` dan hak akses peran sebelum mengembalikan JSON.
3. **Pengalaman Pengguna (UX & Motion UI):** Dilengkapi mode terang/gelap melingkar (*origin-aware theme switching*), animasi angka statistik, serta tombol tahan (*hold-to-confirm*) untuk mencegah salah hapus data.

---

## Use Case & Pembagian Peran

Sistem melibatkan **4 aktor utama** (3 peran pengguna internal + 1 sistem pembayaran eksternal) yang saling terhubung dalam alur pengelolaan acara desa:

```mermaid
flowchart TB
    W[Warga / User]
    P[Penyelenggara Event]
    A[Admin Desa]
    PG[Sistem Pembayaran<br/>Payment Gateway]

    W --> UC1[Jelajah Acara, Peta & FAQ]
    W --> UC2[Pesan Tiket & Terima E-Ticket QR]
    W --> UC3[Beri Rating & Feedback]

    UC2 -.->|extend: tiket berbayar| PG

    P --> UC4[Ajukan Verifikasi & Buat Acara]
    P --> UC5[Kelola Tim Staf & Validasi QR Tiket]
    P --> UC6[Pantau Keuangan & Laporan]

    A --> UC7[Verifikasi Penyelenggara & Acara]
    A --> UC8[Kelola User, Role & Jawab FAQ]
    A --> UC9[Pantau Geo-Stats & CCTV Desa]

    UC7 -.->|include| AUTO[Aturan Validasi Otomatis]
```

### Ringkasan Fitur per Aktor

| Aktor | Hak Akses & Fitur Utama |
|---|---|
| **Warga (User)** | Registrasi & login, mencari acara (filter kategori/kabupaten), melihat lokasi di peta, memesan tiket gratis/berbayar, menerima **E-Ticket QR Code** siap cetak, melihat histori transaksi, memberi rating/ulasan, dan mengirim pertanyaan FAQ. |
| **Penyelenggara & Staf** | Mengajukan verifikasi profil, membuat & mengelola acara (poster, peta lokasi, kuota tiket), mengundang staf dengan peran adaptif (*Pemilik, Keuangan, Sekretaris, Admin Tiket*), validasi/scan tiket peserta, serta melihat laporan keuangan & pengunjung. |
| **Admin Desa** | Memverifikasi pengajuan penyelenggara & acara (dengan dukungan aturan validasi otomatis), mengelola seluruh user & role, memantau transaksi global, melihat peta statistik geografis (**Geo-Stats**), memantau **CCTV Desa**, serta menjawab pertanyaan FAQ. |

---

## Coba Langsung (Akun Demo)

Aplikasi sudah aktif secara online di:  
**https://thevillage-v3.onrender.com**

> [!IMPORTANT]
> Karena menggunakan layanan cloud paket gratis (*Render Free Tier*), akses pertama setelah server lama tidak digunakan membutuhkan waktu sekitar **30–60 detik** untuk *cold start*.

Gunakan akun berikut untuk pengujian tiap peran (password seluruh akun: **`password`**):

| Peran | Email | Fokus Pengujian |
|---|---|---|
| **Administrator** | `admin@village.test` | Dashboard Admin, Verifikasi Acara, Kelola User, Transaksi, Geo-Stats, CCTV, FAQ |
| **Penyelenggara** | `organizer@village.test` | Dashboard Penyelenggara, Kelola Acara, Tim/Staf, Keuangan, Tiket & Peserta |
| **Warga (User)** | `user@village.test` | Beranda, Katalog Acara, Checkout Tiket, Invoice & E-Ticket QR Code, Profil |

---

## Akses REST API Publik

The Village menyediakan indeks REST API publik yang aman untuk langsung diuji melalui browser maupun Postman:

| Method | Endpoint | Keterangan |
|---|---|---|
| `GET` | `https://thevillage-v3.onrender.com/api` | Indeks status API & daftar endpoint publik |
| `GET` | `https://thevillage-v3.onrender.com/api/events` | Daftar acara desa publik (mendukung filter & paginasi) |
| `GET` | `https://thevillage-v3.onrender.com/api/events/1` | Detail lengkap acara beserta daftar tiket |
| `GET` | `https://thevillage-v3.onrender.com/api/categories` | Daftar kategori acara desa |
| `GET` | `https://thevillage-v3.onrender.com/api/locations` | Daftar titik lokasi peta acara |
| `POST` | `https://thevillage-v3.onrender.com/api/auth/login` | Autentikasi & penerbitan Bearer Token (Sanctum) |

Endpoint sensitif (`/api/admin/*`, `/api/organizer/*`, `/api/checkout`) dilindungi autentikasi token Sanctum dan middleware peran.

---

## Panduan Instalasi Lokal

<details>
<summary><strong>Klik untuk melihat langkah instalasi di komputer lokal</strong></summary>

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
```

Atur koneksi database pada `.env` (buat database kosong bernama `db_thevillage` di MySQL/phpMyAdmin), lalu jalankan migrasi dan seeder:

```bash
php artisan migrate --seed
php artisan storage:link
```

Jalankan server pengembangan pada dua terminal terpisah:

```bash
# Terminal 1 — Backend Laravel
php artisan serve

# Terminal 2 — Frontend Vite
npm run dev
```

Buka `http://127.0.0.1:8000` di browser. Untuk build produksi, jalankan `npm run build`.

</details>

---

## Tim Pengembang

<table>
  <tr>
    <th>No</th>
    <th>Nama</th>
    <th>NIM</th>
    <th>Pembagian Peran & Kontribusi</th>
  </tr>
  <tr>
    <td align="center">1</td>
    <td><strong>Naufal Rafif Nurqodri</strong></td>
    <td>707012530004</td>
    <td><strong>34%</strong> — Modul Core, Autentikasi, Peta Lokasi, Admin Panel (8 menu), 44 REST API, UX/Motion UI, & Deployment Render + TiDB Cloud</td>
  </tr>
  <tr>
    <td align="center">2</td>
    <td><strong>Cintia Desti Wahyuni</strong></td>
    <td>707012500080</td>
    <td><strong>33%</strong> — Modul Penyelenggara Event & Ruang Staf (6 menu adaptif: Dashboard, Acara Saya, Keuangan, Validasi QR Tiket, Laporan, Tim & Staf)</td>
  </tr>
  <tr>
    <td align="center">3</td>
    <td><strong>Nu'man</strong></td>
    <td>707012500137</td>
    <td><strong>33%</strong> — Modul Publik, Warga, & Ticketing (Beranda, Eksplorasi & Detail Acara, Checkout, Invoice & QR Code, Profil 3 Tab, FAQ) serta Black-Box Testing</td>
  </tr>
</table>

<div align="center">

**Tim TeraKota (Kelompok 3) — D4 Sistem Informasi Kota Cerdas (49-01)**  
**Fakultas Ilmu Terapan — Universitas Telkom**

</div>

---

<div align="center">

<img
  width="100%"
  src="https://capsule-render.vercel.app/api?type=waving&color=0:E2DDCA,35:603D24,75:35301D,100:191411&height=120&section=footer"
  alt="Footer"
/>
<strong>The Village</strong><br/>
Menghubungkan warga, penyelenggara, dan pengurus desa melalui teknologi web modern.

</div>
