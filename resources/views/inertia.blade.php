<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="The Village — Sistem Informasi Acara Desa Pintar. Temukan jadwal kegiatan warga, peta lokasi acara desa, dan pesan E-Ticket QR Code secara online.">
        <meta name="theme-color" content="#191411">
        <meta property="og:type" content="website">
        <meta property="og:locale" content="id_ID">
        <meta property="og:site_name" content="The Village">
        <meta property="og:title" content="The Village — Sistem Informasi Acara Desa Pintar">
        <meta property="og:description" content="Jelajahi acara warga, budaya, dan komunitas desa terdekat serta dapatkan E-Ticket resmi ber-QR Code.">
        <title inertia>{{ config('app.name', 'The Village') }}</title>
        <script>
            (() => {
                const theme = localStorage.getItem('the-village-theme');
                const isDark = theme ? theme === 'dark' : true;
                document.documentElement.classList.toggle('dark', isDark);
            })();
        </script>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link rel="preload" as="image" href="/assets/desa_splash.jpg" fetchpriority="high">
        <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
        @if (file_exists(public_path('build/manifest.json')) || file_exists(public_path('hot')))
            @viteReactRefresh
            @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @endif
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
