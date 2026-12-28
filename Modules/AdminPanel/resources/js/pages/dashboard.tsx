import { Head, Link } from "@inertiajs/react";
import { CountUpNumber } from "@/components/motion-primitives";
import VillageLayout from "@/layouts/village-layout";

type DashboardProps = {
    stats: {
        users: number;
        events: number;
        pending_events: number;
        transactions: number;
        revenue: string | number;
    };
    pendingEvents: {
        id: number;
        nama_event: string;
        desa?: { nama_desa: string } | null;
        category?: { nama_category: string } | null;
    }[];
};

export default function Dashboard({ stats, pendingEvents }: DashboardProps) {
    return (
        <VillageLayout
            breadcrumbs={[{ title: "Dashboard Admin", href: "/admin" }]}
        >
            <Head title="Dashboard Admin" />
            <div className="mx-auto max-w-6xl space-y-8">
                <header>
                    <p className="text-sm text-muted">Administrasi</p>
                    <h1 className="mt-1 text-3xl font-bold">
                        Ringkasan The Village
                    </h1>
                </header>

                <dl className="ux-stagger-grid grid gap-5 border-y border-border py-5 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                        <dt className="text-sm text-muted">Pengguna</dt>
                        <dd className="mt-1 text-2xl font-bold">
                            <CountUpNumber value={stats.users} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Acara</dt>
                        <dd className="mt-1 text-2xl font-bold">
                            <CountUpNumber value={stats.events} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Menunggu verifikasi</dt>
                        <dd className="mt-1 text-2xl font-bold">
                            <CountUpNumber value={stats.pending_events} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Transaksi</dt>
                        <dd className="mt-1 text-2xl font-bold">
                            <CountUpNumber value={stats.transactions} />
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-muted">Pendapatan tercatat</dt>
                        <dd className="mt-1 text-xl font-bold">
                            <CountUpNumber
                                value={Number(stats.revenue || 0)}
                                format="currency-idr"
                            />
                        </dd>
                    </div>
                </dl>

                <nav aria-label="Operasional admin" className="flex flex-wrap gap-3">
                    {[
                        ["Acara", "/admin/events"],
                        ["Verifikasi acara", "/admin/pending-events"],
                        ["Transaksi", "/admin/transactions"],
                        ["CCTV", "/admin/cctv"],
                        ["Statistik desa", "/admin/geo-stats"],
                        ["FAQ", "/admin/faq"],
                        ["Pengguna", "/admin/users"],
                        ["Event Village", "/event-villages"],
                    ].map(([label, href]) => (
                        <Link
                            key={href}
                            href={href}
                            className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold transition hover:bg-elevated active:scale-[0.98]"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                <section>
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h2 className="text-xl font-semibold">
                            Menunggu verifikasi
                        </h2>
                        <Link
                            href="/admin/pending-events"
                            className="text-sm font-semibold text-accent hover:underline"
                        >
                            Lihat semua
                        </Link>
                    </div>
                    {pendingEvents.length ? (
                        <ul className="divide-y divide-border border-y border-border">
                            {pendingEvents.map((event) => (
                                <li
                                    key={event.id}
                                    className="flex flex-wrap justify-between gap-2 py-4"
                                >
                                    <span className="font-medium">
                                        {event.nama_event}
                                    </span>
                                    <span className="text-sm text-muted">
                                        {event.category?.nama_category ?? "—"}{" "}
                                        / {event.desa?.nama_desa ?? "—"}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="border-y border-border py-6 text-sm text-muted">
                            Tidak ada acara yang menunggu verifikasi.
                        </p>
                    )}
                </section>
            </div>
        </VillageLayout>
    );
}
