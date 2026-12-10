import { Link } from "@inertiajs/react";

export type PublicEventTicket = {
    id?: number;
    nama_tiket?: string;
    harga_tiket: number | string;
    jenis_tiket?: string;
    qty?: number;
    tanggal_exp?: string | null;
};

export type PublicEvent = {
    id: number;
    nama_event: string;
    tanggal_mulai: string;
    jenis_event: "GRATIS" | "BERBAYAR";
    category: { nama_category: string } | null;
    desa: { nama_desa: string; kabupaten: string } | null;
    lokasi: { nama_tempat: string } | null;
    images: { image_url: string }[];
    tickets: PublicEventTicket[];
};

const fallbackImage = "/assets/image.png";

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

function formatPrice(value: number): string {
    return new Intl.NumberFormat("id-ID", {
        maximumFractionDigits: 0,
    }).format(value);
}

export function publicEventImageUrl(event: PublicEvent): string {
    const path = event.images[0]?.image_url;

    if (!path) {
        return fallbackImage;
    }

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

export default function PublicEventCard({ event }: { event: PublicEvent }) {
    const isFree = event.jenis_event === "GRATIS";
    const prices = event.tickets
        .map((ticket) => Number(ticket.harga_tiket))
        .filter((price) => Number.isFinite(price) && price > 0);
    const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
    const highestPrice = prices.length > 0 ? Math.max(...prices) : 0;
    const priceLabel = isFree
        ? "GRATIS"
        : lowestPrice === highestPrice
          ? `Rp ${formatPrice(lowestPrice)}`
          : `Rp ${formatPrice(lowestPrice)} – Rp ${formatPrice(highestPrice)}`;

    return (
        <Link
            href={`/events/${event.id}`}
            className="event-card"
            aria-label={`Lihat ${event.nama_event}`}
        >
            <div className="event-card__media">
                <img
                    src={publicEventImageUrl(event)}
                    alt=""
                    className="event-card__image"
                    onError={(error) => {
                        error.currentTarget.onerror = null;
                        error.currentTarget.src = fallbackImage;
                    }}
                />
                <span className="event-card__category">
                    {event.category?.nama_category ?? "Acara desa"}
                </span>
            </div>
            <div className="event-card__content">
                <span
                    className={`event-card__status ${isFree ? "event-card__status--free" : ""}`}
                >
                    {isFree ? "Gratis" : "Berbayar"}
                </span>
                <h3 className="event-card__title">{event.nama_event}</h3>
                <span className="event-card__date">
                    {formatDate(event.tanggal_mulai)}
                </span>
                <span className="event-card__location">
                    <span>{event.lokasi?.nama_tempat ?? "Lokasi menyusul"}</span>
                    {event.desa?.nama_desa && (
                        <span>{event.desa.nama_desa}</span>
                    )}
                </span>
                <span className="event-card__price">{priceLabel}</span>
            </div>
        </Link>
    );
}
