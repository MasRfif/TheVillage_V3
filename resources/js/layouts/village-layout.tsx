import { Link, router, usePage } from "@inertiajs/react";
import {
    BarChart3,
    CalendarHeart,
    Globe,
    LayoutDashboard,
    LogOut,
    Menu,
    Moon,
    ShieldCheck,
    Sun,
    Ticket,
    Trees,
    Users,
    Wallet,
    X,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { useSharedProps } from "@/hooks/use-shared-props";

type BreadcrumbItem = {
    title: string;
    href: string;
};

type VillageLayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
};

export default function VillageLayout({
    children,
    breadcrumbs = [],
}: VillageLayoutProps) {
    const { user, isAdmin, isOrganizer, staffRoles } = useSharedProps();
    const [menuOpen, setMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(
        () =>
            typeof document !== "undefined" &&
            document.documentElement.classList.contains("dark"),
    );
    const { url } = usePage();
    const currentPath = url.split("?")[0];

    const isOwner = isOrganizer || staffRoles.includes("PENYELENGGARA");
    const isFinance = isOwner || staffRoles.includes("PAYMENT_ADMIN");
    const isSecretary = isOwner || staffRoles.includes("TRAFFIC_ADMIN");
    const isTicketStaff = isSecretary || staffRoles.includes("TICKET_ADMIN");
    const hasOrganizerSpace = isOwner || isFinance || isSecretary || isTicketStaff;

    const dashboardHref = isAdmin
        ? "/admin"
        : hasOrganizerSpace
          ? "/organizer"
          : "/dashboard";

    const roleCaption = isAdmin
        ? "Admin"
        : isOwner
          ? "Pemilik Event"
          : isSecretary && isFinance
            ? "Sekretaris & Keuangan"
            : isSecretary
              ? "Sekretaris"
              : isFinance
                ? "Bagian Keuangan"
                : "Pengguna";

    const navItems = [
        {
            title: "Dashboard",
            href: dashboardHref,
            icon: LayoutDashboard,
        },
        ...(isOwner
            ? [
                  {
                      title: "Acara Saya",
                      href: "/organizer/events",
                      icon: CalendarHeart,
                  },
              ]
            : []),
        ...(isFinance && !isAdmin
            ? [
                  {
                      title: "Keuangan",
                      href: "/organizer/payments",
                      icon: Wallet,
                  },
              ]
            : []),
        ...(isSecretary && !isAdmin
            ? [
                  {
                      title: "Laporan & Pengunjung",
                      href: "/organizer/reports",
                      icon: BarChart3,
                  },
              ]
            : []),
        ...(isTicketStaff && !isAdmin
            ? [
                  {
                      title: "Tiket & Peserta",
                      href: "/organizer/tickets",
                      icon: Ticket,
                  },
              ]
            : []),
        ...(isSecretary && !isAdmin
            ? [
                  {
                      title: "Tim & Staf",
                      href: "/organizer/team",
                      icon: Users,
                  },
              ]
            : []),
        ...(isAdmin
            ? [
                  {
                      title: "Kelola Acara",
                      href: "/admin/events",
                      icon: CalendarHeart,
                  },
                  {
                      title: "Event Village",
                      href: "/event-villages",
                      icon: Trees,
                  },
                  {
                      title: "Kelola User",
                      href: "/admin/users",
                      icon: Users,
                  },
              ]
            : []),
        ...(!isAdmin
            ? [
                  {
                      title: "Profil Saya",
                      href: "/profile",
                      icon: Ticket,
                  },
              ]
            : []),
    ];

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

    const handleLogout = (event: React.FormEvent) => {
        event.preventDefault();
        router.post("/logout");
    };

    return (
        <div className="min-h-screen bg-background text-text md:flex">
            {menuOpen && (
                <button
                    type="button"
                    aria-label="Tutup navigasi"
                    className="fixed inset-0 z-40 bg-black/40 md:hidden"
                    onClick={() => setMenuOpen(false)}
                />
            )}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-border bg-surface transition-transform duration-300 md:sticky md:top-0 md:h-screen md:translate-x-0 ${
                    menuOpen ? "translate-x-0" : "-translate-x-full"
                }`}
            >
                <div className="flex items-center justify-between border-b border-border px-5 py-5">
                    <Link href="/home" className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-xl bg-accent text-white">
                            <Trees aria-hidden="true" className="size-5" />
                        </span>
                        <span>
                            <span className="block font-sans text-base font-bold">
                                The Village
                            </span>
                            <span className="block text-xs text-muted">
                                Management Portal
                            </span>
                        </span>
                    </Link>
                    <button
                        type="button"
                        aria-label="Tutup navigasi"
                        className="rounded-lg p-2 text-muted transition active:scale-95 md:hidden"
                        onClick={() => setMenuOpen(false)}
                    >
                        <X aria-hidden="true" className="size-5" />
                    </button>
                </div>

                <nav aria-label="Navigasi dashboard" className="flex-1 space-y-1 p-4">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            currentPath === item.href ||
                            (item.href !== "/admin" &&
                                item.href !== "/organizer" &&
                                currentPath.startsWith(`${item.href}/`));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMenuOpen(false)}
                                className={`flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition active:scale-[0.98] ${
                                    isActive
                                        ? "bg-accent/15 text-accent"
                                        : "text-text hover:bg-elevated"
                                }`}
                            >
                                <Icon aria-hidden="true" className="size-4" />
                                {item.title}
                            </Link>
                        );
                    })}
                    <Link
                        href="/home"
                        className="mt-5 flex min-h-11 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-muted transition hover:bg-elevated"
                    >
                        <Globe aria-hidden="true" className="size-4" />
                        Lihat Website Publik
                    </Link>
                </nav>

                {user && (
                    <div className="border-t border-border p-4">
                        <div className="mb-3 flex items-center gap-3">
                            {user.avatar_url ? (
                                <img
                                    src={user.avatar_url}
                                    alt=""
                                    className="size-9 shrink-0 rounded-full object-cover"
                                />
                            ) : (
                                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-elevated text-sm font-bold text-accent">
                                    {user.name.charAt(0).toUpperCase()}
                                </span>
                            )}
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                    {user.name}
                                </span>
                                <span className="flex items-center gap-1 text-xs text-muted">
                                    <ShieldCheck
                                        aria-hidden="true"
                                        className="size-3"
                                    />
                                    {roleCaption}
                                </span>
                            </span>
                        </div>
                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-sm font-semibold text-text transition hover:bg-elevated active:scale-[0.98]"
                            >
                                <LogOut aria-hidden="true" className="size-4" />
                                Keluar
                            </button>
                        </form>
                    </div>
                )}
            </aside>

            <div className="min-w-0 flex-1">
                <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-border bg-surface/90 px-4 backdrop-blur md:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            aria-label="Buka navigasi"
                            aria-expanded={menuOpen}
                            className="rounded-lg p-2 text-text transition active:scale-95 md:hidden"
                            onClick={() => setMenuOpen(true)}
                        >
                            <Menu aria-hidden="true" className="size-5" />
                        </button>
                        <div className="flex min-w-0 items-center gap-2 text-sm text-muted">
                            <span className="hidden font-semibold text-text sm:inline">
                                The Village
                            </span>
                            {breadcrumbs.map((breadcrumb) => (
                                <span
                                    key={breadcrumb.href}
                                    className="flex min-w-0 items-center gap-2"
                                >
                                    <span aria-hidden="true">/</span>
                                    <Link
                                        href={breadcrumb.href}
                                        className="truncate font-medium text-text hover:underline"
                                    >
                                        {breadcrumb.title}
                                    </Link>
                                </span>
                            ))}
                        </div>
                    </div>
                    <button
                        type="button"
                        aria-label={
                            isDark ? "Ganti ke mode terang" : "Ganti ke mode gelap"
                        }
                        aria-pressed={isDark}
                        onClick={toggleTheme}
                        className="relative grid size-11 shrink-0 place-items-center rounded-xl border border-border bg-surface text-text transition active:scale-95"
                    >
                        <Sun
                            aria-hidden="true"
                            className={`absolute size-4 transition duration-200 ${
                                isDark ? "scale-75 opacity-0 blur-sm" : ""
                            }`}
                        />
                        <Moon
                            aria-hidden="true"
                            className={`absolute size-4 transition duration-200 ${
                                isDark ? "" : "scale-75 opacity-0 blur-sm"
                            }`}
                        />
                    </button>
                </header>

                <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 md:p-8">
                    <div key={currentPath} className="village-page-enter">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
