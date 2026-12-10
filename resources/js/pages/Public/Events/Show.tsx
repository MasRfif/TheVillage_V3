import { Head, Link, router } from "@inertiajs/react";
import { ArrowLeft, CheckCircle2, Star, Ticket } from "lucide-react";
import { useState } from "react";
import EventPagePreview from "@/components/event-page-preview";
import {
    publicEventImageUrl,
    type PublicEvent,
} from "@/components/public-event-card";
import { useSharedProps } from "@/hooks/use-shared-props";
import PublicLayout from "@/layouts/public-layout";

type EventDetail = PublicEvent & {
    deskripsi: string;
    tanggal_selesai: string;
    jenis_event: "GRATIS" | "BERBAYAR";
    status_event?: string;
    max_peserta: number;
    category: { nama_category: string } | null;
    lokasi: {
        nama_tempat: string;
        alamat?: string | null;
        latitude?: number | string | null;
        longitude?: number | string | null;
    } | null;
    organizers?: {
        role_event: string;
        user?: { name: string } | null;
    }[];
};

type Rating = {
    id: number;
    rate: number;
    user: { name: string } | null;
};

type FeedbackEntry = {
    id: number;
    text: string;
    user: { name: string } | null;
};

type Props = {
    event: EventDetail;
    ratings: Rating[];
    feedback?: FeedbackEntry[];
};

