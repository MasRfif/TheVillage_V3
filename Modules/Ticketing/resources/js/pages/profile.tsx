import { Head, Link, useForm } from "@inertiajs/react";
import {
    CalendarDays,
    Camera,
    Check,
    Copy,
    LayoutDashboard,
    MapPin,
    Phone,
    ReceiptText,
    Settings,
    ShoppingBag,
    Ticket,
    Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import PublicLayout from "@/layouts/public-layout";
import { toast } from "@/lib/toast";

type DesaOption = {
    id: number;
    nama_desa: string;
    kabupaten: string;
};

type TicketRow = {
    id: number;
    kode_tiket: string;
    status_tiket: string;
    transaksi_id: number;
    tiket: {
        nama_tiket: string;
        harga_tiket?: string | number;
        event?: {
            id?: number;
            nama_event: string;
            tanggal_mulai?: string;
            lokasi?: { nama_tempat: string } | null;
            images?: { image_url: string }[];
        } | null;
    };
};

type TransactionDetailRow = {
    id: number;
    jumlah: number;
    subtotal: string;
    tiket?: {
        nama_tiket: string;
        event?: {
            nama_event: string;
            images?: { image_url: string }[];
        } | null;
    } | null;
    produk?: {
        nama_produk: string;
    } | null;
};

type TransactionRow = {
    id: number;
    tanggal_transaksi: string;
    total_harga: string;
    status_pembayaran: string;
    details?: TransactionDetailRow[];
    payments?: {
        kode_pembayaran: string;
        status_payment: string;
        payment_method?: { nama_metode: string } | null;
    }[];
};

type ProfileUser = {
    id?: number;
    name: string;
    email: string;
    role?: string;
    id_desa?: number | null;
    desa?: { id: number; nama_desa: string; kabupaten: string } | null;
    alamat?: string | null;
    rt?: string | null;
    rw?: string | null;
    no_hp?: string | null;
    avatar_url?: string | null;
};

type PendingInvitation = {
    id: number;
    token: string;
    event_name: string;
    inviter_name: string;
    role_label: string;
    url: string;
};

type ProfileProps = {
    user: ProfileUser;
    desas?: DesaOption[];
    tab: string;
    tickets: TicketRow[];
    transactions: TransactionRow[];
    pendingInvitations?: PendingInvitation[];
};

const money = (amount: string | number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(amount));

const formatDate = (value?: string) => {
    if (!value) return "";

    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
};

function resolveImage(path?: string | null): string {
    if (!path) return "/assets/image.png";

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

function roleDisplay(role?: string): string {
    switch (role) {
        case "ADMIN_BG":
            return "Admin BG";
        case "ADMIN_SYSTEM":
            return "Admin System";
        case "PENYELENGGARA":
            return "Penyelenggara";
        default:
            return "Warga Desa";
    }
}

export default function Profile({
    user,
    desas = [],
    tab,
    tickets,
    transactions,
    pendingInvitations = [],
}: ProfileProps) {
    const [activeTab, setActiveTab] = useState<string>(
        tab === "transactions" || tab === "settings" ? tab : "tickets",
    );
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(
        user.avatar_url ?? null,
    );
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const form = useForm<{
        name: string;
        no_hp: string;
        id_desa: string;
        alamat: string;
        rt: string;
        rw: string;
        avatar: File | null;
        remove_avatar: boolean;
    }>({
        name: user.name ?? "",
        no_hp: user.no_hp ?? "",
        id_desa: user.id_desa ? String(user.id_desa) : "",
        alamat: user.alamat ?? "",
        rt: user.rt ?? "",
        rw: user.rw ?? "",
        avatar: null,
        remove_avatar: false,
    });

    useEffect(() => {
        if (tab === "tickets" || tab === "transactions" || tab === "settings") {
            setActiveTab(tab);
        }
    }, [tab]);

    useEffect(() => {
        setAvatarPreview(user.avatar_url ?? null);
    }, [user.avatar_url]);

    const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0] ?? null;
        if (!file) return;

        form.setData("avatar", file);
        form.setData("remove_avatar", false);
        setAvatarPreview(URL.createObjectURL(file));
        setActiveTab("settings");
    };

    const handleRemoveAvatar = () => {
        form.setData("avatar", null);
        form.setData("remove_avatar", true);
        setAvatarPreview(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSaveProfile = (event: FormEvent) => {
        event.preventDefault();
        form.post("/profile", {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.setData("avatar", null);
                form.setData("remove_avatar", false);
            },
        });
    };

    const handleCopyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);
            toast.success(`Kode tiket ${code} disalin ke clipboard.`);
            window.setTimeout(() => setCopiedCode(null), 1600);
        } catch {
            setCopiedCode(null);
        }
    };

    const isAdminOrOrganizer =
        user.role === "ADMIN_BG" ||
        user.role === "ADMIN_SYSTEM" ||
        user.role === "PENYELENGGARA";

    const dashboardHref =
        user.role === "ADMIN_BG" || user.role === "ADMIN_SYSTEM"
            ? "/admin"
            : "/organizer";

    const domisili = [
        user.alamat,
        user.rt || user.rw ? `RT ${user.rt || "-"} / RW ${user.rw || "-"}` : null,
        user.desa ? `Desa ${user.desa.nama_desa}, ${user.desa.kabupaten}` : null,
    ]
        .filter(Boolean)
        .join(", ");

    return (
        <PublicLayout>
            <Head title="Profil Saya" />

            <section className="profile-page">
                <FlashMessage />

                {pendingInvitations.length > 0 && (
                    <section className="space-y-3 rounded-2xl border border-accent/40 bg-accent/10 p-5">
                        <h2 className="m-0 text-sm font-bold text-accent">
                            Undangan Staf Menunggu Konfirmasi ({pendingInvitations.length})
                        </h2>
                        <div className="space-y-2.5">
                            {pendingInvitations.map((inv) => (
                                <div
                                    key={inv.id}
                                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-3.5 text-sm"
                                >
                                    <div>
                                        <p className="m-0 font-semibold text-text">
                                            {inv.event_name}
                                        </p>
                                        <p className="m-0 text-xs text-muted">
                                            Diundang oleh {inv.inviter_name} sebagai{" "}
                                            <strong className="text-accent">
                                                {inv.role_label}
                                            </strong>
                                        </p>
                                    </div>
                                    <Link
                                        href={inv.url}
                                        className="inline-flex min-h-9 items-center rounded-lg bg-accent px-4 text-xs font-semibold text-white transition hover:bg-accent-hover"
                                    >
                                        Buka Undangan
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Header Profil Pengguna */}
                <header className="profile-hero">
                    <div className="profile-hero__identity">
                        <div className="profile-avatar-wrap">
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt={user.name}
                                    className="profile-avatar-img"
                                />
                            ) : (
                                <div className="profile-avatar-fallback">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="profile-avatar-edit"
                                aria-label="Ganti foto profil"
                                title="Ganti foto profil"
                            >
                                <Camera
                                    aria-hidden="true"
                                    className="size-4"
                                />
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/png,image/jpeg,image/webp"
                                className="sr-only"
                                onChange={handleAvatarChange}
                            />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="m-0 text-2xl font-bold text-text sm:text-3xl">
                                    {user.name}
                                </h1>
                                <span className="rounded-full border border-accent/30 bg-accent/15 px-3 py-0.5 text-xs font-semibold text-accent">
                                    {roleDisplay(user.role)}
                                </span>
                            </div>
                            <p className="m-0 text-sm text-muted">
                                {user.email}
                            </p>
                            <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs text-muted">
                                {domisili && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin
                                            aria-hidden="true"
                                            className="size-3.5 text-accent"
                                        />
                                        {domisili}
                                    </span>
                                )}
                                {user.no_hp && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone
                                            aria-hidden="true"
                                            className="size-3.5 text-accent"
                                        />
                                        {user.no_hp}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="profile-hero__actions">
                        <div className="profile-summary-pills">
                            <div>
                                <strong>{tickets.length}</strong>
                                <span>Tiket</span>
                            </div>
                            <div>
                                <strong>{transactions.length}</strong>
                                <span>Pembelian</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveTab("settings")}
                                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-elevated px-4 text-sm font-semibold text-text transition hover:border-accent active:scale-95"
                            >
                                <Settings
                                    aria-hidden="true"
                                    className="size-4"
                                />
                                Edit Profil
                            </button>
                            {isAdminOrOrganizer && (
                                <Link
                                    href={dashboardHref}
                                    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                >
                                    <LayoutDashboard
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Buka Dashboard
                                </Link>
                            )}
                        </div>
                    </div>
                </header>

                {/* Navigasi Tab Profil */}
                <div
                    role="tablist"
                    aria-label="Bagian profil pengguna"
                    className="profile-tabs"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "tickets"}
                        onClick={() => setActiveTab("tickets")}
                        className={`profile-tab ${activeTab === "tickets" ? "profile-tab--active" : ""}`}
                    >
                        <Ticket aria-hidden="true" className="size-4" />
                        Tiket Saya ({tickets.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "transactions"}
                        onClick={() => setActiveTab("transactions")}
                        className={`profile-tab ${activeTab === "transactions" ? "profile-tab--active" : ""}`}
                    >
                        <ShoppingBag aria-hidden="true" className="size-4" />
                        Daftar Pembelian ({transactions.length})
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={activeTab === "settings"}
                        onClick={() => setActiveTab("settings")}
                        className={`profile-tab ${activeTab === "settings" ? "profile-tab--active" : ""}`}
                    >
                        <Settings aria-hidden="true" className="size-4" />
                        Pengaturan Profil
                    </button>
                </div>

                {/* Tab 1: Tiket Saya */}
                {activeTab === "tickets" && (
                    <div className="village-tab-panel space-y-4">
                        {tickets.length > 0 ? (
                            <div className="grid gap-4 md:grid-cols-2">
                                {tickets.map((ticket) => {
                                    const poster = resolveImage(
                                        ticket.tiket.event?.images?.[0]
                                            ?.image_url,
                                    );
                                    const isCopied =
                                        copiedCode === ticket.kode_tiket;

                                    return (
                                        <article
                                            key={ticket.id}
                                            className="profile-ticket-card"
                                        >
                                            <img
                                                src={poster}
                                                alt=""
                                                className="profile-ticket-card__thumb"
                                                onError={(error) => {
                                                    error.currentTarget.onerror =
                                                        null;
                                                    error.currentTarget.src =
                                                        "/assets/image.png";
                                                }}
                                            />
                                            <div className="min-w-0 flex-1 space-y-2">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="rounded-md bg-elevated px-2.5 py-0.5 text-xs font-semibold text-accent">
                                                        {ticket.status_tiket}
                                                    </span>
                                                    {ticket.tiket.event
                                                        ?.tanggal_mulai && (
                                                        <span className="text-xs text-muted">
                                                            {formatDate(
                                                                ticket.tiket
                                                                    .event
                                                                    .tanggal_mulai,
                                                            )}
                                                        </span>
                                                    )}
                                                </div>

                                                <h2 className="m-0 truncate text-base font-bold text-text">
                                                    {ticket.tiket.event
                                                        ?.nama_event ?? "Acara"}
                                                </h2>
                                                <p className="m-0 text-xs text-muted">
                                                    {ticket.tiket.nama_tiket}
                                                </p>

                                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleCopyCode(
                                                                ticket.kode_tiket,
                                                            )
                                                        }
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 py-1 font-mono text-xs font-semibold text-text transition hover:border-accent active:scale-95"
                                                        title="Salin kode tiket"
                                                    >
                                                        <span>
                                                            {ticket.kode_tiket}
                                                        </span>
                                                        <span className="relative grid size-3.5 place-items-center">
                                                            <Copy
                                                                aria-hidden="true"
                                                                className={`absolute size-3.5 transition duration-200 ${
                                                                    isCopied
                                                                        ? "scale-75 opacity-0 blur-[2px]"
                                                                        : ""
                                                                }`}
                                                            />
                                                            <Check
                                                                aria-hidden="true"
                                                                className={`absolute size-3.5 text-accent transition duration-200 ${
                                                                    isCopied
                                                                        ? ""
                                                                        : "scale-75 opacity-0 blur-[2px]"
                                                                }`}
                                                            />
                                                        </span>
                                                    </button>

                                                    <Link
                                                        href={`/invoice/${ticket.transaksi_id}`}
                                                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
                                                    >
                                                        <ReceiptText
                                                            aria-hidden="true"
                                                            className="size-3.5"
                                                        />
                                                        Lihat Invoice
                                                    </Link>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
                                <Ticket
                                    aria-hidden="true"
                                    className="mx-auto size-8 text-accent"
                                />
                                <p className="mt-3 font-bold text-text">
                                    Belum ada tiket aktif
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    Tiket dari acara desa yang kamu pesan akan
                                    tampil di sini.
                                </p>
                                <Link
                                    href="/events"
                                    className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                >
                                    Jelajahi acara
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 2: Daftar Pembelian / Transaksi */}
                {activeTab === "transactions" && (
                    <div className="village-tab-panel space-y-4">
                        {transactions.length > 0 ? (
                            <div className="space-y-3">
                                {transactions.map((transaction) => {
                                    const payment = transaction.payments?.[0];
                                    const details = transaction.details ?? [];

                                    return (
                                        <article
                                            key={transaction.id}
                                            className="rounded-2xl border border-border bg-surface p-5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
                                                <div>
                                                    <h2 className="m-0 text-base font-bold text-text">
                                                        Pesanan #{transaction.id}
                                                    </h2>
                                                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
                                                        <CalendarDays
                                                            aria-hidden="true"
                                                            className="size-3.5"
                                                        />
                                                        {formatDate(
                                                            transaction.tanggal_transaksi,
                                                        )}
                                                        {payment?.payment_method
                                                            ?.nama_metode && (
                                                            <span>
                                                                (
                                                                {
                                                                    payment
                                                                        .payment_method
                                                                        .nama_metode
                                                                }
                                                                )
                                                            </span>
                                                        )}
                                                    </p>
                                                </div>
                                                <span className="rounded-full border border-border bg-elevated px-3 py-1 text-xs font-semibold text-accent">
                                                    {
                                                        transaction.status_pembayaran
                                                    }
                                                </span>
                                            </div>

                                            {details.length > 0 && (
                                                <ul className="m-0 divide-y divide-border p-0 list-none">
                                                    {details.map((item) => (
                                                        <li
                                                            key={item.id}
                                                            className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                                                        >
                                                            <div>
                                                                <span className="block font-semibold text-text">
                                                                    {item.tiket
                                                                        ?.event
                                                                        ?.nama_event ??
                                                                        item
                                                                            .produk
                                                                            ?.nama_produk ??
                                                                        "Item Pesanan"}
                                                                </span>
                                                                <span className="text-xs text-muted">
                                                                    {item.tiket
                                                                        ?.nama_tiket ??
                                                                        "Produk Acara"}{" "}
                                                                    ×{" "}
                                                                    {
                                                                        item.jumlah
                                                                    }
                                                                </span>
                                                            </div>
                                                            <span className="font-semibold text-text">
                                                                {money(
                                                                    item.subtotal,
                                                                )}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}

                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                                                <div>
                                                    <span className="block text-xs text-muted">
                                                        Total pembayaran
                                                    </span>
                                                    <span className="text-base font-bold text-accent">
                                                        {money(
                                                            transaction.total_harga,
                                                        )}
                                                    </span>
                                                </div>
                                                <Link
                                                    href={`/invoice/${transaction.id}`}
                                                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-elevated px-4 text-sm font-semibold text-text transition hover:border-accent active:scale-95"
                                                >
                                                    <ReceiptText
                                                        aria-hidden="true"
                                                        className="size-4"
                                                    />
                                                    Lihat Invoice
                                                </Link>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-border bg-surface px-6 py-12 text-center">
                                <ShoppingBag
                                    aria-hidden="true"
                                    className="mx-auto size-8 text-accent"
                                />
                                <p className="mt-3 font-bold text-text">
                                    Belum ada riwayat pembelian
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    Daftar tiket atau barang yang kamu beli akan
                                    tercatat di sini.
                                </p>
                            </div>
                        )}
                    </div>
                )}

                {/* Tab 3: Edit Profil & Foto */}
                {activeTab === "settings" && (
                    <form
                        onSubmit={handleSaveProfile}
                        className="village-tab-panel rounded-2xl border border-border bg-surface p-6 space-y-6"
                    >
                        <div className="flex flex-wrap items-center gap-5 border-b border-border pb-6">
                            {avatarPreview ? (
                                <img
                                    src={avatarPreview}
                                    alt={user.name}
                                    className="size-20 rounded-full border-2 border-accent object-cover"
                                />
                            ) : (
                                <div className="grid size-20 place-items-center rounded-full bg-elevated text-2xl font-bold text-accent">
                                    {user.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                            <div className="space-y-2">
                                <h2 className="m-0 text-base font-bold text-text">
                                    Foto Profil
                                </h2>
                                <p className="m-0 text-xs text-muted">
                                    Format JPG, PNG, atau WEBP maksimal 2 MB.
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            fileInputRef.current?.click()
                                        }
                                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                    >
                                        <Camera
                                            aria-hidden="true"
                                            className="size-3.5"
                                        />
                                        Pilih Foto Baru
                                    </button>
                                    {avatarPreview && (
                                        <button
                                            type="button"
                                            onClick={handleRemoveAvatar}
                                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3.5 text-xs font-semibold text-red-500 transition hover:border-red-500 active:scale-95"
                                        >
                                            <Trash2
                                                aria-hidden="true"
                                                className="size-3.5"
                                            />
                                            Hapus Foto
                                        </button>
                                    )}
                                </div>
                                {form.errors.avatar && (
                                    <p className="m-0 text-xs text-red-500">
                                        {form.errors.avatar}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="profile-name"
                                    className="text-sm font-semibold text-text"
                                >
                                    Nama Lengkap
                                </label>
                                <input
                                    id="profile-name"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData("name", e.target.value)
                                    }
                                    className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                    required
                                />
                                {form.errors.name && (
                                    <p className="m-0 text-xs text-red-500">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="profile-phone"
                                    className="text-sm font-semibold text-text"
                                >
                                    Nomor HP / WhatsApp
                                </label>
                                <input
                                    id="profile-phone"
                                    type="tel"
                                    value={form.data.no_hp}
                                    onChange={(e) =>
                                        form.setData("no_hp", e.target.value)
                                    }
                                    placeholder="08xxxxxxxxxx"
                                    className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                />
                                {form.errors.no_hp && (
                                    <p className="m-0 text-xs text-red-500">
                                        {form.errors.no_hp}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-1.5">
                                <label
                                    htmlFor="profile-desa"
                                    className="text-sm font-semibold text-text"
                                >
                                    Desa Domisili
                                </label>
                                <select
                                    id="profile-desa"
                                    value={form.data.id_desa}
                                    onChange={(e) =>
                                        form.setData("id_desa", e.target.value)
                                    }
                                    className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                >
                                    <option value="">Pilih desa</option>
                                    {desas.map((desa) => (
                                        <option key={desa.id} value={desa.id}>
                                            Desa {desa.nama_desa} (
                                            {desa.kabupaten})
                                        </option>
                                    ))}
                                </select>
                                {form.errors.id_desa && (
                                    <p className="m-0 text-xs text-red-500">
                                        {form.errors.id_desa}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="profile-rt"
                                        className="text-sm font-semibold text-text"
                                    >
                                        RT
                                    </label>
                                    <input
                                        id="profile-rt"
                                        value={form.data.rt}
                                        onChange={(e) =>
                                            form.setData("rt", e.target.value)
                                        }
                                        placeholder="01"
                                        className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                    />
                                </div>
                                <div className="grid gap-1.5">
                                    <label
                                        htmlFor="profile-rw"
                                        className="text-sm font-semibold text-text"
                                    >
                                        RW
                                    </label>
                                    <input
                                        id="profile-rw"
                                        value={form.data.rw}
                                        onChange={(e) =>
                                            form.setData("rw", e.target.value)
                                        }
                                        placeholder="02"
                                        className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid gap-1.5 sm:col-span-2">
                                <label
                                    htmlFor="profile-alamat"
                                    className="text-sm font-semibold text-text"
                                >
                                    Alamat Lengkap
                                </label>
                                <input
                                    id="profile-alamat"
                                    value={form.data.alamat}
                                    onChange={(e) =>
                                        form.setData("alamat", e.target.value)
                                    }
                                    placeholder="Nama jalan, gang, atau nomor rumah"
                                    className="min-h-11 rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                                />
                                {form.errors.alamat && (
                                    <p className="m-0 text-xs text-red-500">
                                        {form.errors.alamat}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-accent px-6 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95 disabled:opacity-60"
                            >
                                {form.processing
                                    ? "Menyimpan..."
                                    : "Simpan Perubahan"}
                            </button>
                        </div>
                    </form>
                )}
            </section>
        </PublicLayout>
    );
}
