import { Link, router, usePage } from "@inertiajs/react";
import { LayoutDashboard, LogOut, Menu, Moon, Sun, Trees, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import PublicFooter from "@/components/public-footer";
import { useSharedProps } from "@/hooks/use-shared-props";

type PublicLayoutProps = {
    children: ReactNode;
    transparentAtTop?: boolean;
    showFooter?: boolean;
};

const navigation = [
    { href: "/home", label: "Beranda" },
    { href: "/events", label: "Acara" },
    { href: "/map", label: "Peta" },
    { href: "/faq", label: "FAQ" },
];

export default function PublicLayout({
    children,
    transparentAtTop = false,
    showFooter = true,
}: PublicLayoutProps) {
    const { user, isAdmin, hasStaffAccess, pendingInvitationsCount } = useSharedProps();
    const { url } = usePage();
    const pageKey = url.split("?")[0];
    const [isDark, setIsDark] = useState(
        () =>
            typeof document !== "undefined" &&
            document.documentElement.classList.contains("dark"),
    );
    const [isScrolled, setIsScrolled] = useState(!transparentAtTop);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        if (!transparentAtTop) {
            return;
        }

        const updateScrollState = () => setIsScrolled(window.scrollY > 24);
        updateScrollState();
        window.addEventListener("scroll", updateScrollState, { passive: true });

        return () => window.removeEventListener("scroll", updateScrollState);
    }, [transparentAtTop]);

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

    const dashboardHref = isAdmin
        ? "/admin"
        : user?.role === "PENYELENGGARA"
          ? "/organizer"
          : "/profile";

    const dashboardLabel = isAdmin
        ? "Dashboard Admin"
        : user?.role === "PENYELENGGARA"
          ? "Dashboard"
          : user?.name.split(" ")[0] || "Profil";

    const handleLogout = () => {
        setMenuOpen(false);
        router.post("/logout");
    };

    const isOverlay = transparentAtTop && !isScrolled;

    return (
        <>
            <header
                className={`site-nav ${isOverlay ? "site-nav--overlay" : "site-nav--solid"}`}
            >
                <Link
                    href="/home"
                    className="site-brand"
                    aria-label="The Village, beranda"
                >
                    <Trees aria-hidden="true" className="size-6" />
                    <span>The Village</span>
                </Link>

                <nav aria-label="Navigasi utama" className="site-nav__links">
                    {navigation.map((item) => (
                        <Link key={item.href} href={item.href}>
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="site-nav__actions">
                    <button
                        type="button"
                        className="site-icon-button"
                        aria-label={
                            isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"
                        }
                        aria-pressed={isDark}
                        onClick={toggleTheme}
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

                    {user ? (
                        <>
                            {isAdmin || user.role === "PENYELENGGARA" ? (
                                <Link
                                    href={dashboardHref}
                                    className="site-nav__register inline-flex items-center gap-1.5"
                                >
                                    <LayoutDashboard
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    <span>{dashboardLabel}</span>
                                </Link>
                            ) : (
                                <>
                                    {hasStaffAccess && (
                                        <Link
                                            href="/organizer"
                                            className="site-nav__register inline-flex items-center gap-1.5"
                                        >
                                            <LayoutDashboard
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            <span>Ruang Staf</span>
                                        </Link>
                                    )}
                                    <Link
                                        href="/profile"
                                        className="site-nav__profile-pill"
                                    >
                                    {user.avatar_url ? (
                                        <img
                                            src={user.avatar_url}
                                            alt=""
                                            className="size-7 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="grid size-7 place-items-center rounded-full bg-accent text-xs font-bold text-white">
                                            {user.name.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                        <span>{dashboardLabel}</span>
                                        {pendingInvitationsCount > 0 && (
                                            <span className="rounded-full bg-accent px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                {pendingInvitationsCount}
                                            </span>
                                        )}
                                    </Link>
                                </>
                            )}
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="site-nav__login site-nav__logout"
                                aria-label="Keluar dari akun"
                            >
                                <LogOut aria-hidden="true" className="size-4" />
                                <span>Keluar</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" className="site-nav__login">
                                Masuk
                            </Link>
                            <Link href="/role" className="site-nav__register">
                                Daftar
                            </Link>
                        </>
                    )}

                    <button
                        type="button"
                        className="site-icon-button site-menu-button"
                        aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
                        aria-expanded={menuOpen}
                        aria-controls="mobile-navigation"
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        <Menu
                            aria-hidden="true"
                            className={`site-menu-icon ${menuOpen ? "site-menu-icon--hidden" : ""}`}
                        />
                        <X
                            aria-hidden="true"
                            className={`site-menu-icon ${menuOpen ? "" : "site-menu-icon--hidden"}`}
                        />
                    </button>
                </div>

                <nav
                    id="mobile-navigation"
                    aria-label="Navigasi seluler"
                    className={`site-mobile-menu ${menuOpen ? "site-mobile-menu--open" : ""}`}
                >
                    {navigation.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMenuOpen(false)}
                        >
                            {item.label}
                        </Link>
                    ))}
                    {user ? (
                        <>
                            <Link
                                href={dashboardHref}
                                onClick={() => setMenuOpen(false)}
                            >
                                {isAdmin || user.role === "PENYELENGGARA"
                                    ? dashboardLabel
                                    : "Profil Saya"}
                            </Link>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="site-mobile-menu__logout"
                            >
                                Keluar ({user.name})
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" onClick={() => setMenuOpen(false)}>
                                Masuk
                            </Link>
                            <Link href="/role" onClick={() => setMenuOpen(false)}>
                                Daftar
                            </Link>
                        </>
                    )}
                </nav>
            </header>
            <main>
                <div key={pageKey} className="village-page-enter">
                    {children}
                </div>
            </main>
            {showFooter && <PublicFooter />}
        </>
    );
}
