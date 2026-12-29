import { Head, Link, router, useForm } from "@inertiajs/react";
import {
    ArrowLeft,
    CheckCircle2,
    MessageSquarePlus,
    Star,
    Ticket,
    X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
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

type ReviewItem = {
    id: number;
    user_name: string;
    rate: number | null;
    text: string;
    created_at?: string | null;
};

type Props = {
    event: EventDetail;
    ratings: Rating[];
    feedback?: FeedbackEntry[];
    reviews?: ReviewItem[];
    ratingSummary?: {
        average: number | null;
        count: number;
    };
    canReview?: boolean;
    userReview?: {
        rate: number;
        text: string;
    } | null;
};

const RATING_LABELS: Record<number, string> = {
    1: "Kurang Memuaskan",
    2: "Cukup",
    3: "Baik",
    4: "Sangat Baik",
    5: "Luar Biasa",
};

function formatPrice(value: number | string): string {
    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        return "GRATIS";
    }

    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`;
}

function formatReviewDate(iso?: string | null): string {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(d);
}

function StarDisplay({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
    const rounded = Math.round(value);
    const cls = size === "md" ? "size-4" : "size-3.5";
    return (
        <span className="inline-flex items-center gap-0.5" aria-label={`${value} dari 5 bintang`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    aria-hidden="true"
                    className={`${cls} ${
                        star <= rounded
                            ? "fill-accent text-accent"
                            : "text-muted/35"
                    }`}
                />
            ))}
        </span>
    );
}

export default function Show({
    event,
    ratings,
    feedback = [],
    reviews,
    ratingSummary,
    canReview = false,
    userReview = null,
}: Props) {
    const { user } = useSharedProps();
    const [claimingId, setClaimingId] = useState<number | null>(null);
    const [freeQty, setFreeQty] = useState<number>(1);
    const [claimError, setClaimError] = useState<string | null>(null);
    const [mobileReviewOpen, setMobileReviewOpen] = useState(false);
    const [hoverStar, setHoverStar] = useState<number>(0);

    const reviewForm = useForm({
        rate: userReview?.rate ?? 5,
        text: userReview?.text ?? "",
    });

    useEffect(() => {
        if (!mobileReviewOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileReviewOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileReviewOpen]);

    const ratingCount = ratingSummary?.count ?? ratings.length;
    const ratingAverage =
        ratingSummary?.average !== undefined && ratingSummary.average !== null
            ? Number(ratingSummary.average).toFixed(1)
            : ratings.length > 0
              ? (
                    ratings.reduce((total, rating) => total + rating.rate, 0) /
                    ratings.length
                ).toFixed(1)
              : null;

    const displayReviews: ReviewItem[] =
        reviews ??
        feedback.map((entry) => ({
            id: entry.id,
            user_name: entry.user?.name ?? "Warga",
            rate: null,
            text: entry.text,
            created_at: null,
        }));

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

    const handleReviewSubmit = (e: FormEvent) => {
        e.preventDefault();
        reviewForm.post(`/events/${event.id}/review`, {
            preserveScroll: true,
            onSuccess: () => {
                setMobileReviewOpen(false);
            },
        });
    };

    const activeStar = hoverStar || reviewForm.data.rate;

    const renderReviewFormFields = (idPrefix: string) => (
        <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
                <span className="block text-xs font-semibold text-muted">
                    Pilih Penilaian Bintang
                </span>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <div
                        className="inline-flex items-center gap-1"
                        onMouseLeave={() => setHoverStar(0)}
                    >
                        {[1, 2, 3, 4, 5].map((star) => {
                            const filled = star <= activeStar;
                            return (
                                <button
                                    key={star}
                                    type="button"
                                    onMouseEnter={() => setHoverStar(star)}
                                    onClick={() =>
                                        reviewForm.setData("rate", star)
                                    }
                                    aria-label={`Beri ${star} bintang`}
                                    className="inline-flex size-10 items-center justify-center rounded-lg transition hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-accent"
                                >
                                    <Star
                                        aria-hidden="true"
                                        className={`size-6 transition-colors ${
                                            filled
                                                ? "fill-accent text-accent"
                                                : "text-muted/40"
                                        }`}
                                    />
                                </button>
                            );
                        })}
                    </div>
                    <span className="text-xs font-semibold text-accent">
                        {activeStar}/5 • {RATING_LABELS[activeStar] ?? ""}
                    </span>
                </div>
                {reviewForm.errors.rate && (
                    <p role="alert" className="mt-1.5 text-xs text-red-500">
                        {reviewForm.errors.rate}
                    </p>
                )}
            </div>

            <div>
                <label
                    htmlFor={`${idPrefix}-review-text`}
                    className="block text-xs font-semibold text-muted"
                >
                    Ulasan & Pengalaman Anda
                </label>
                <textarea
                    id={`${idPrefix}-review-text`}
                    rows={3}
                    value={reviewForm.data.text}
                    onChange={(e) => reviewForm.setData("text", e.target.value)}
                    placeholder="Ceritakan pengalaman Anda mengikuti acara ini..."
                    className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-text placeholder:text-muted/70 focus:border-accent focus:outline-none"
                    required
                />
                {reviewForm.errors.text && (
                    <p role="alert" className="mt-1.5 text-xs text-red-500">
                        {reviewForm.errors.text}
                    </p>
                )}
                {(reviewForm.errors as Record<string, string>).review && (
                    <p role="alert" className="mt-1.5 text-xs text-red-500">
                        {(reviewForm.errors as Record<string, string>).review}
                    </p>
                )}
            </div>

            <button
                type="submit"
                disabled={reviewForm.processing}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto"
            >
                {reviewForm.processing
                    ? "Menyimpan ulasan..."
                    : userReview
                      ? "Perbarui Ulasan"
                      : "Kirim Ulasan"}
            </button>
        </form>
    );

    return (
        <PublicLayout>
            <Head title={event.nama_event} />
            <article className="mx-auto w-full max-w-[78rem] px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20">
                <Link
                    href="/events"
                    className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-accent"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Kembali ke semua acara
                </Link>

                <div className="grid grid-cols-1 items-start gap-6 sm:gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(19rem,0.85fr)]">
                    {/* Kolom Kiri: Tampilan Event Page + Mini Map + Ulasan Peserta */}
                    <div className="w-full min-w-0 space-y-6">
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

                        {/* Section Ulasan Peserta & Form Penilaian */}
                        <section className="w-full min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-lg font-bold text-text">
                                        Ulasan Peserta
                                    </h2>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                                        {ratingAverage ? (
                                            <>
                                                <StarDisplay
                                                    value={Number(ratingAverage)}
                                                    size="sm"
                                                />
                                                <span className="font-bold text-text">
                                                    {ratingAverage}
                                                </span>
                                                <span>
                                                    dari 5 ({ratingCount} penilaian)
                                                </span>
                                            </>
                                        ) : (
                                            <span>Belum ada penilaian</span>
                                        )}
                                    </div>
                                </div>

                                {/* Tombol Pop-up Khusus Mobile (< 768px) */}
                                {canReview && (
                                    <button
                                        type="button"
                                        onClick={() => setMobileReviewOpen(true)}
                                        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95 md:hidden"
                                    >
                                        <MessageSquarePlus
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        {userReview
                                            ? "Ubah Ulasan"
                                            : "Tulis Ulasan"}
                                    </button>
                                )}
                            </div>

                            {/* Form Inline Khusus Desktop / Laptop (>= 768px) */}
                            {canReview ? (
                                <div className="mt-5 hidden rounded-xl border border-border bg-background/60 p-4 md:block">
                                    <h3 className="mb-3 text-sm font-bold text-text">
                                        {userReview
                                            ? "Perbarui Ulasan Anda"
                                            : "Berikan Penilaian & Ulasan Anda"}
                                    </h3>
                                    {renderReviewFormFields("desktop")}
                                </div>
                            ) : user ? (
                                <p className="mt-4 rounded-xl border border-border bg-background/60 px-4 py-3 text-xs text-muted">
                                    Anda dapat memberikan rating dan ulasan
                                    setelah memesan atau mengklaim tiket acara
                                    ini.
                                </p>
                            ) : (
                                <p className="mt-4 rounded-xl border border-border bg-background/60 px-4 py-3 text-xs text-muted">
                                    <Link
                                        href="/login"
                                        className="font-semibold text-accent hover:underline"
                                    >
                                        Masuk ke akun Anda
                                    </Link>{" "}
                                    dan miliki tiket acara ini untuk menulis
                                    ulasan.
                                </p>
                            )}

                            {/* Daftar Ulasan */}
                            {displayReviews.length > 0 ? (
                                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    {displayReviews.map((entry) => (
                                        <article
                                            key={entry.id}
                                            className="min-w-0 rounded-xl border border-border bg-background p-4"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="truncate text-xs font-bold text-text">
                                                    {entry.user_name}
                                                </span>
                                                {entry.rate !== null && (
                                                    <StarDisplay
                                                        value={entry.rate}
                                                        size="sm"
                                                    />
                                                )}
                                            </div>
                                            <p className="mt-2 break-words text-sm leading-relaxed text-text">
                                                “{entry.text}”
                                            </p>
                                            {entry.created_at && (
                                                <span className="mt-2 block text-[11px] text-muted">
                                                    {formatReviewDate(
                                                        entry.created_at,
                                                    )}
                                                </span>
                                            )}
                                        </article>
                                    ))}
                                </div>
                            ) : (
                                <p className="mt-5 text-sm text-muted">
                                    Belum ada ulasan peserta untuk acara ini.
                                </p>
                            )}
                        </section>
                    </div>

                    {/* Kolom Kanan: Sticky Pilihan Tiket & Ringkasan Rating */}
                    <aside className="w-full min-w-0 space-y-5 lg:sticky lg:top-24">
                        <section className="w-full min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-base font-bold text-text">
                                    <Ticket
                                        aria-hidden="true"
                                        className="size-4 shrink-0 text-accent"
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
                                                        <div className="min-w-0 flex-1">
                                                            <div className="break-words text-sm font-bold text-text">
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
                                                className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="min-w-0 flex-1">
                                                    <div className="break-words text-sm font-semibold text-text">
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
                                                        className="inline-flex min-h-10 w-full shrink-0 items-center justify-center rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95 sm:w-auto"
                                                    >
                                                        Pesan Tiket
                                                    </Link>
                                                ) : (
                                                    <span className="self-start rounded-lg bg-elevated px-3 py-1.5 text-xs font-semibold text-muted sm:self-center">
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

                        <section className="w-full min-w-0 rounded-2xl border border-border bg-surface p-4 sm:p-5">
                            <h2 className="flex items-center gap-2 text-base font-bold text-text">
                                <Star
                                    aria-hidden="true"
                                    className="size-4 shrink-0 text-accent"
                                />
                                Penilaian Warga
                            </h2>
                            {ratingAverage ? (
                                <div className="mt-3 space-y-1.5">
                                    <div className="flex items-baseline gap-2.5">
                                        <span className="text-3xl font-extrabold text-accent">
                                            {ratingAverage}
                                        </span>
                                        <span className="text-xs text-muted">
                                            dari 5 ({ratingCount} ulasan)
                                        </span>
                                    </div>
                                    <StarDisplay
                                        value={Number(ratingAverage)}
                                        size="md"
                                    />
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

            {/* Pop-up Modal Ulasan untuk Mode Mobile (< 768px) */}
            {mobileReviewOpen && canReview && (
                <div
                    className="village-modal-backdrop fixed inset-0 z-[999] flex items-end justify-center bg-black/65 p-0 backdrop-blur-xs sm:items-center sm:p-4 md:hidden"
                    onClick={(e) => {
                        if (
                            !reviewForm.processing &&
                            e.target === e.currentTarget
                        ) {
                            setMobileReviewOpen(false);
                        }
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="mobile-review-title"
                        className="village-modal-panel w-full max-w-lg rounded-t-2xl border border-border bg-surface p-5 text-text shadow-2xl sm:rounded-2xl"
                    >
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h3
                                id="mobile-review-title"
                                className="text-base font-bold text-text"
                            >
                                {userReview
                                    ? "Perbarui Ulasan Anda"
                                    : "Tulis Ulasan Acara"}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setMobileReviewOpen(false)}
                                aria-label="Tutup pop-up ulasan"
                                className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-elevated text-muted transition hover:text-text"
                            >
                                <X className="size-4" />
                            </button>
                        </div>
                        {renderReviewFormFields("mobile")}
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
