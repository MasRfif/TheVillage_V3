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
  <img src="https://img.shields.io/badge/Laravel-13%20HMVC-FF2D20?style=flat-square&logo=laravel&logoColor=FFFFFF" alt="Laravel 13"/>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React 19"/>
  <img src="https://img.shields.io/badge/Inertia.js-v3-9553E9?style=flat-square&logo=inertia&logoColor=FFFFFF" alt="Inertia.js"/>
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=FFFFFF" alt="Tailwind v4"/>
  <img src="https://img.shields.io/badge/REST%20API-44%20Endpoints-603D24?style=flat-square" alt="44 REST API"/>
  <img src="https://img.shields.io/badge/Deploy-Render%20%2B%20TiDB%20Cloud-16A34A?style=flat-square" alt="Render & TiDB Cloud"/>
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
    subgraph Client["Sisi Pengguna"]
        WEB["Browser Web (Desktop & Mobile)<br/>React 19 + Inertia.js v3 + Tailwind v4"]
        API_CLIENT["Klien API / Penguji<br/>Postman / Aplikasi Mobile Flutter"]
    end

    subgraph Server["Render.com — Docker Container (Apache + PHP 8.4)"]
        LARAVEL["Laravel 13 Core & Middleware<br/>CSRF • Session • Sanctum • Role Guard"]
        subgraph HMVC["5 Modul HMVC"]
            M1["AdminPanel<br/>Verifikasi, CCTV, Geo-Stats"]
            M2["Organizer<br/>Acara, Tim Staf, Laporan"]
            M3["Ticketing<br/>Checkout, Invoice, QR Code"]
            M4["EventVillage & UserManagement<br/>Katalog, Profil, RBAC"]
        end
    end

    subgraph Data["Cloud Database"]
        TIDB[("TiDB Cloud Serverless<br/>MySQL Compatible (TLS)")]
    end

    WEB <-->|"HTTPS (Inertia / JSON)"| LARAVEL
    API_CLIENT <-->|"HTTPS (/api/* + Bearer Token)"| LARAVEL
    LARAVEL --> HMVC
    HMVC <-->|"Eloquent ORM / SQL"| TIDB
