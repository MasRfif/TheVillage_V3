import "../../../../../resources/css/ticket-pass.css";
import { Head, Link } from "@inertiajs/react";
import {
    ArrowLeft,
    Calendar,
    Check,
    CheckCircle2,
    Clock3,
    Copy,
    MapPin,
    Moon,
    Printer,
    Sun,
    Ticket,
    Trees,
    User,
    Wallet,
} from "lucide-react";
import { useState } from "react";
import type { MouseEvent } from "react";
import { ParticleBurst } from "@/components/motion-primitives";
import { toggleVillageTheme } from "@/lib/theme-transition";
import TicketQrCode from "@/components/ticket-qr-code";
import { toast } from "@/lib/toast";

type IssuedTicket = {
    id: number;
    kode_tiket: string;
    status_tiket: string;
    tiket?: { nama_tiket: string } | null;
};

type InvoiceProps = {
    transaction: {
        id: number;
        tanggal_transaksi: string;
        status_pembayaran: string;
        total_harga: string;
        user: { name: string; email: string };
        details: {
            jumlah: number;
            subtotal: string;
            tiket: {
                nama_tiket: string;
                harga_tiket?: string | number;
                event?: {
                    nama_event: string;
                    tanggal_mulai?: string;
                    tanggal_selesai?: string;
                    category?: { nama_category: string } | null;
                    desa?: {
                        nama_desa: string;
                        kabupaten?: string | null;
                    } | null;
                    lokasi?: {
                        nama_tempat: string;
                        alamat?: string | null;
                    } | null;
                    images?: { image_url: string }[];
                } | null;
            };
        }[];
        tiket_users?: IssuedTicket[];
    };
    payment: {
        kode_pembayaran: string;
        status_payment: string;
        payment_method?: { nama_metode: string } | null;
    } | null;
};

function formatRupiah(amount: string | number): string {
    const val = Number(amount);
    if (!Number.isFinite(val) || val <= 0) {
        return "GRATIS";
    }

    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(val);
}

function formatEventDate(value?: string): { date: string; time: string } {
    if (!value) {
        return { date: "Jadwal menyusul", time: "" };
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return { date: value, time: "" };
    }

    const date = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(parsed);

    const time = new Intl.DateTimeFormat("id-ID", {
        hour: "2-digit",
        minute: "2-digit",
    }).format(parsed);

    return { date, time: `${time} WIB` };
}

