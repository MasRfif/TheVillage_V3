import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    Compass,
    Home,
    MapPin,
    Moon,
    ShieldAlert,
    Sun,
    Trees,
} from "lucide-react";
import { useState } from "react";

type ErrorProps = {
    status: number;
    message?: string | null;
};

const ERROR_COPY: Record<
    number,
    { title: string; description: string; badge: string }
> = {
    404: {
        badge: "Halaman Tidak Ditemukan",
        title: "Sepertinya jalan desa ini belum ada",
        description:
            "Halaman atau acara yang Anda cari mungkin sudah dipindahkan, berakhir, atau alamat tautannya keliru.",
    },
    403: {
        badge: "Akses Dibatasi",
        title: "Anda tidak memiliki izin ke area ini",
        description:
            "Halaman ini khusus untuk peran tertentu. Masuk dengan akun yang sesuai atau kembali ke halaman utama.",
    },
    419: {
        badge: "Sesi Kedaluwarsa",
        title: "Sesi formulir Anda telah berakhir",
        description:
            "Muat ulang halaman dan ulangi langkah sebelumnya untuk menjaga keamanan akun Anda.",
    },
    500: {
        badge: "Gangguan Server",
        title: "Terjadi kendala pada sistem kami",
        description:
            "Silakan coba muat ulang beberapa saat lagi atau kembali ke beranda The Village.",
    },
    503: {
        badge: "Pemeliharaan",
        title: "The Village sedang diperbarui",
        description:
            "Kami sedang melakukan perbaikan singkat. Silakan kembali dalam beberapa menit.",
    },
};

export default function ErrorPage({ status, message }: ErrorProps) {
    const [isDark, setIsDark] = useState(
        () =>
            typeof document !== "undefined" &&
            document.documentElement.classList.contains("dark"),
    );

    const copy = ERROR_COPY[status] ?? ERROR_COPY[404];
    const StatusIcon = status === 403 ? ShieldAlert : Compass;

    const toggleTheme = () => {
        setIsDark((current) => {
            const next = !current;
            document.documentElement.classList.toggle("dark", next);
            window.localStorage.setItem(
                "the-village-theme",
                next ? "dark" : "light",
            );

            return next;
        });
    };

    const goBack = () => {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.location.href = "/home";
        }
    };

    return (
        <main className="error-stage" aria-labelledby="error-heading">
            <Head title={`${status} - ${copy.badge}`} />

            <img
                src="/assets/desa_splash.jpg"
                alt=""
                className="error-stage__bg"
            />
            <div className="error-stage__scrim" aria-hidden="true" />

            {/* Top Minimal Bar: Brand + Theme Toggle */}
            <header className="error-stage__topbar">
                <Link href="/home" className="error-stage__brand">
                    <span className="grid size-9 place-items-center rounded-xl bg-accent text-white">
                        <Trees aria-hidden="true" className="size-5" />
                    </span>
                    <span>The Village</span>
                </Link>

                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={
                        isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"
                    }
                    aria-pressed={isDark}
                    className="error-stage__theme-btn"
                >
                    <Sun
                        aria-hidden="true"
                        className={`site-theme-icon ${isDark ? "site-theme-icon--hidden" : ""}`}
                    />
                    <Moon
                        aria-hidden="true"
                        className={`site-theme-icon ${isDark ? "" : "site-theme-icon--hidden"}`}
                    />
                </button>
            </header>

            {/* Center Animated Error Card */}
            <section className="error-card">
                <div className="error-card__orbit" aria-hidden="true">
                    <span className="error-card__orbit-ring" />
                    <span className="error-card__icon-core">
                        <StatusIcon className="size-7" />
                    </span>
                </div>

                <p className="error-card__code" aria-label={`Kode error ${status}`}>
                    {status}
                </p>

                <h1 id="error-heading" className="error-card__title">
                    {copy.title}
                </h1>

                <p className="error-card__desc">{message || copy.description}</p>

                <div className="error-card__actions">
                    <Link href="/home" className="error-card__btn-primary">
                        <Home aria-hidden="true" className="size-4" />
                        Kembali ke Beranda
                    </Link>
                    <Link href="/events" className="error-card__btn-secondary">
                        <MapPin aria-hidden="true" className="size-4" />
                        Jelajahi Acara
                    </Link>
                    <button
                        type="button"
                        onClick={goBack}
                        className="error-card__btn-ghost"
                    >
                        <ArrowLeft aria-hidden="true" className="size-4" />
                        Halaman Sebelumnya
                    </button>
                </div>
            </section>
        </main>
    );
}
