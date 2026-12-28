import {
    Calendar,
    ExternalLink,
    MapPin,
    Tag,
    Ticket,
    Users,
} from "lucide-react";

export type EventPreviewData = {
    nama_event: string;
    deskripsi: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    jenis_event: string;
    status_event?: string;
    max_peserta: number | string;
    category_name?: string | null;
    desa_name?: string | null;
    desa_kabupaten?: string | null;
    lokasi_name?: string | null;
    lokasi_alamat?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
    organizer_name?: string | null;
    image_url?: string | null;
    tickets?: {
        id?: number;
        nama_tiket: string;
        jenis_tiket?: string;
        harga_tiket: number | string;
        qty: number | string;
    }[];
};

function formatRupiah(amount: number): string {
    return `Rp ${new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(amount)}`;
}

function priceRangeLabel(
    isFree: boolean,
    tickets?: EventPreviewData["tickets"],
): string {
    if (isFree) {
        return "Gratis";
    }

    const prices = (tickets ?? [])
        .map((t) => Number(t.harga_tiket))
        .filter((n) => Number.isFinite(n) && n > 0);

    if (prices.length === 0) {
        return "Berbayar";
    }

    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);

    return minPrice === maxPrice
        ? formatRupiah(minPrice)
        : `${formatRupiah(minPrice)} – ${formatRupiah(maxPrice)}`;
}

function formatDateRange(start?: string, end?: string): string {
    if (!start) {
        return "Tanggal pelaksanaan belum diisi";
    }

    const startDate = new Date(start);
    if (Number.isNaN(startDate.getTime())) {
        return start;
    }

    const fmtFull = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    if (!end) {
        return fmtFull.format(startDate);
    }

    const endDate = new Date(end);
    if (
        Number.isNaN(endDate.getTime()) ||
        startDate.toDateString() === endDate.toDateString()
    ) {
        return fmtFull.format(startDate);
    }

    return `${fmtFull.format(startDate)} — ${fmtFull.format(endDate)}`;
}

function statusBadgeText(status?: string): { label: string; tone: string } {
    switch (status) {
        case "PUBLISHED":
        case "APPROVED":
        case "AUTO_APPROVED":
            return {
                label: "Terbit",
                tone: "border-emerald-500/35 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
            };
        case "REJECTED":
            return {
                label: "Ditolak",
                tone: "border-red-500/35 bg-red-500/15 text-red-600 dark:text-red-400",
            };
        case "DRAFT":
            return {
                label: "Draf",
                tone: "border-border bg-elevated text-muted",
            };
        default:
            return {
                label: "Pratinjau / Pending",
                tone: "border-accent/35 bg-accent/15 text-accent",
            };
    }
}

export function buildMiniMapUrl(lat: number, lon: number): string {
    return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lon}`)}&hl=id&z=16&output=embed`;
}

