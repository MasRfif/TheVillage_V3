import { Head, Link, router } from "@inertiajs/react";
import { Eye, X } from "lucide-react";
import { useState } from "react";
import { FlashMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
import EventPagePreview from "@/components/event-page-preview";
import VillageLayout from "@/layouts/village-layout";

type EventRow = {
    id: number;
    nama_event: string;
    deskripsi: string;
    status_event: string;
    jenis_event: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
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

type Props = {
    events: { data: EventRow[] };
    capabilities?: { can_manage_events: boolean };
};

function resolveImage(path?: string | null): string | null {
    if (!path) return null;

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

export default function Events({ events, capabilities }: Props) {
    const canManage = capabilities?.can_manage_events ?? true;
    const [deleting, setDeleting] = useState<EventRow | null>(null);
    const [previewing, setPreviewing] = useState<EventRow | null>(null);
    const [processing, setProcessing] = useState(false);

    const destroy = () => {
        if (!deleting) return;

        router.delete(`/organizer/events/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    return (
        <VillageLayout
            breadcrumbs={[{ title: "Acara Saya", href: "/organizer/events" }]}
        >
            <Head title="Acara Saya" />
            <div className="mx-auto max-w-6xl space-y-6">
                <header className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-sm text-muted">Penyelenggara</p>
                        <h1 className="mt-1 text-3xl font-bold">Acara Saya</h1>
                    </div>
                    {canManage && (
                        <Link
                            href="/organizer/events/create"
                            className="inline-flex min-h-11 items-center rounded-xl bg-accent px-4 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98]"
                        >
                            Ajukan acara
                        </Link>
                    )}
                </header>
                <FlashMessage />
                <div className="divide-y divide-border border-y border-border">
                    {events.data.map((event) => (
                        <div
                            key={event.id}
                            className="flex flex-wrap items-center justify-between gap-4 py-4"
                        >
                            <div>
                                <p className="font-semibold text-text">
                                    {event.nama_event}
                                </p>
                                <p className="mt-1 text-sm text-muted">
                                    {event.desa?.nama_desa ?? "—"} •{" "}
                                    {new Date(
                                        event.tanggal_mulai,
                                    ).toLocaleDateString("id-ID")}{" "}
                                    • {event.status_event}
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPreviewing(event)}
                                    className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border bg-elevated px-3 text-sm font-semibold text-text transition hover:border-accent active:scale-95"
                                >
                                    <Eye className="size-4 text-accent" />
                                    Mockup
                                </button>
                                {canManage && (
                                    <>
                                        <Link
                                            href={`/organizer/events/${event.id}/edit`}
                                            className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-semibold text-text transition hover:border-accent"
                                        >
                                            Ubah
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setDeleting(event)}
                                            className="min-h-10 rounded-lg bg-red-600 px-3 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95"
                                        >
                                            Hapus
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                    {!events.data.length && (
                        <p className="py-8 text-center text-sm text-muted">
                            Belum ada acara yang dapat dikelola.
                        </p>
                    )}
                </div>
            </div>

            {previewing && (
                <div className="village-modal-backdrop fixed inset-0 z-[999] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs" onClick={(e) => { if (e.target === e.currentTarget) setPreviewing(null); }}>
                    <div className="village-modal-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-border bg-background p-4 sm:p-5">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-base font-bold text-text">
                                Pratinjau Halaman Event
                            </h2>
                            <button
                                type="button"
                                onClick={() => setPreviewing(null)}
                                className="rounded-lg p-1.5 text-muted hover:bg-elevated hover:text-text"
                                aria-label="Tutup pratinjau"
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
                                    previewing.organizers?.[0]?.user?.name,
                                image_url: resolveImage(
                                    previewing.images?.[0]?.image_url,
                                ),
                                tickets: previewing.tickets ?? [],
                            }}
                        />
                    </div>
                </div>
            )}

            <ConfirmDialog
                open={deleting !== null}
                description={`Hapus acara "${deleting?.nama_event}"?`}
                processing={processing}
                onConfirm={destroy}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </VillageLayout>
    );
}