function formatPrice(value: number | string): string {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        return "GRATIS";
    }

    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`;
}

export default function Show({ event, ratings, feedback = [] }: Props) {
    const { user } = useSharedProps();
    const [claimingId, setClaimingId] = useState<number | null>(null);
    const [freeQty, setFreeQty] = useState<number>(1);
    const [claimError, setClaimError] = useState<string | null>(null);

    const ratingAverage =
        ratings.length > 0
            ? (
                  ratings.reduce((total, rating) => total + rating.rate, 0) /
                  ratings.length
              ).toFixed(1)
            : null;

    const ownerName =
        event.organizers?.find((o) => o.role_event === "PENYELENGGARA")?.user
            ?.name ??
        event.organizers?.[0]?.user?.name ??
        "Penyelenggara Desa";

    const paidPrices = (event.tickets ?? [])
        .map((t) => Number(t.harga_tiket))
        .filter((n) => Number.isFinite(n) && n > 0);
    const minPrice = paidPrices.length > 0 ? Math.min(...paidPrices) : 0;
    const maxPrice = paidPrices.length > 0 ? Math.max(...paidPrices) : 0;
    const priceRange =
        event.jenis_event === "GRATIS"
            ? "Gratis"
            : paidPrices.length === 0
              ? "Berbayar"
              : minPrice === maxPrice
                ? formatPrice(minPrice)
                : `${formatPrice(minPrice)} – ${formatPrice(maxPrice)}`;

    const handleClaimFreeTicket = (ticketId: number, maxQty: number) => {
        const qty = Math.max(1, Math.min(freeQty, maxQty));
        setClaimError(null);
        setClaimingId(ticketId);

        router.post(
            `/checkout/${ticketId}`,
            { jumlah: qty },
            {
                onError: (errors) => {
                    setClaimError(
                        errors.jumlah ||
                            "Gagal menerbitkan tiket gratis. Silakan coba lagi.",
                    );
                },
                onFinish: () => setClaimingId(null),
            },
        );
    };

    return (
        <PublicLayout>
            <Head title={event.nama_event} />
            <article className="mx-auto w-[min(78rem,calc(100%-2rem))] pt-28 pb-20 sm:w-[min(78rem,calc(100%-3rem))]">
                <Link
                    href="/events"
                    className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-accent"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Kembali ke semua acara
                </Link>

                <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.85fr)]">
                    {/* Kolom Kiri: Tampilan Event Page + Mini Map */}
                    <div className="space-y-6">
                        <EventPagePreview
                            data={{
                                nama_event: event.nama_event,
                                deskripsi: event.deskripsi,
                                tanggal_mulai: event.tanggal_mulai,
                                tanggal_selesai: event.tanggal_selesai,
                                jenis_event: event.jenis_event,
                                status_event: event.status_event ?? "PUBLISHED",
                                max_peserta: event.max_peserta,
                                category_name: event.category?.nama_category,
                                desa_name: event.desa?.nama_desa,
                                desa_kabupaten: event.desa?.kabupaten,
                                lokasi_name: event.lokasi?.nama_tempat,
                                lokasi_alamat: event.lokasi?.alamat,
                                latitude: event.lokasi?.latitude,
                                longitude: event.lokasi?.longitude,
                                organizer_name: ownerName,
                                image_url: publicEventImageUrl(event),
                                tickets: (event.tickets ?? []).map((t) => ({
                                    id: t.id,
                                    nama_tiket: t.nama_tiket ?? "Tiket Acara",
                                    jenis_tiket: t.jenis_tiket,
                                    harga_tiket: t.harga_tiket,
                                    qty: t.qty ?? 0,
                                })),
                            }}
                        />

                        {feedback.length > 0 && (
                            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                                <h2 className="text-lg font-bold text-text">
                                    Ulasan Peserta
                                </h2>
                                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                    {feedback.map((entry) => (
                                        <article
                                            key={entry.id}
                                            className="rounded-xl border border-border bg-background p-4"
                                        >
                                            <p className="m-0 text-sm leading-relaxed text-text">
                                                “{entry.text}”
                                            </p>
                                            <span className="mt-2.5 block text-xs font-semibold text-muted">
                                                {entry.user?.name ?? "Warga"}
                                            </span>
                                        </article>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    {/* Kolom Kanan: Sticky Pilihan Tiket & Ringkasan Rating */}
                    <aside className="space-y-5 lg:sticky lg:top-24">
                        <section className="rounded-2xl border border-border bg-surface p-5">
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-base font-bold text-text">
                                    <Ticket
                                        aria-hidden="true"
                                        className="size-4 text-accent"
                                    />
                                    Pilihan Tiket
                                </h2>
                                <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-xs font-bold text-accent">
                                    {priceRange}
                                </span>
                            </div>

                            <p className="mt-1 text-xs text-muted">
                                {event.jenis_event === "GRATIS"
                                    ? "Acara ini gratis. Langsung klaim untuk mendapatkan bukti tiket tanpa pembayaran."
                                    : "Pilih jenis tiket yang tersedia untuk melanjutkan pemesanan."}
                            </p>

                            {claimError && (
                                <p
                                    role="alert"
                                    className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500"
                                >
                                    {claimError}
                                </p>
                            )}

                            {event.tickets && event.tickets.length > 0 ? (
                                <div className="mt-4 space-y-3">
                                    {event.tickets.map((ticket) => {
                                        const qtyAvailable = ticket.qty ?? 0;
                                        const available = qtyAvailable > 0;
                                        const isTicketFree =
                                            Number(ticket.harga_tiket) <= 0;

                                        if (isTicketFree) {
                                            return (
                                                <div
                                                    key={
                                                        ticket.id ??
                                                        ticket.nama_tiket ??
                                                        "free-ticket"
                                                    }
                                                    className="space-y-3 rounded-xl border border-border bg-background p-4"
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="text-sm font-bold text-text">
                                                                {ticket.nama_tiket ??
                                                                    "Tiket Gratis"}
                                                            </div>
                                                            <div className="text-xs text-muted">
                                                                Sisa kuota:{" "}
                                                                {qtyAvailable}{" "}
                                                                tiket
                                                            </div>
                                                        </div>
                                                        <span className="shrink-0 text-sm font-extrabold text-accent">
                                                            GRATIS
                                                        </span>
                                                    </div>

                                                    {ticket.id && available ? (
                                                        user ? (
                                                            <div className="space-y-2.5 border-t border-border pt-3">
                                                                <div className="flex items-center justify-between gap-2 text-xs">
                                                                    <label
                                                                        htmlFor={`free-qty-${ticket.id}`}
                                                                        className="font-medium text-muted"
                                                                    >
                                                                        Jumlah
                                                                        tiket
                                                                    </label>
                                                                    <input
                                                                        id={`free-qty-${ticket.id}`}
                                                                        type="number"
                                                                        min={1}
                                                                        max={Math.min(
                                                                            10,
                                                                            qtyAvailable,
                                                                        )}
                                                                        value={
                                                                            freeQty
                                                                        }
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            setFreeQty(
                                                                                Math.max(
                                                                                    1,
                                                                                    Number(
                                                                                        e
                                                                                            .target
                                                                                            .value,
                                                                                    ) ||
                                                                                        1,
                                                                                ),
                                                                            )
                                                                        }
                                                                        className="min-h-9 w-20 rounded-lg border border-border bg-surface px-2.5 text-center text-sm font-semibold text-text focus:border-accent focus:outline-none"
                                                                    />
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    disabled={
                                                                        claimingId ===
                                                                        ticket.id
                                                                    }
                                                                    onClick={() =>
                                                                        handleClaimFreeTicket(
                                                                            ticket.id!,
                                                                            qtyAvailable,
                                                                        )
                                                                    }
                                                                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
                                                                >
                                                                    <CheckCircle2 className="size-4" />
                                                                    {claimingId ===
                                                                    ticket.id
                                                                        ? "Menerbitkan tiket..."
                                                                        : "Ambil Tiket Gratis"}
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <Link
                                                                href={`/checkout/${ticket.id}`}
                                                                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]"
                                                            >
                                                                <CheckCircle2 className="size-4" />
                                                                Masuk & Ambil
                                                                Tiket Gratis
                                                            </Link>
                                                        )
                                                    ) : (
                                                        <span className="inline-block rounded-lg bg-elevated px-3 py-1.5 text-xs font-semibold text-muted">
                                                            Kuota Habis
                                                        </span>
                                                    )}
                                                </div>
                                            );
                                        }

                                        return (
                                            <div
                                                key={
                                                    ticket.id ??
                                                    ticket.nama_tiket ??
                                                    "ticket"
                                                }
                                                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
                                            >
                                                <div className="min-w-0">
                                                    <div className="truncate text-sm font-semibold text-text">
                                                        {ticket.nama_tiket ??
                                                            "Tiket Acara"}
                                                    </div>
                                                    <div className="text-xs text-muted">
                                                        {ticket.jenis_tiket && (
                                                            <span>
                                                                {
                                                                    ticket.jenis_tiket
                                                                }{" "}
                                                                •{" "}
                                                            </span>
                                                        )}
                                                        Stok tersisa:{" "}
                                                        {qtyAvailable}
                                                    </div>
                                                    <div className="mt-1 text-sm font-bold text-accent">
                                                        {formatPrice(
                                                            ticket.harga_tiket,
                                                        )}
                                                    </div>
                                                </div>
                                                {ticket.id && available ? (
                                                    <Link
                                                        href={`/checkout/${ticket.id}`}
                                                        className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                                    >
                                                        Pesan Tiket
                                                    </Link>
                                                ) : (
                                                    <span className="rounded-lg bg-elevated px-3 py-1.5 text-xs font-semibold text-muted">
                                                        Habis
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-muted">
                                    Tiket untuk acara ini belum tersedia.
                                </p>
                            )}
                        </section>

                        <section className="rounded-2xl border border-border bg-surface p-5">
                            <h2 className="flex items-center gap-2 text-base font-bold text-text">
                                <Star
                                    aria-hidden="true"
                                    className="size-4 text-accent"
                                />
                                Penilaian Warga
                            </h2>
                            {ratingAverage ? (
                                <div className="mt-3 flex items-baseline gap-2.5">
                                    <span className="text-3xl font-extrabold text-accent">
                                        {ratingAverage}
                                    </span>
                                    <span className="text-xs text-muted">
                                        dari 5 ({ratings.length} ulasan)
                                    </span>
                                </div>
                            ) : (
                                <p className="mt-2 text-sm text-muted">
                                    Belum ada ulasan peserta.
                                </p>
                            )}
                        </section>
                    </aside>
                </div>
            </article>
        </PublicLayout>
    );
}