export default function EventPagePreview({
    data,
    compact = false,
}: {
    data: EventPreviewData;
    compact?: boolean;
}) {
    const lat =
        data.latitude !== null &&
        data.latitude !== undefined &&
        data.latitude !== ""
            ? Number(data.latitude)
            : null;
    const lon =
        data.longitude !== null &&
        data.longitude !== undefined &&
        data.longitude !== ""
            ? Number(data.longitude)
            : null;
    const hasValidCoords =
        lat !== null &&
        lon !== null &&
        Number.isFinite(lat) &&
        Number.isFinite(lon) &&
        Math.abs(lat) <= 90 &&
        Math.abs(lon) <= 180;

    const status = statusBadgeText(data.status_event);
    const isFree = data.jenis_event === "GRATIS";
    const title = data.nama_event?.trim() || "Judul Acara Anda";
    const description =
        data.deskripsi?.trim() ||
        "Deskripsi lengkap acara akan tampil di sini secara otomatis saat Anda mengetik.";
    const desaLabel = data.desa_name
        ? `Desa ${data.desa_name}${data.desa_kabupaten ? `, ${data.desa_kabupaten}` : ""}`
        : "Desa belum dipilih";

    return (
        <div className="w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-surface text-text">
            {/* Poster Banner */}
            <div
                className={`relative w-full overflow-hidden bg-elevated ${
                    compact ? "h-44 sm:h-52" : "h-52 sm:h-72"
                }`}
            >
                <img
                    src={data.image_url || "/assets/image.png"}
                    alt={title}
                    className="h-full w-full object-cover"
                    onError={(error) => {
                        error.currentTarget.onerror = null;
                        error.currentTarget.src = "/assets/image.png";
                    }}
                />
            </div>

            {/* Header Badges & Title */}
            <div className="border-b border-border p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                        <Tag aria-hidden="true" className="size-3 shrink-0" />
                        <span className="truncate">
                            {data.category_name || "Kategori Acara"}
                        </span>
                    </span>
                    <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${status.tone}`}
                    >
                        {status.label}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
                        {priceRangeLabel(isFree, data.tickets)}
                    </span>
                </div>

                <h1
                    className={`mt-3 break-words font-extrabold tracking-tight text-text ${
                        compact ? "text-xl sm:text-3xl" : "text-2xl sm:text-4xl"
                    }`}
                >
                    {title}
                </h1>
                <p className="mt-1.5 text-sm text-muted">
                    oleh{" "}
                    <span className="font-semibold text-accent">
                        {data.organizer_name || "Penyelenggara Desa"}
                    </span>
                </p>
            </div>

            {/* Detail Acara */}
            <div className="border-b border-border p-4 sm:p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-text">
                    <Calendar
                        aria-hidden="true"
                        className="size-4 shrink-0 text-accent"
                    />
                    Detail Acara
                </h2>

                <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                        <Calendar
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-muted"
                        />
                        <div className="min-w-0 flex-1">
                            <dt className="text-xs text-muted">Tanggal</dt>
                            <dd className="break-words font-semibold text-text">
                                {formatDateRange(
                                    data.tanggal_mulai,
                                    data.tanggal_selesai,
                                )}
                            </dd>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <MapPin
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-muted"
                        />
                        <div className="min-w-0 flex-1">
                            <dt className="text-xs text-muted">Lokasi</dt>
                            <dd className="break-words font-semibold text-text">
                                {data.lokasi_name || "Lokasi belum ditentukan"}
                            </dd>
                            <dd className="break-words text-xs text-muted">
                                {desaLabel}
                            </dd>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Users
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0 text-muted"
                        />
                        <div className="min-w-0 flex-1">
                            <dt className="text-xs text-muted">Kapasitas</dt>
                            <dd className="font-semibold text-text">
                                {Number(data.max_peserta) > 0
                                    ? `${Number(data.max_peserta).toLocaleString("id-ID")} peserta`
                                    : "Belum ditentukan"}
                            </dd>
                        </div>
                    </div>
                </dl>
            </div>

            {/* Tentang Acara */}
            <div className="border-b border-border p-4 sm:p-6">
                <h2 className="text-base font-bold text-text">Tentang Acara</h2>
                <p className="mt-2.5 break-words whitespace-pre-line text-sm leading-relaxed text-muted">
                    {description}
                </p>
            </div>

            {/* Pratinjau Tiket */}
            {compact && (
                <div className="border-b border-border p-4 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-base font-bold text-text">
                            <Ticket
                                aria-hidden="true"
                                className="size-4 shrink-0 text-accent"
                            />
                            Pilihan Tiket
                        </h3>
                        <span className="text-xs font-semibold text-accent">
                            {priceRangeLabel(isFree, data.tickets)}
                        </span>
                    </div>

                    {isFree ? (
                        <div className="mt-3 flex flex-col gap-3 rounded-xl border border-border bg-background p-3.5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                                <div className="break-words text-sm font-semibold text-text">
                                    Tiket Gratis {title}
                                </div>
                                <div className="text-xs text-muted">
                                    Kuota otomatis:{" "}
                                    {Number(data.max_peserta) > 0
                                        ? `${Number(data.max_peserta).toLocaleString("id-ID")} tiket`
                                        : "0 tiket"}{" "}
                                    • Langsung terbit tanpa pembayaran
                                </div>
                            </div>
                            <span className="shrink-0 self-start rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white sm:self-center">
                                Ambil Tiket
                            </span>
                        </div>
                    ) : data.tickets && data.tickets.length > 0 ? (
                        <div className="mt-3 space-y-2.5">
                            {data.tickets.map((ticket, index) => (
                                <div
                                    key={ticket.id ?? index}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="truncate text-sm font-semibold text-text">
                                            {ticket.nama_tiket ||
                                                `Tiket #${index + 1}`}
                                        </div>
                                        <div className="text-xs text-muted">
                                            {ticket.jenis_tiket || "REGULER"} •
                                            Kuota {ticket.qty || 0}
                                        </div>
                                    </div>
                                    <span className="shrink-0 text-sm font-bold text-accent">
                                        {Number(ticket.harga_tiket) > 0
                                            ? formatRupiah(
                                                  Number(ticket.harga_tiket),
                                              )
                                            : "Rp 0"}
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="mt-2.5 text-xs text-muted">
                            Tambahkan minimal 1 jenis tiket berbayar di form
                            sebelah kiri.
                        </p>
                    )}
                </div>
            )}

            {/* Mini Map Lokasi */}
            <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 text-base font-bold text-text">
                        <MapPin
                            aria-hidden="true"
                            className="size-4 shrink-0 text-accent"
                        />
                        Lokasi
                    </h2>
                    {hasValidCoords && (
                        <a
                            href={`https://www.google.com/maps?q=${lat},${lon}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent hover:underline"
                        >
                            Buka di Google Maps
                            <ExternalLink
                                aria-hidden="true"
                                className="size-3.5"
                            />
                        </a>
                    )}
                </div>

                {hasValidCoords ? (
                    <div className="mt-3 w-full max-w-full overflow-hidden rounded-xl border border-border bg-elevated">
                        <iframe
                            title={`Peta ${data.lokasi_name || title}`}
                            src={buildMiniMapUrl(lat!, lon!)}
                            className="block h-52 w-full max-w-full border-0"
                            loading="lazy"
                        />
                    </div>
                ) : (
                    <div className="mt-3 flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-elevated/60 px-4 text-center text-xs text-muted">
                        <MapPin
                            aria-hidden="true"
                            className="mb-2 size-5 text-accent"
                        />
                        Pilih lokasi di peta atau tempel link Google Maps untuk
                        menampilkan peta kecil di sini.
                    </div>
                )}

                {data.lokasi_alamat && (
                    <p className="mt-2.5 break-words text-xs text-muted">
                        {data.lokasi_alamat}
                    </p>
                )}
            </div>
        </div>
    );
}
