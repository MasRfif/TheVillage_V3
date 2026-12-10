import { Head, Link } from "@inertiajs/react";

export default function SplashPage() {
    return (
        <main className="welcome-splash" aria-labelledby="welcome-title">
            <Head title="Selamat datang" />
            <img
                src="/assets/desa_splash.jpg"
                alt=""
                className="welcome-splash__image"
            />
            <div className="welcome-splash__content">
                <h1 id="welcome-title">The Village</h1>
                <p className="welcome-splash__tagline">
                    Jembatan Informasi Acara Desa. Satu Desa, Ribuan Cerita.
                </p>
                <p className="welcome-splash__description">
                    Temukan, daftar, dan nikmati event desa terbaik di
                    sekitarmu.
                </p>
                <div className="welcome-splash__actions">
                    <Link href="/home" className="welcome-splash__primary">
                        Mulai Jelajahi
                    </Link>
                    <Link href="/login" className="welcome-splash__login">
                        Sudah punya akun? Masuk
                    </Link>
                </div>
            </div>
        </main>
    );
}
