import { Head } from "@inertiajs/react";
import { BarChart3, CheckCircle2, Clock3, Wallet } from "lucide-react";
import VillageLayout from "@/layouts/village-layout";

type Payment = {
    id: number;
    jumlah_bayar: string;
    status_payment: string;
    kode_pembayaran: string;
    tanggal_payment?: string | null;
    transaksi?: {
        user?: { name: string } | null;
        details?: { tiket?: { event?: { nama_event: string } | null } | null }[];
    } | null;
    payment_method?: { nama_metode: string } | null;
};

type FinanceStats = {
    total_revenue: number;
    paid_count: number;
    pending_count: number;
    by_method: { nama_metode: string; count: number; total: string | number }[];
    by_event: {
        id: number;
        nama_event: string;
        tickets_sold: number;
        revenue: string | number;
    }[];
};

type Props = {
    payments: { data: Payment[] };
    financeStats: FinanceStats;
};

const money = (v: string | number) =>
    `Rp ${Number(v || 0).toLocaleString("id-ID")}`;

export default function Payments({ payments, financeStats }: Props) {
    const maxEventRevenue = Math.max(
        1,
        ...financeStats.by_event.map((e) => Number(e.revenue || 0)),
    );

    return (
        <VillageLayout
            breadcrumbs={[
                { title: "Keuangan & Pembayaran", href: "/organizer/payments" },
            ]}
        >
            <Head title="Keuangan & Pembayaran Acara" />
            <div className="mx-auto max-w-6xl space-y-7">
                <header>
                    <p className="text-sm text-muted">Bagian Keuangan</p>
                    <h1 className="mt-1 text-3xl font-bold text-text">
                        Keuangan Masuk & Statistik Pembayaran
                    </h1>
                </header>

                <dl className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <Wallet className="size-4 text-accent" />
                            Total Pemasukan Lunas
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-accent">
                            {money(financeStats.total_revenue)}
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <CheckCircle2 className="size-4 text-emerald-500" />
                            Pembayaran Berhasil
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-text">
                            {financeStats.paid_count}
                        </dd>
                    </div>
                    <div className="rounded-2xl border border-border bg-surface p-5">
                        <dt className="flex items-center gap-1.5 text-xs text-muted">
                            <Clock3 className="size-4 text-accent" />
                            Menunggu Pembayaran
                        </dt>
                        <dd className="mt-2 text-2xl font-extrabold text-text">
                            {financeStats.pending_count}
                        </dd>
                    </div>
                </dl>

                {financeStats.by_event.length > 0 && (
                    <section className="rounded-2xl border border-border bg-surface p-5">
                        <h2 className="flex items-center gap-2 text-base font-bold text-text">
                            <BarChart3 className="size-4 text-accent" />
                            Statistik Pemasukan per Acara
                        </h2>
                        <div className="mt-4 space-y-3.5">
                            {financeStats.by_event.map((row) => {
                                const pct = Math.max(
                                    6,
                                    Math.round(
                                        (Number(row.revenue || 0) /
                                            maxEventRevenue) *
                                            100,
                                    ),
                                );

                                return (
                                    <div key={row.id} className="space-y-1.5">
                                        <div className="flex flex-wrap justify-between gap-2 text-sm">
                                            <span className="font-semibold text-text">
                                                {row.nama_event}
                                            </span>
                                            <span className="font-bold text-accent">
                                                {money(row.revenue)} (
                                                {row.tickets_sold} tiket)
                                            </span>
                                        </div>
                                        <div className="h-2.5 overflow-hidden rounded-full bg-elevated">
                                            <div
                                                className="h-full rounded-full bg-accent"
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                    <table className="w-full min-w-[44rem] text-left text-sm">
                        <thead className="bg-elevated text-text">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">
                                    Kode
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Acara
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Pembeli
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Metode
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Jumlah
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {payments.data.map((payment) => (
                                <tr key={payment.id}>
                                    <td className="px-4 py-3.5 font-mono text-xs">
                                        {payment.kode_pembayaran}
                                    </td>
                                    <td className="px-4 py-3.5 font-medium text-text">
                                        {payment.transaksi?.details?.[0]?.tiket
                                            ?.event?.nama_event ?? "—"}
                                    </td>
                                    <td className="px-4 py-3.5 text-muted">
                                        {payment.transaksi?.user?.name ?? "—"}
                                    </td>
                                    <td className="px-4 py-3.5 text-muted">
                                        {payment.payment_method?.nama_metode ??
                                            "—"}
                                    </td>
                                    <td className="px-4 py-3.5 font-semibold text-accent">
                                        {money(payment.jumlah_bayar)}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-semibold text-text">
                                            {payment.status_payment}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!payments.data.length && (
                        <p className="py-8 text-center text-sm text-muted">
                            Belum ada pembayaran masuk.
                        </p>
                    )}
                </div>
            </div>
        </VillageLayout>
    );
}
