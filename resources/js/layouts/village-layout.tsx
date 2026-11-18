import { Link, router } from "@inertiajs/react";
import {
    CalendarHeart,
    Globe,
    LayoutDashboard,
    LogOut,
    ShieldCheck,
    Trees,
    Users,
} from "lucide-react";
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
    const { user, isAdmin } = useSharedProps();
    const currentPath =
        typeof window !== "undefined" ? window.location.pathname : "";

    const navItems = [
        {
            title: "Dashboard",
            href: "/dashboard",
            icon: LayoutDashboard,
            useInertia: false,
        },
        {
            title: "Event Village (AJAX)",
            href: "/event-village",
            icon: CalendarHeart,
            useInertia: true,
        },
        ...(isAdmin
            ? [
                  {
                      title: "Kelola User (Inertia)",
                      href: "/admin/users",
                      icon: Users,
                      useInertia: true,
                  },
              ]
            : []),
    ];

    const handleLogout = (e: React.FormEvent) => {
        e.preventDefault();
        router.post("/logout");
    };

    return (
        <div className="min-h-screen flex bg-[#FAF7F2] text-[#2C3527]">
            {/* Sidebar Bertema The Village */}
            <aside className="w-64 shrink-0 bg-[#1E3F2B] text-[#FAF7F2] flex flex-col justify-between shadow-xl">
                <div>
                    <div className="p-6 border-b border-white/10">
                        <a href="/" className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-[#C89D54] text-[#1E3F2B] font-bold shadow-md">
                                <Trees className="size-6" />
                            </div>
                            <div>
                                <span className="block font-serif text-lg font-bold tracking-wide text-white">
                                    The Village
                                </span>
                                <span className="block text-xs text-[#C89D54]">
                                    Management Portal
                                </span>
                            </div>
                        </a>
                    </div>

                    <div className="px-4 py-5">
                        <p className="px-3 text-xs font-semibold uppercase tracking-wider text-white/50 mb-2">
                            Menu Modul HMVC
                        </p>
                        <nav className="space-y-1.5">
                            {navItems.map((item) => {
                                const Icon = item.icon;
                                const isActive = currentPath.startsWith(
                                    item.href,
                                );
                                const baseClass = `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-[#C89D54] text-[#1E3F2B] font-semibold shadow-xs"
                                        : "text-white/80 hover:bg-white/10 hover:text-white"
                                }`;

                                return item.useInertia ? (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={baseClass}
                                    >
                                        <Icon className="size-4" />
                                        {item.title}
                                    </Link>
                                ) : (
                                    <a
                                        key={item.href}
                                        href={item.href}
                                        className={baseClass}
                                    >
                                        <Icon className="size-4" />
                                        {item.title}
                                    </a>
                                );
                            })}
                        </nav>

                        <div className="mt-6 pt-6 border-t border-white/10">
                            <a
                                href="/"
                                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white transition"
                            >
                                <Globe className="size-4" />
                                Lihat Website Publik
                            </a>
                        </div>
                    </div>
                </div>

                {/* Info User & Logout */}
                {user && (
                    <div className="p-4 border-t border-white/10 bg-[#163020]">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="flex size-9 items-center justify-center rounded-full bg-[#C89D54]/20 text-[#C89D54] font-bold text-sm">
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="overflow-hidden">
                                <p className="truncate text-sm font-semibold text-white">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-white/60 flex items-center gap-1">
                                    <ShieldCheck className="size-3 text-[#C89D54]" />
                                    Role: {isAdmin ? "Admin" : "User"}
                                </p>
                            </div>
                        </div>
                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-red-600 hover:border-red-600 transition"
                            >
                                <LogOut className="size-3.5" />
                                Keluar (Logout)
                            </button>
                        </form>
                    </div>
                )}
            </aside>

            {/* Konten Utama */}
            <div className="flex-1 flex flex-col min-w-0">
                <header className="h-16 border-b border-[#E2D9C8] bg-white/80 backdrop-blur-xs px-6 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="font-semibold text-[#1E3F2B]">
                            The Village
                        </span>
                        {breadcrumbs.map((bc) => (
                            <span
                                key={bc.href}
                                className="flex items-center gap-2"
                            >
                                <span>/</span>
                                <Link
                                    href={bc.href}
                                    className="font-medium text-[#2E5A44] hover:underline"
                                >
                                    {bc.title}
                                </Link>
                            </span>
                        ))}
                    </div>
                </header>

                <main className="flex-1 p-6">{children}</main>
            </div>
        </div>
    );
}