function resolveEventBanner(path?: string | null): string {
    if (!path) {
        return "/assets/image.png";
    }

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

function statusDisplay(
    status: string,
    isFree: boolean,
): {
    label: string;
    paid: boolean;
} {
    if (isFree || status === "BERHASIL" || status === "AKTIF") {
        return {
            label: isFree ? "TIKET GRATIS AKTIF" : "TERKONFIRMASI",
            paid: true,
        };
    }

    return {
        label: status.replace(/_/g, " "),
        paid: false,
    };
}

export default function Invoice({ transaction, payment }: InvoiceProps) {
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [isDark, setIsDark] = useState(
        () =>
            typeof document !== "undefined" &&
            document.documentElement.classList.contains("dark"),
    );

    const detail = transaction.details[0];
    const event = detail?.tiket?.event;
    const isFree = Number(transaction.total_harga) <= 0;
    const bannerUrl = resolveEventBanner(event?.images?.[0]?.image_url);
    const schedule = formatEventDate(event?.tanggal_mulai);
    const locationTitle =
        event?.lokasi?.nama_tempat ??
        (event?.desa?.nama_desa
            ? `Desa ${event.desa.nama_desa}`
            : "Lokasi Acara");
    const locationSub = [
        event?.desa?.nama_desa ? `Desa ${event.desa.nama_desa}` : null,
        event?.desa?.kabupaten ?? null,
    ]
        .filter(Boolean)
        .join(", ");

    const ticketsToRender: IssuedTicket[] =
        transaction.tiket_users && transaction.tiket_users.length > 0
            ? transaction.tiket_users
            : [
                  {
                      id: transaction.id,
                      kode_tiket:
                          payment?.kode_pembayaran ??
                          `TV-INV-${transaction.id}`,
                      status_tiket: transaction.status_pembayaran,
                      tiket: detail?.tiket
                          ? { nama_tiket: detail.tiket.nama_tiket }
                          : null,
                  },
              ];

    const toggleTheme = (event: MouseEvent<HTMLButtonElement>) => {
        const next = !isDark;
        setIsDark(next);
        toggleVillageTheme(next, event);
    };

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);
            toast.success(`Kode tiket ${code} disalin ke clipboard.`);
            window.setTimeout(() => setCopiedCode(null), 1600);
        } catch {
            setCopiedCode(null);
        }
    };

    const isConfirmedCelebration =
        isFree ||
        transaction.status_pembayaran === "BERHASIL" ||
        transaction.status_pembayaran === "LUNAS";

    return (
        <main className="ticket-stage">
            <ParticleBurst active={isConfirmedCelebration} />
            <Head
                title={`E-Ticket #${transaction.id} - ${event?.nama_event ?? "The Village"}`}
            />

            {/* Kontrol minimal di layar saja (hilang total saat cetak / PDF) */}
            <div className="ticket-toolbar">
                <Link href="/profile" className="ticket-toolbar__back">
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    <span>Kembali ke Profil</span>
                </Link>

                <div className="ticket-toolbar__actions">
                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label={
                            isDark
                                ? "Ganti ke mode terang"
                                : "Ganti ke mode gelap"
                        }
                        aria-pressed={isDark}
                        className="ticket-toolbar__theme"
                    >
                        <Sun
                            aria-hidden="true"
                            className={`site-theme-icon ${isDark ? "site-theme-icon--hidden" : ""}`}
                        />
                        <Moon
                            aria-hidden="true"
                            className={`site-theme-icon ${isDark ? "" : "site-theme-icon--hidden"}`}
                        />
                    </button>
                    <button
                        type="button"
                        onClick={() => window.print()}
                        className="ticket-toolbar__print"
                    >
                        <Printer aria-hidden="true" className="size-4" />
                        <span>Cetak Tiket (Landscape)</span>
                    </button>
                </div>
            </div>

            {/* Daftar Tiket Resmi Landscape */}
            <section
                className="ticket-stack"
                aria-label="Tiket Resmi The Village"
            >
                {ticketsToRender.map((item, idx) => {
                    const status = statusDisplay(item.status_tiket, isFree);
                    const copied = copiedCode === item.kode_tiket;
                    const tierName =
                        item.tiket?.nama_tiket ??
                        detail?.tiket?.nama_tiket ??
                        "Tiket Masuk";
                    const unitPrice =
                        detail?.tiket?.harga_tiket ??
                        (ticketsToRender.length > 0
                            ? Number(transaction.total_harga) /
                              ticketsToRender.length
                            : transaction.total_harga);

                    return (
                        <article
                            key={item.id}
                            className="official-ticket"
                            aria-label={`Tiket ${idx + 1} untuk ${event?.nama_event ?? "Acara"}`}
                        >
                            {/* 1. Kotak Banner Foto Event di Paling Kiri */}
                            <div className="official-ticket__poster">
                                <img
                                    src={bannerUrl}
                                    alt={event?.nama_event ?? "Poster acara"}
                                    className="official-ticket__poster-img"
                                    onError={(error) => {
                                        error.currentTarget.onerror = null;
                                        error.currentTarget.src =
                                            "/assets/image.png";
                                    }}
                                />
                                <div
                                    className="official-ticket__poster-scrim"
                                    aria-hidden="true"
                                />

                                <span className="official-ticket__brand-chip">
                                    <Trees
                                        aria-hidden="true"
                                        className="size-3.5 text-accent"
                                    />
                                    <span>THE VILLAGE</span>
                                </span>

                                <div className="official-ticket__poster-foot">
                                    {event?.category?.nama_category && (
                                        <span className="official-ticket__category">
                                            {event.category.nama_category}
                                        </span>
                                    )}
                                    <span className="official-ticket__admit">
                                        Official Pass
                                    </span>
                                </div>
                            </div>

                            {/* 2. Isi Utama Tiket */}
                            <div className="official-ticket__body">
                                <div>
                                    <div className="official-ticket__top">
                                        <div className="official-ticket__kicker">
                                            <span>OFFICIAL E-TICKET</span>
                                            <span className="official-ticket__invoice-no">
                                                INV #{transaction.id}
                                            </span>
                                        </div>

                                        <span
                                            className={`official-ticket__status ${
                                                status.paid
                                                    ? "official-ticket__status--paid"
                                                    : "official-ticket__status--pending"
                                            }`}
                                        >
                                            {status.paid ? (
                                                <CheckCircle2
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                />
                                            ) : (
                                                <Clock3
                                                    aria-hidden="true"
                                                    className="size-3.5"
                                                />
                                            )}
                                            <span>{status.label}</span>
                                        </span>
                                    </div>

                                    <h1 className="official-ticket__headline">
                                        {event?.nama_event ?? "Acara Desa"}
                                    </h1>

                                    <p className="official-ticket__tier">
                                        <Ticket
                                            aria-hidden="true"
                                            className="size-4"
                                        />
                                        <span>{tierName}</span>
                                    </p>
                                </div>

                                <div className="official-ticket__grid">
                                    <div className="official-ticket__field">
                                        <span className="official-ticket__label">
                                            <Calendar
                                                aria-hidden="true"
                                                className="size-3.5 text-accent"
                                            />
                                            Tanggal & Waktu
                                        </span>
                                        <p className="official-ticket__value">
                                            {schedule.date}
                                        </p>
                                        {schedule.time && (
                                            <p className="official-ticket__subvalue">
                                                Mulai {schedule.time}
                                            </p>
                                        )}
                                    </div>

                                    <div className="official-ticket__field">
                                        <span className="official-ticket__label">
                                            <MapPin
                                                aria-hidden="true"
                                                className="size-3.5 text-accent"
                                            />
                                            Lokasi Acara
                                        </span>
                                        <p className="official-ticket__value">
                                            {locationTitle}
                                        </p>
                                        {locationSub && (
                                            <p className="official-ticket__subvalue">
                                                {locationSub}
                                            </p>
                                        )}
                                    </div>

                                    <div className="official-ticket__field">
                                        <span className="official-ticket__label">
                                            <User
                                                aria-hidden="true"
                                                className="size-3.5 text-accent"
                                            />
                                            Pemegang Tiket
                                        </span>
                                        <p className="official-ticket__value">
                                            {transaction.user.name}
                                        </p>
                                        <p className="official-ticket__subvalue">
                                            {transaction.user.email}
                                        </p>
                                    </div>

                                    <div className="official-ticket__field">
                                        <span className="official-ticket__label">
                                            <Wallet
                                                aria-hidden="true"
                                                className="size-3.5 text-accent"
                                            />
                                            Harga & Metode
                                        </span>
                                        <p className="official-ticket__value text-accent">
                                            {formatRupiah(unitPrice)}
                                        </p>
                                        <p className="official-ticket__subvalue">
                                            {isFree
                                                ? "Tanpa pembayaran"
                                                : (payment?.payment_method
                                                      ?.nama_metode ??
                                                  transaction.status_pembayaran)}
                                        </p>
                                    </div>
                                </div>

                                <div className="official-ticket__note">
                                    <span>
                                        Tunjukkan QR code ini kepada panitia di
                                        pintu masuk acara.
                                    </span>
                                    {!isFree && payment?.kode_pembayaran && (
                                        <span className="official-ticket__paycode">
                                            {payment.kode_pembayaran}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Garis Perforasi Sobekan */}
                            <div
                                className="official-ticket__divider"
                                aria-hidden="true"
                            />

                            {/* 3. Stub Kanan: QR Code Resmi + Serial Tiket */}
                            <div className="official-ticket__stub">
                                <div className="official-ticket__qr-frame">
                                    <TicketQrCode
                                        value={item.kode_tiket}
                                        size={134}
                                    />
                                </div>

                                <p className="official-ticket__code">
                                    {item.kode_tiket}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => copyCode(item.kode_tiket)}
                                    className="official-ticket__copy"
                                >
                                    {copied ? (
                                        <>
                                            <Check
                                                aria-hidden="true"
                                                className="size-3.5 text-accent"
                                            />
                                            <span>Tersalin</span>
                                        </>
                                    ) : (
                                        <>
                                            <Copy
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            <span>Salin Kode</span>
                                        </>
                                    )}
                                </button>

                                <p className="official-ticket__seat-meta">
                                    Admit One ({idx + 1} /{" "}
                                    {ticketsToRender.length})
                                </p>
                            </div>
                        </article>
                    );
                })}
            </section>
        </main>
    );
}
