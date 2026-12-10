import { Head } from "@inertiajs/react";
import { Eye, Ticket, Users } from "lucide-react";
import VillageLayout from "@/layouts/village-layout";

type EventAnalytic = {
    id: number;
    nama_event: string;
    status_event: string;
    max_peserta: number;
    view_count: number;
    like_count: number;
    attendees_count: number;
    tickets_sold: number;
    revenue: number | null;
};

type Report = {
    id: number;
    jumlah_peserta: number;
    jumlah_tiket_terjual: number;
    total_pendapatan: string | null;
    catatan_laporan: string | null;
    event?: { nama_event: string } | null;
};

type Props = {
    capabilities: { can_view_finance: boolean };
    eventAnalytics: EventAnalytic[];
    reports: { data: Report[] };
};

export default function Reports({
    capabilities,
    eventAnalytics,
    reports,
}: Props) {
    const totalViews = eventAnalytics.reduce((sum, e) => sum + e.view_count, 0);
    const totalAttendees = eventAnalytics.reduce(
        (sum, e) => sum + e.attendees_count,
        0,
    );
    const totalTickets = eventAnalytics.reduce(
        (sum, e) => sum + e.tickets_sold,
        0,
    );

    return (
        <VillageLayout
            breadcrumbs={[
                {
                    title: "Laporan & Statistik Pengunjung",
                    href: "/organizer/reports",
                },
            ]}
        >
            <Head title="Laporan & Statistik Pengunjung" />
            <div className="mx-auto max-w-6xl space-y-7">
                <header>
                    <p className="text-sm text-muted">Sekretaris & Pemilik</p>
                    <h1 className="mt-1 text-3xl font-bold text-text">
                        Statistik Pengunjung Web & Peserta Masuk
                    </h1>
                </header>

                <dl className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <Eye className="size-4 text-accent" />
                            Total Kunjungan Halaman Event
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-accent">
                            {totalViews.toLocaleString("id-ID")} kali
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <Users className="size-4 text-accent" />
                            Total Orang / Peserta Masuk
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-text">
                            {totalAttendees.toLocaleString("id-ID")} peserta
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <Ticket className="size-4 text-accent" />
                            Total Tiket Terjual
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-text">
                            {totalTickets.toLocaleString("id-ID")} tiket
                        </dd>
                    </div>
                </dl>

                {/* Tabel Statistik Real-Time Per Event */}
                <section className="space-y-3">
                    <h2 className="text-lg font-bold text-text">
                        Rincian Kunjungan & Kehadiran per Acara
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                        <table className="w-full min-w-[42rem] text-left text-sm">
                            <thead className="bg-elevated text-text">
                                <tr>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Acara
                                    </th>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Halaman Dilihat
                                    </th>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Peserta Masuk
                                    </th>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Okupansi
                                    </th>
                                    {capabilities.can_view_finance && (
                                        <th className="px-4 py-3.5 font-semibold">
                                            Pendapatan
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {eventAnalytics.map((item) => {
                                    const pct =
                                        item.max_peserta > 0
                                            ? Math.min(
                                                  100,
                                                  Math.round(
                                                      (item.attendees_count /
                                                          item.max_peserta) *
                                                          100,
                                                  ),
                                              )
                                            : 0;

                                    return (
                                        <tr key={item.id}>
                                            <td className="px-4 py-3.5 font-semibold text-text">
                                                {item.nama_event}
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-accent">
                                                {item.view_count.toLocaleString(
                                                    "id-ID",
                                                )}{" "}
                                                x
                                            </td>
                                            <td className="px-4 py-3.5 text-text">
                                                {item.attendees_count} /{" "}
                                                {item.max_peserta}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-2 w-24 overflow-hidden rounded-full bg-elevated">
                                                        <div
                                                            className="h-full rounded-full bg-accent"
                                                            style={{
                                                                width: `${pct}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-xs text-muted">
                                                        {pct}%
                                                    </span>
                                                </div>
                                            </td>
                                            {capabilities.can_view_finance && (
                                                <td className="px-4 py-3.5 font-semibold text-text">
                                                    Rp{" "}
                                                    {Number(
                                                        item.revenue ?? 0,
                                                    ).toLocaleString("id-ID")}
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        {!eventAnalytics.length && (
                            <p className="py-8 text-center text-sm text-muted">
                                Belum ada data statistik acara.
                            </p>
                        )}
                    </div>
                </section>

                {/* Laporan Rekap Tersimpan */}
                <section className="space-y-3">
                    <h2 className="text-lg font-bold text-text">
                        Catatan Laporan Acara
                    </h2>
                    <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                        <table className="w-full min-w-[42rem] text-left text-sm">
                            <thead className="bg-elevated text-text">
                                <tr>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Acara
                                    </th>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Peserta
                                    </th>
                                    <th className="px-4 py-3.5 font-semibold">
                                        Tiket Terjual
                                    </th>
                                    {capabilities.can_view_finance && (
                                        <th className="px-4 py-3.5 font-semibold">
                                            Pendapatan
                                        </th>
                                    )}
                                    <th className="px-4 py-3.5 font-semibold">
                                        Catatan
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {reports.data.map((report) => (
                                    <tr key={report.id}>
                                        <td className="px-4 py-3.5 font-semibold text-text">
                                            {report.event?.nama_event ?? "—"}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            {report.jumlah_peserta}
                                        </td>
                                        <td className="px-4 py-3.5">
                                            {report.jumlah_tiket_terjual}
                                        </td>
                                        {capabilities.can_view_finance && (
                                            <td className="px-4 py-3.5">
                                                Rp{" "}
                                                {Number(
                                                    report.total_pendapatan ??
                                                        0,
                                                ).toLocaleString("id-ID")}
                                            </td>
                                        )}
                                        <td className="px-4 py-3.5 text-muted">
                                            {report.catatan_laporan ?? "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!reports.data.length && (
                            <p className="py-8 text-center text-sm text-muted">
                                Belum ada catatan laporan.
                            </p>
                        )}
                    </div>
                </section>
            </div>
        </VillageLayout>
    );
}
