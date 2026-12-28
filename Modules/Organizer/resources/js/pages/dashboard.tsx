import { Head, Link } from "@inertiajs/react";
import { BarChart3, Eye, ShieldCheck, Ticket, Users, Wallet } from "lucide-react";
import { FlashMessage } from "@/components/alert-message";
import { CountUpNumber } from "@/components/motion-primitives";
import VillageLayout from "@/layouts/village-layout";

type Capabilities = {
    role_summary: string;
    is_owner: boolean;
    can_manage_events: boolean;
    can_view_finance: boolean;
    can_view_analytics: boolean;
    can_manage_team: boolean;
};

type Props = {
    capabilities: Capabilities;
    stats: {
        events: number;
        tickets_sold: number;
        attendees_count: number;
        page_views: number;
        revenue: string | number;
        paid_transactions: number;
    };
    paymentBreakdown: {
        nama_metode: string;
        total_transaksi: number;
        total_nominal: string | number;
    }[];
    events: {
        id: number;
        nama_event: string;
        status_event: string;
        tanggal_mulai: string;
        max_peserta: number;
        view_count: number | null;
        attendees_count: number | null;
    }[];
};

const money = (amount: string | number) =>
    `Rp ${Number(amount || 0).toLocaleString("id-ID")}`;

export default function Dashboard({
    capabilities,
    stats,
    paymentBreakdown,
    events,
}: Props) {
    const quickLinks = [
        ...(capabilities.can_manage_events
            ? [["Acara Saya", "/organizer/events"]]
            : []),
        ...(capabilities.can_view_finance
            ? [["Keuangan & Pembayaran", "/organizer/payments"]]
            : []),
        ...(capabilities.can_view_analytics
            ? [
                  ["Laporan & Pengunjung", "/organizer/reports"],
                  ["Tiket & Peserta", "/organizer/tickets"],
              ]
            : []),
        ...(capabilities.can_manage_team
            ? [["Atur Staf & Tim", "/organizer/team"]]
            : []),
    ];

    return (
        <VillageLayout
            breadcrumbs={[
                { title: "Dashboard Penyelenggara", href: "/organizer" },
            ]}
        >
            <Head title={`Dashboard ${capabilities.role_summary}`} />
            <div className="mx-auto max-w-6xl space-y-8">
                <header className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                            <ShieldCheck className="size-3.5" />
                            Peran Aktif: {capabilities.role_summary}
                        </span>
                        <h1 className="mt-2 text-3xl font-bold text-text">
                            {capabilities.is_owner
                                ? "Kelola kegiatan desa"
                                : capabilities.can_view_finance &&
                                    !capabilities.can_view_analytics
                                  ? "Ringkasan Keuangan Acara"
                                  : "Ringkasan Pengunjung & Staf"}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            {capabilities.is_owner
                                ? "Anda memiliki akses penuh ke acara, keuangan, statistik pengunjung, dan tim."
                                : capabilities.can_view_finance &&
                                    !capabilities.can_view_analytics
                                  ? "Anda hanya memiliki akses untuk memantau pemasukan dan statistik pembayaran acara."
                                  : "Anda dapat memantau peserta masuk, kunjungan halaman event, dan mengatur staf lainnya."}
                        </p>
                    </div>
                    {capabilities.can_manage_events && (
                        <Link
                            href="/organizer/events/create"
                            className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]"
                        >
                            Ajukan acara
                        </Link>
                    )}
                </header>

                <FlashMessage />

                <dl className="ux-stagger-grid grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="text-xs font-medium text-muted">
                            Acara yang diikuti
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-text">
                            <CountUpNumber value={stats.events} />
                        </dd>
                    </div>

                    {capabilities.can_view_finance && (
                        <>
                            <div className="rounded-2xl border border-border bg-surface p-5">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
                                    <Wallet className="size-3.5 text-accent" />
                                    Keuangan masuk (Lunas)
                                </dt>
                                <dd className="mt-2 text-2xl font-extrabold text-accent">
                                    <CountUpNumber
                                        value={Number(stats.revenue || 0)}
                                        format="currency-idr"
                                    />
                                </dd>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface p-5">
                                <dt className="text-xs font-medium text-muted">
                                    Transaksi berhasil
                                </dt>
                                <dd className="mt-2 text-2xl font-extrabold text-text">
                                    <CountUpNumber
                                        value={stats.paid_transactions}
                                    />
                                </dd>
                            </div>
                        </>
                    )}

                    {capabilities.can_view_analytics && (
                        <>
                            <div className="rounded-2xl border border-border bg-surface p-5">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
                                    <Users className="size-3.5 text-accent" />
                                    Peserta / orang masuk
                                </dt>
                                <dd className="mt-2 text-2xl font-extrabold text-text">
                                    <CountUpNumber
                                        value={stats.attendees_count}
                                    />
                                </dd>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface p-5">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
                                    <Eye className="size-3.5 text-accent" />
                                    Kunjungan halaman event
                                </dt>
                                <dd className="mt-2 text-2xl font-extrabold text-accent">
                                    {stats.page_views.toLocaleString("id-ID")}
                                </dd>
                            </div>
                            <div className="rounded-2xl border border-border bg-surface p-5">
                                <dt className="flex items-center gap-1.5 text-xs font-medium text-muted">
                                    <Ticket className="size-3.5 text-accent" />
                                    Tiket terjual
                                </dt>
                                <dd className="mt-2 text-2xl font-extrabold text-text">
                                    {stats.tickets_sold}
                                </dd>
                            </div>
                        </>
                    )}
                </dl>

                <nav
                    aria-label="Operasional penyelenggara"
                    className="flex flex-wrap gap-3"
                >
                    {quickLinks.map(([label, href]) => (
                        <Link
                            key={href}
                            href={href}
                            className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-text transition hover:border-accent active:scale-[0.98]"
                        >
                            {label}
                        </Link>
                    ))}
                </nav>

                {capabilities.can_view_finance &&
                    paymentBreakdown.length > 0 && (
                        <section className="rounded-2xl border border-border bg-surface p-5">
                            <h2 className="flex items-center gap-2 text-base font-bold text-text">
                                <BarChart3 className="size-4 text-accent" />
                                Statistik Metode Pembayaran Masuk
                            </h2>
                            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                {paymentBreakdown.map((item) => (
                                    <div
                                        key={item.nama_metode}
                                        className="rounded-xl border border-border bg-background p-4"
                                    >
                                        <p className="text-xs text-muted">
                                            {item.nama_metode}
                                        </p>
                                        <p className="mt-1 text-lg font-bold text-accent">
                                            {money(item.total_nominal)}
                                        </p>
                                        <p className="text-xs text-muted">
                                            {item.total_transaksi} transaksi
                                            lunas
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                <section>
                    <h2 className="mb-3 text-xl font-semibold text-text">
                        Acara dalam tim Anda
                    </h2>
                    {events.length ? (
                        <ul className="divide-y divide-border rounded-2xl border border-border bg-surface px-5">
                            {events.map((event) => (
                                <li
                                    key={event.id}
                                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                                >
                                    <div>
                                        {capabilities.can_manage_events ? (
                                            <Link
                                                href={`/organizer/events/${event.id}/edit`}
                                                className="font-semibold text-text hover:text-accent"
                                            >
                                                {event.nama_event}
                                            </Link>
                                        ) : (
                                            <span className="font-semibold text-text">
                                                {event.nama_event}
                                            </span>
                                        )}
                                        <p className="mt-0.5 text-xs text-muted">
                                            {event.status_event} •{" "}
                                            {new Date(
                                                event.tanggal_mulai,
                                            ).toLocaleDateString("id-ID")}
                                        </p>
                                    </div>
                                    {capabilities.can_view_analytics && (
                                        <div className="flex flex-wrap gap-4 text-xs text-muted">
                                            <span>
                                                Peserta:{" "}
                                                <strong className="text-text">
                                                    {event.attendees_count ?? 0}
                                                    /{event.max_peserta}
                                                </strong>
                                            </span>
                                            <span>
                                                Dilihat:{" "}
                                                <strong className="text-accent">
                                                    {(
                                                        event.view_count ?? 0
                                                    ).toLocaleString("id-ID")}{" "}
                                                    x
                                                </strong>
                                            </span>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="rounded-2xl border border-border bg-surface py-6 text-center text-sm text-muted">
                            Belum ada acara dalam tim Anda.
                        </p>
                    )}
                </section>
            </div>
        </VillageLayout>
    );
}
