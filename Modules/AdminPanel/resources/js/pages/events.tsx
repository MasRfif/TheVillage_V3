import { Head, Link, router } from "@inertiajs/react";
import { Eye, X } from "lucide-react";
import { useState } from "react";
import { FlashMessage } from "@/components/alert-message";
import EventPagePreview from "@/components/event-page-preview";
import VillageLayout from "@/layouts/village-layout";

type EventRow = {
    id: number;
    nama_event: string;
    deskripsi: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    jenis_event: string;
    status_event: string;
    max_peserta: number;
    desa?: { nama_desa: string; kabupaten?: string | null } | null;
    category?: { nama_category: string } | null;
    lokasi?: {
        nama_tempat: string;
        alamat?: string | null;
        latitude?: number | string | null;
        longitude?: number | string | null;
    } | null;
    images?: { image_url: string }[];
    organizers?: { role_event: string; user?: { name: string } | null }[];
    tickets?: {
        id?: number;
        nama_tiket: string;
        jenis_tiket?: string;
        harga_tiket: number | string;
        qty: number | string;
    }[];
};

type EventsProps = {
    events: { data: EventRow[] };
    status: string | null;
};

function resolveImage(path?: string | null): string | null {
    if (!path) return null;

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

export default function Events({ events, status }: EventsProps) {
    const [reasons, setReasons] = useState<Record<number, string>>({});
    const [previewing, setPreviewing] = useState<EventRow | null>(null);

    const decide = (eventId: number, decision: "APPROVE" | "REJECT") => {
        router.post(
            "/admin/verify-event",
            {
                event_id: eventId,
                decision,
                ...(decision === "REJECT"
                    ? { reason: reasons[eventId]?.trim() ?? "" }
                    : {}),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (previewing?.id === eventId) {
                        setPreviewing(null);
                    }
                },
            },
        );
    };

    return (
        <VillageLayout
            breadcrumbs={[{ title: "Kelola Acara", href: "/admin/events" }]}
        >
            <Head title="Kelola Acara" />
            <div className="mx-auto max-w-6xl space-y-6">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted">Administrasi</p>
                        <h1 className="mt-1 text-3xl font-bold text-text">
                            {status ? "Verifikasi acara" : "Semua acara"}
                        </h1>
                        <p className="mt-1 text-sm text-muted">
                            Klik tombol Lihat Mockup untuk memeriksa pratinjau
                            lengkap halaman event beserta peta lokasi sebelum
                            menyetujui.
                        </p>
                    </div>
                    <Link
                        href={status ? "/admin/events" : "/admin/pending-events"}
                        className="inline-flex min-h-11 items-center rounded-xl border border-border bg-surface px-4 text-sm font-semibold text-text transition hover:border-accent"
                    >
                        {status ? "Semua acara" : "Menunggu verifikasi"}
                    </Link>
                </header>
                <FlashMessage />
                <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                    <table className="w-full min-w-[46rem] text-left text-sm">
                        <thead className="bg-elevated text-text">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">
                                    Acara
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Desa
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Kategori
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Status
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Pratinjau
                                </th>
                                {status && (
                                    <th className="px-4 py-3.5 font-semibold">
                                        Keputusan
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {events.data.map((event) => (
                                <tr key={event.id}>
                                    <td className="px-4 py-4 font-semibold text-text">
                                        {event.nama_event}
                                    </td>
                                    <td className="px-4 py-4 text-muted">
                                        {event.desa?.nama_desa ?? "—"}
                                    </td>
                                    <td className="px-4 py-4 text-muted">
                                        {event.category?.nama_category ?? "—"}
                                    </td>
                                    <td className="px-4 py-4">
                                        <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-semibold text-text">
                                            {event.status_event}
                                        </span>
                                    </td>
                                    <td className="px-4 py-4">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewing(event)}
                                            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-xs font-semibold text-text transition hover:border-accent active:scale-95"
                                        >
                                            <Eye className="size-3.5 text-accent" />
                                            Lihat Mockup
                                        </button>
                                    </td>
                                    {status && (
                                        <td className="px-4 py-4">
                                            <div className="flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        decide(
                                                            event.id,
                                                            "APPROVE",
                                                        )
                                                    }
                                                    className="min-h-9 rounded-lg bg-accent px-3 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                                >
                                                    Setujui
                                                </button>
                                                <input
                                                    aria-label={`Alasan penolakan ${event.nama_event}`}
                                                    value={
                                                        reasons[event.id] ?? ""
                                                    }
                                                    onChange={(input) =>
                                                        setReasons(
                                                            (current) => ({
                                                                ...current,
                                                                [event.id]:
                                                                    input.target
                                                                        .value,
                                                            }),
                                                        )
                                                    }
                                                    placeholder="Alasan penolakan"
                                                    className="min-h-9 w-36 rounded-lg border border-border bg-background px-2 text-xs text-text"
                                                />
                                                <button
                                                    type="button"
                                                    disabled={
                                                        !reasons[
                                                            event.id
                                                        ]?.trim()
                                                    }
                                                    onClick={() =>
                                                        decide(
                                                            event.id,
                                                            "REJECT",
                                                        )
                                                    }
                                                    className="min-h-9 rounded-lg border border-border px-3 text-xs font-semibold text-text transition disabled:opacity-50 active:scale-95"
                                                >
                                                    Tolak
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!events.data.length && (
                        <p className="py-8 text-center text-sm text-muted">
                            Tidak ada data acara.
                        </p>
                    )}
                </div>
            </div>

            {/* Modal Mockup Halaman Event untuk Admin */}
            {previewing && (
                <div className="village-modal-backdrop fixed inset-0 z-[999] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs" onClick={(e) => { if (e.target === e.currentTarget) setPreviewing(null); }}>
                    <div className="village-modal-panel max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background p-4 sm:p-6">
                        <div className="mb-4 flex items-center justify-between gap-2">
                            <div>
                                <p className="text-xs font-semibold text-accent">
                                    Pratinjau Verifikasi Admin
                                </p>
                                <h2 className="text-lg font-bold text-text">
                                    Mockup Halaman Event
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPreviewing(null)}
                                className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-text"
                                aria-label="Tutup mockup"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <EventPagePreview
                            data={{
                                nama_event: previewing.nama_event,
                                deskripsi: previewing.deskripsi,
                                tanggal_mulai: previewing.tanggal_mulai,
                                tanggal_selesai: previewing.tanggal_selesai,
                                jenis_event: previewing.jenis_event,
                                status_event: previewing.status_event,
                                max_peserta: previewing.max_peserta,
                                category_name:
                                    previewing.category?.nama_category,
                                desa_name: previewing.desa?.nama_desa,
                                desa_kabupaten: previewing.desa?.kabupaten,
                                lokasi_name: previewing.lokasi?.nama_tempat,
                                lokasi_alamat: previewing.lokasi?.alamat,
                                latitude: previewing.lokasi?.latitude,
                                longitude: previewing.lokasi?.longitude,
                                organizer_name:
                                    previewing.organizers?.find(
                                        (o) =>
                                            o.role_event === "PENYELENGGARA",
                                    )?.user?.name ??
                                    previewing.organizers?.[0]?.user?.name,
                                image_url: resolveImage(
                                    previewing.images?.[0]?.image_url,
                                ),
                                tickets: previewing.tickets ?? [],
                            }}
                        />

                        {previewing.status_event === "PENDING" && (
                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface p-4">
                                <input
                                    aria-label="Alasan penolakan dari mockup"
                                    value={reasons[previewing.id] ?? ""}
                                    onChange={(input) =>
                                        setReasons((current) => ({
                                            ...current,
                                            [previewing.id]:
                                                input.target.value,
                                        }))
                                    }
                                    placeholder="Tulis alasan jika ingin menolak acara..."
                                    className="min-h-10 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-text"
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={
                                            !reasons[previewing.id]?.trim()
                                        }
                                        onClick={() =>
                                            decide(previewing.id, "REJECT")
                                        }
                                        className="min-h-10 rounded-xl border border-border px-4 text-sm font-semibold text-text transition disabled:opacity-50"
                                    >
                                        Tolak
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            decide(previewing.id, "APPROVE")
                                        }
                                        className="min-h-10 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover"
                                    >
                                        Setujui Acara
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </VillageLayout>
    );
}
