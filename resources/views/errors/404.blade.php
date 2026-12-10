<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 — Halaman Tidak Ditemukan | The Village</title>
    <script>
        (() => {
            const theme = localStorage.getItem('the-village-theme');
            const isDark = theme ? theme === 'dark' : true;
            document.documentElement.classList.toggle('dark', isDark);
        })();
    </script>
    <style>
        :root {
            --bg: #f4f5f7;
            --surface: #ffffff;
            --border: rgba(26, 23, 20, 0.12);
            --accent: #c85c00;
            --accent-hover: #a84b00;
            --text: #1a1714;
            --muted: #6b7280;
        }
        .dark {
            --bg: #191411;
            --surface: #25211f;
            --border: rgba(200, 92, 0, 0.22);
            --accent: #c85c00;
            --accent-hover: #e06a00;
            --text: #f0e8e0;
            --muted: #a89888;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            min-height: 100vh;
            display: grid;
            place-items: center;
            padding: 1.5rem;
            background: var(--bg);
            color: var(--text);
            font-family: Inter, system-ui, -apple-system, sans-serif;
        }
        .box {
            width: min(34rem, 100%);
            border: 1px solid var(--border);
            border-radius: 1.25rem;
            background: var(--surface);
            padding: 2.25rem;
            text-align: center;
        }
        .code {
            margin: 0;
            font-size: clamp(4rem, 12vw, 6.5rem);
            font-weight: 900;
            letter-spacing: -0.05em;
            line-height: 1;
            color: var(--accent);
        }
        h1 { margin: 0.75rem 0 0.5rem; font-size: 1.5rem; }
        p { margin: 0 0 1.75rem; color: var(--muted); line-height: 1.6; font-size: 0.95rem; }
        .actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.75rem; }
        a {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            min-height: 44px;
            padding: 0 1.25rem;
            border-radius: 0.75rem;
            font-weight: 600;
            font-size: 0.9rem;
            text-decoration: none;
        }
        .primary { background: var(--accent); color: #fff; }
        .primary:hover { background: var(--accent-hover); }
        .secondary { border: 1px solid var(--border); color: var(--text); }
    </style>
</head>
<body>
    <main class="box">
        <p class="code">404</p>
        <h1>Halaman tidak ditemukan</h1>
        <p>Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamatnya keliru.</p>
        <div class="actions">
            <a href="/home" class="primary">Kembali ke Beranda</a>
            <a href="/events" class="secondary">Jelajahi Acara</a>
        </div>
    </main>
</body>
</html>
