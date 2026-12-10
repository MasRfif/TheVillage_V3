import { useForm } from "@inertiajs/react";
import { Eye, Plus, RotateCcw, Ticket, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import EventPagePreview from "@/components/event-page-preview";
import LocationMapPicker from "@/components/location-map-picker";
import { useSharedProps } from "@/hooks/use-shared-props";

export type VillageOption = {
    id: number;
    nama_desa: string;
    kecamatan?: string | null;
    kabupaten?: string | null;
    provinsi?: string | null;
};

export type CategoryOption = {
    id: number;
    nama_category: string;
};

export type LocationOption = {
    id: number;
    nama_tempat: string;
    alamat?: string | null;
    latitude?: number | string | null;
    longitude?: number | string | null;
};

export type TicketDraft = {
    id?: number;
    nama_tiket: string;
    jenis_tiket: string;
    harga_tiket: string;
    qty: string;
};

export type EventRecord = {
    id: number;
    desa_id: number;
    category_id: number;
    lokasi_id: number | null;
    nama_event: string;
    deskripsi: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    jenis_event: string;
    status_event?: string;
    visibility_type: string;
    target_rt: string | null;
    target_rw: string | null;
    max_peserta: number;
    images?: { image_url: string }[];
    tickets?: {
        id: number;
        nama_tiket: string;
        jenis_tiket: string;
        harga_tiket: number | string;
        qty: number;
    }[];
};

const defaultPaidTicket = (): TicketDraft => ({
    nama_tiket: "Tiket Reguler",
    jenis_tiket: "REGULER",
    harga_tiket: "25000",
    qty: "100",
});

type Props = {
    villages: VillageOption[];
    categories: CategoryOption[];
    locations: LocationOption[];
    event?: EventRecord;
};

function resolveImageUrl(path?: string | null): string | null {
    if (!path) return null;

    return path.startsWith("/") || path.startsWith("http")
        ? path
        : `/storage/${path}`;
}

export default function EventForm({
    villages,
    categories,
    locations,
    event,
}: Props) {
    const { user } = useSharedProps();
    const [customDesa, setCustomDesa] = useState(false);
    const [customCategory, setCustomCategory] = useState(false);
    const [customLokasi, setCustomLokasi] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(
        resolveImageUrl(event?.images?.[0]?.image_url),
    );

    const form = useForm({
        desa_id: (event?.desa_id ?? "") as number | "",
        new_desa: {
            nama_desa: "",
            kecamatan: "",
            kabupaten: "",
            provinsi: "Jawa Barat",
            alamat_desa: "",
        },
        category_id: (event?.category_id ?? "") as number | "",
        new_category: {
            nama_category: "",
            deskripsi_category: "",
        },
        lokasi_id: (event?.lokasi_id ?? "") as number | "",
        new_lokasi: {
            nama_tempat: "",
            alamat: "",
            latitude: "",
            longitude: "",
        },
        nama_event: event?.nama_event ?? "",
        deskripsi: event?.deskripsi ?? "",
        tanggal_mulai: event?.tanggal_mulai?.slice(0, 16) ?? "",
        tanggal_selesai: event?.tanggal_selesai?.slice(0, 16) ?? "",
        jenis_event: event?.jenis_event ?? "GRATIS",
        visibility_type: event?.visibility_type ?? "PUBLIC",
        target_rt: event?.target_rt ?? "",
        target_rw: event?.target_rw ?? "",
        max_peserta: event?.max_peserta ?? 100,
        image: null as File | null,
        tickets: (
            event?.tickets && event.tickets.length > 0 && event.jenis_event === "BERBAYAR"
                ? event.tickets.map((t) => ({
                      id: t.id,
                      nama_tiket: t.nama_tiket,
                      jenis_tiket: t.jenis_tiket || "REGULER",
                      harga_tiket: String(Math.round(Number(t.harga_tiket))),
                      qty: String(t.qty),
                  }))
                : [defaultPaidTicket()]
        ) as TicketDraft[],
    });

    useEffect(() => {
        if (!form.data.image) {
            return;
        }
        const url = URL.createObjectURL(form.data.image);
        setImagePreview(url);

        return () => URL.revokeObjectURL(url);
    }, [form.data.image]);

    const selectedDesa = useMemo(
        () => villages.find((v) => String(v.id) === String(form.data.desa_id)),
        [villages, form.data.desa_id],
    );
    const selectedCategory = useMemo(
        () =>
            categories.find(
                (c) => String(c.id) === String(form.data.category_id),
            ),
        [categories, form.data.category_id],
    );
    const selectedLokasi = useMemo(
        () =>
            locations.find(
                (l) => String(l.id) === String(form.data.lokasi_id),
            ),
        [locations, form.data.lokasi_id],
    );

    const toggleCustomDesa = () => {
        const next = !customDesa;
        setCustomDesa(next);
        if (next) {
            form.setData("desa_id", "");
        } else {
            form.setData("new_desa", {
                nama_desa: "",
                kecamatan: "",
                kabupaten: "",
                provinsi: "Jawa Barat",
                alamat_desa: "",
            });
        }
    };

    const toggleCustomCategory = () => {
        const next = !customCategory;
        setCustomCategory(next);
        if (next) {
            form.setData("category_id", "");
        } else {
            form.setData("new_category", {
                nama_category: "",
                deskripsi_category: "",
            });
        }
    };

    const toggleCustomLokasi = () => {
        const next = !customLokasi;
        setCustomLokasi(next);
        if (next) {
            form.setData("lokasi_id", "");
        } else {
            form.setData("new_lokasi", {
                nama_tempat: "",
                alamat: "",
                latitude: "",
                longitude: "",
            });
        }
    };

    const handleJenisEventChange = (nextJenis: string) => {
        form.setData("jenis_event", nextJenis);
        if (nextJenis === "BERBAYAR" && form.data.tickets.length === 0) {
            form.setData("tickets", [defaultPaidTicket()]);
        }
    };

    const updateTicket = (
        index: number,
        field: keyof TicketDraft,
        value: string,
    ) => {
        const next = form.data.tickets.map((item, idx) =>
            idx === index ? { ...item, [field]: value } : item,
        );
        form.setData("tickets", next);
    };

    const addTicketTier = () => {
        const nextIndex = form.data.tickets.length + 1;
        form.setData("tickets", [
            ...form.data.tickets,
            {
                nama_tiket:
                    nextIndex === 2 ? "Tiket VIP" : `Tiket Tier ${nextIndex}`,
                jenis_tiket: nextIndex === 2 ? "VIP" : "REGULER",
                harga_tiket: nextIndex === 2 ? "50000" : "35000",
                qty: "50",
            },
        ]);
    };

    const removeTicketTier = (index: number) => {
        if (form.data.tickets.length <= 1) return;
        form.setData(
            "tickets",
            form.data.tickets.filter((_, idx) => idx !== index),
        );
    };

    const paidTicketSummary = useMemo(() => {
        const validPrices = form.data.tickets
            .map((t) => Number(t.harga_tiket))
            .filter((n) => Number.isFinite(n) && n > 0);
        const totalQty = form.data.tickets.reduce(
            (sum, t) => sum + (Number.isFinite(Number(t.qty)) ? Number(t.qty) : 0),
            0,
        );
        const minPrice = validPrices.length ? Math.min(...validPrices) : 0;
        const maxPrice = validPrices.length ? Math.max(...validPrices) : 0;

        return {
            count: form.data.tickets.length,
            totalQty,
            rangeText:
                validPrices.length === 0
                    ? "Belum diatur"
                    : minPrice === maxPrice
                      ? `Rp ${minPrice.toLocaleString("id-ID")}`
                      : `Rp ${minPrice.toLocaleString("id-ID")} – Rp ${maxPrice.toLocaleString("id-ID")}`,
        };
    }, [form.data.tickets]);

    const submit = (submitEvent: FormEvent) => {
        submitEvent.preventDefault();

        form.transform((data) => {
            const payload: Record<string, unknown> = {
                ...data,
                desa_id: customDesa ? null : data.desa_id || null,
                new_desa: customDesa ? data.new_desa : null,
                category_id: customCategory ? null : data.category_id || null,
                new_category: customCategory ? data.new_category : null,
                lokasi_id: customLokasi ? null : data.lokasi_id || null,
                new_lokasi:
                    customLokasi && data.new_lokasi.nama_tempat.trim() !== ""
                        ? data.new_lokasi
                        : null,
                tickets: data.jenis_event === "BERBAYAR" ? data.tickets : null,
            };

            if (event) {
                payload._method = "PUT";
            }

            return payload;
        });

        if (event) {
            form.post(`/organizer/events/${event.id}`, { forceFormData: true });
        } else {
            form.post("/organizer/events", { forceFormData: true });
        }
    };

    const fieldClass =
        "min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none";

    const errors = form.errors as Record<string, string | undefined>;

    return (
        <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)]">
            {/* Kolom Kiri: Form Pengajuan / Edit */}
            <form onSubmit={submit} className="space-y-6">
                <div className="space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <label className="block space-y-2 text-sm font-medium sm:col-span-2">
                            <span>Nama acara</span>
                            <input
                                value={form.data.nama_event}
                                onChange={(input) =>
                                    form.setData(
                                        "nama_event",
                                        input.target.value,
                                    )
                                }
                                placeholder="Contoh: Pengajian Akbar Jumat Berkah"
                                className={fieldClass}
                                required
                            />
                            {errors.nama_event && (
                                <span className="block text-xs text-red-500">
                                    {errors.nama_event}
                                </span>
                            )}
                        </label>

                        {/* DESA: Pilih atau Tambah Baru */}
                        <div className="space-y-2 sm:col-span-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-text">
                                    Desa
                                </span>
                                <button
                                    type="button"
                                    onClick={toggleCustomDesa}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                                >
                                    {customDesa ? (
                                        <>
                                            <RotateCcw className="size-3.5" />
                                            Pilih dari daftar
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="size-3.5" />
                                            Tambah desa baru
                                        </>
                                    )}
                                </button>
                            </div>

                            {!customDesa ? (
                                <select
                                    value={form.data.desa_id}
                                    onChange={(input) =>
                                        form.setData(
                                            "desa_id",
                                            input.target.value
                                                ? Number(input.target.value)
                                                : "",
                                        )
                                    }
                                    className={fieldClass}
                                    required
                                >
                                    <option value="">Pilih desa</option>
                                    {villages.map((option) => (
                                        <option
                                            key={option.id}
                                            value={option.id}
                                        >
                                            {option.nama_desa}
                                            {option.kabupaten
                                                ? ` — ${option.kabupaten}`
                                                : ""}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="grid gap-3 rounded-xl border border-border bg-background p-3.5 sm:grid-cols-2">
                                    <input
                                        value={form.data.new_desa.nama_desa}
                                        onChange={(e) =>
                                            form.setData("new_desa", {
                                                ...form.data.new_desa,
                                                nama_desa: e.target.value,
                                            })
                                        }
                                        placeholder="Nama desa baru *"
                                        className={fieldClass}
                                        required
                                    />
                                    <input
                                        value={form.data.new_desa.kecamatan}
                                        onChange={(e) =>
                                            form.setData("new_desa", {
                                                ...form.data.new_desa,
                                                kecamatan: e.target.value,
                                            })
                                        }
                                        placeholder="Kecamatan"
                                        className={fieldClass}
                                    />
                                    <input
                                        value={form.data.new_desa.kabupaten}
                                        onChange={(e) =>
                                            form.setData("new_desa", {
                                                ...form.data.new_desa,
                                                kabupaten: e.target.value,
                                            })
                                        }
                                        placeholder="Kabupaten / Kota"
                                        className={fieldClass}
                                    />
                                    <input
                                        value={form.data.new_desa.provinsi}
                                        onChange={(e) =>
                                            form.setData("new_desa", {
                                                ...form.data.new_desa,
                                                provinsi: e.target.value,
                                            })
                                        }
                                        placeholder="Provinsi"
                                        className={fieldClass}
                                    />
                                </div>
                            )}
                            {(errors.desa_id ||
                                errors["new_desa.nama_desa"]) && (
                                <span className="block text-xs text-red-500">
                                    {errors.desa_id ||
                                        errors["new_desa.nama_desa"]}
                                </span>
                            )}
                        </div>

                        {/* KATEGORI: Pilih atau Tambah Baru */}
                        <div className="space-y-2 sm:col-span-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-text">
                                    Kategori
                                </span>
                                <button
                                    type="button"
                                    onClick={toggleCustomCategory}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                                >
                                    {customCategory ? (
                                        <>
                                            <RotateCcw className="size-3.5" />
                                            Pilih dari daftar
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="size-3.5" />
                                            Tambah kategori baru
                                        </>
                                    )}
                                </button>
                            </div>

                            {!customCategory ? (
                                <select
                                    value={form.data.category_id}
                                    onChange={(input) =>
                                        form.setData(
                                            "category_id",
                                            input.target.value
                                                ? Number(input.target.value)
                                                : "",
                                        )
                                    }
                                    className={fieldClass}
                                    required
                                >
                                    <option value="">Pilih kategori</option>
                                    {categories.map((option) => (
                                        <option
                                            key={option.id}
                                            value={option.id}
                                        >
                                            {option.nama_category}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <div className="grid gap-3 rounded-xl border border-border bg-background p-3.5 sm:grid-cols-2">
                                    <input
                                        value={
                                            form.data.new_category.nama_category
                                        }
                                        onChange={(e) =>
                                            form.setData("new_category", {
                                                ...form.data.new_category,
                                                nama_category: e.target.value,
                                            })
                                        }
                                        placeholder="Nama kategori baru *"
                                        className={fieldClass}
                                        required
                                    />
                                    <input
                                        value={
                                            form.data.new_category
                                                .deskripsi_category
                                        }
                                        onChange={(e) =>
                                            form.setData("new_category", {
                                                ...form.data.new_category,
                                                deskripsi_category:
                                                    e.target.value,
                                            })
                                        }
                                        placeholder="Deskripsi singkat (opsional)"
                                        className={fieldClass}
                                    />
                                </div>
                            )}
                            {(errors.category_id ||
                                errors["new_category.nama_category"]) && (
                                <span className="block text-xs text-red-500">
                                    {errors.category_id ||
                                        errors["new_category.nama_category"]}
                                </span>
                            )}
                        </div>

                        {/* LOKASI: Pilih atau Tambah Baru + Koordinat */}
                        <div className="space-y-2 sm:col-span-2">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-text">
                                    Lokasi & Titik Peta
                                </span>
                                <button
                                    type="button"
                                    onClick={toggleCustomLokasi}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                                >
                                    {customLokasi ? (
                                        <>
                                            <RotateCcw className="size-3.5" />
                                            Pilih dari daftar
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="size-3.5" />
                                            Tambah lokasi baru
                                        </>
                                    )}
                                </button>
                            </div>

                            {!customLokasi ? (
                                <select
                                    value={form.data.lokasi_id}
                                    onChange={(input) =>
                                        form.setData(
                                            "lokasi_id",
                                            input.target.value
                                                ? Number(input.target.value)
                                                : "",
                                        )
                                    }
                                    className={fieldClass}
                                >
                                    <option value="">Belum ditentukan</option>
                                    {locations.map((option) => (
                                        <option
                                            key={option.id}
                                            value={option.id}
                                        >
                                            {option.nama_tempat}
                                        </option>
                                    ))}
                                </select>
                            ) : (
                                <LocationMapPicker
                                    value={form.data.new_lokasi}
                                    onChange={(next) =>
                                        form.setData("new_lokasi", next)
                                    }
                                />
                            )}
                            {(errors["new_lokasi.alamat"] ||
                                errors["new_lokasi.latitude"] ||
                                errors["new_lokasi.longitude"]) && (
                                <span className="block text-xs text-red-500">
                                    {errors["new_lokasi.alamat"] ||
                                        errors["new_lokasi.latitude"] ||
                                        errors["new_lokasi.longitude"]}
                                </span>
                            )}
                        </div>

                        <label className="space-y-2 text-sm font-medium">
                            <span>Mulai</span>
                            <input
                                type="datetime-local"
                                value={form.data.tanggal_mulai}
                                onChange={(input) =>
                                    form.setData(
                                        "tanggal_mulai",
                                        input.target.value,
                                    )
                                }
                                className={fieldClass}
                                required
                            />
                            {errors.tanggal_mulai && (
                                <span className="block text-xs text-red-500">
                                    {errors.tanggal_mulai}
                                </span>
                            )}
                        </label>
                        <label className="space-y-2 text-sm font-medium">
                            <span>Selesai</span>
                            <input
                                type="datetime-local"
                                value={form.data.tanggal_selesai}
                                onChange={(input) =>
                                    form.setData(
                                        "tanggal_selesai",
                                        input.target.value,
                                    )
                                }
                                className={fieldClass}
                                required
                            />
                            {errors.tanggal_selesai && (
                                <span className="block text-xs text-red-500">
                                    {errors.tanggal_selesai}
                                </span>
                            )}
                        </label>

                        <label className="space-y-2 text-sm font-medium">
                            <span>Jenis acara</span>
                            <select
                                value={form.data.jenis_event}
                                onChange={(input) =>
                                    handleJenisEventChange(input.target.value)
                                }
                                className={fieldClass}
                            >
                                <option value="GRATIS">Gratis</option>
                                <option value="BERBAYAR">Berbayar</option>
                            </select>
                        </label>
                        <label className="space-y-2 text-sm font-medium">
                            <span>Visibilitas</span>
                            <select
                                value={form.data.visibility_type}
                                onChange={(input) =>
                                    form.setData(
                                        "visibility_type",
                                        input.target.value,
                                    )
                                }
                                className={fieldClass}
                            >
                                <option value="PUBLIC">Publik</option>
                                <option value="DESA_ONLY">Khusus desa</option>
                                <option value="RT_RW_ONLY">Khusus RT/RW</option>
                            </select>
                        </label>

                        {form.data.visibility_type === "RT_RW_ONLY" && (
                            <>
                                <label className="space-y-2 text-sm font-medium">
                                    <span>RT</span>
                                    <input
                                        value={form.data.target_rt}
                                        onChange={(input) =>
                                            form.setData(
                                                "target_rt",
                                                input.target.value,
                                            )
                                        }
                                        className={fieldClass}
                                        required
                                    />
                                </label>
                                <label className="space-y-2 text-sm font-medium">
                                    <span>RW</span>
                                    <input
                                        value={form.data.target_rw}
                                        onChange={(input) =>
                                            form.setData(
                                                "target_rw",
                                                input.target.value,
                                            )
                                        }
                                        className={fieldClass}
                                        required
                                    />
                                </label>
                            </>
                        )}

                        {/* Pengaturan Tiket: Otomatis (Gratis) atau Multi-Tier + Range Harga (Berbayar) */}
                        <div className="space-y-3 rounded-2xl border border-border bg-background p-4 sm:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-2 text-sm font-bold text-text">
                                    <Ticket
                                        aria-hidden="true"
                                        className="size-4 text-accent"
                                    />
                                    Pengaturan Tiket Acara
                                </span>
                                {form.data.jenis_event === "BERBAYAR" && (
                                    <button
                                        type="button"
                                        onClick={addTicketTier}
                                        className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                                    >
                                        <Plus className="size-3.5" />
                                        Tambah Jenis Tiket
                                    </button>
                                )}
                            </div>

                            {form.data.jenis_event === "GRATIS" ? (
                                <p className="m-0 rounded-xl border border-accent/25 bg-accent/10 p-3 text-xs leading-relaxed text-text">
                                    Mode <strong>Gratis</strong> aktif: sistem
                                    akan otomatis membuat{" "}
                                    <strong>
                                        {Number(form.data.max_peserta) || 0}{" "}
                                        tiket gratis
                                    </strong>{" "}
                                    sesuai kapasitas peserta. Pengunjung bisa
                                    langsung klik tombol{" "}
                                    <strong>Ambil Tiket Gratis</strong> untuk
                                    mendapatkan bukti tiket tanpa langkah
                                    pembayaran.
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs">
                                        <span className="text-muted">
                                            Jenis tiket:{" "}
                                            <strong className="text-text">
                                                {paidTicketSummary.count}
                                            </strong>
                                        </span>
                                        <span className="text-muted">
                                            Total kuota:{" "}
                                            <strong className="text-text">
                                                {paidTicketSummary.totalQty.toLocaleString(
                                                    "id-ID",
                                                )}{" "}
                                                tiket
                                            </strong>
                                        </span>
                                        <span className="text-muted">
                                            Range harga:{" "}
                                            <strong className="text-accent">
                                                {paidTicketSummary.rangeText}
                                            </strong>
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {form.data.tickets.map(
                                            (ticket, index) => (
                                                <div
                                                    key={ticket.id ?? index}
                                                    className="grid gap-3 rounded-xl border border-border bg-surface p-3.5 sm:grid-cols-12"
                                                >
                                                    <div className="space-y-1 sm:col-span-4">
                                                        <label className="text-xs font-semibold text-muted">
                                                            Nama Tiket *
                                                        </label>
                                                        <input
                                                            value={
                                                                ticket.nama_tiket
                                                            }
                                                            onChange={(e) =>
                                                                updateTicket(
                                                                    index,
                                                                    "nama_tiket",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="Mis. Reguler / VIP / Early Bird"
                                                            className={
                                                                fieldClass
                                                            }
                                                            required
                                                        />
                                                        {errors[
                                                            `tickets.${index}.nama_tiket`
                                                        ] && (
                                                            <span className="block text-xs text-red-500">
                                                                {
                                                                    errors[
                                                                        `tickets.${index}.nama_tiket`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="space-y-1 sm:col-span-3">
                                                        <label className="text-xs font-semibold text-muted">
                                                            Tipe
                                                        </label>
                                                        <select
                                                            value={
                                                                ticket.jenis_tiket
                                                            }
                                                            onChange={(e) =>
                                                                updateTicket(
                                                                    index,
                                                                    "jenis_tiket",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            className={
                                                                fieldClass
                                                            }
                                                        >
                                                            <option value="REGULER">
                                                                Reguler
                                                            </option>
                                                            <option value="VIP">
                                                                VIP
                                                            </option>
                                                            <option value="EARLY_BIRD">
                                                                Early Bird
                                                            </option>
                                                            <option value="PELAJAR">
                                                                Pelajar
                                                            </option>
                                                            <option value="UMUM">
                                                                Umum
                                                            </option>
                                                        </select>
                                                    </div>

                                                    <div className="space-y-1 sm:col-span-3">
                                                        <label className="text-xs font-semibold text-muted">
                                                            Harga (Rp) *
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min={1000}
                                                            step={500}
                                                            value={
                                                                ticket.harga_tiket
                                                            }
                                                            onChange={(e) =>
                                                                updateTicket(
                                                                    index,
                                                                    "harga_tiket",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="25000"
                                                            className={
                                                                fieldClass
                                                            }
                                                            required
                                                        />
                                                        {errors[
                                                            `tickets.${index}.harga_tiket`
                                                        ] && (
                                                            <span className="block text-xs text-red-500">
                                                                {
                                                                    errors[
                                                                        `tickets.${index}.harga_tiket`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="space-y-1 sm:col-span-2">
                                                        <div className="flex items-center justify-between">
                                                            <label className="text-xs font-semibold text-muted">
                                                                Kuota *
                                                            </label>
                                                            {form.data.tickets
                                                                .length > 1 && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        removeTicketTier(
                                                                            index,
                                                                        )
                                                                    }
                                                                    className="text-red-500 hover:text-red-600"
                                                                    aria-label={`Hapus tiket ${index + 1}`}
                                                                    title="Hapus jenis tiket"
                                                                >
                                                                    <Trash2 className="size-3.5" />
                                                                </button>
                                                            )}
                                                        </div>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            value={ticket.qty}
                                                            onChange={(e) =>
                                                                updateTicket(
                                                                    index,
                                                                    "qty",
                                                                    e.target
                                                                        .value,
                                                                )
                                                            }
                                                            placeholder="50"
                                                            className={
                                                                fieldClass
                                                            }
                                                            required
                                                        />
                                                        {errors[
                                                            `tickets.${index}.qty`
                                                        ] && (
                                                            <span className="block text-xs text-red-500">
                                                                {
                                                                    errors[
                                                                        `tickets.${index}.qty`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            ),
                                        )}
                                    </div>

                                    {errors.tickets && (
                                        <p className="m-0 text-xs text-red-500">
                                            {errors.tickets}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>

                        <label className="space-y-2 text-sm font-medium">
                            <span>Kapasitas peserta</span>
                            <input
                                type="number"
                                min={1}
                                value={form.data.max_peserta}
                                onChange={(input) =>
                                    form.setData(
                                        "max_peserta",
                                        Number(input.target.value),
                                    )
                                }
                                className={fieldClass}
                                required
                            />
                        </label>
                        <label className="space-y-2 text-sm font-medium">
                            <span>Gambar acara</span>
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(input) =>
                                    form.setData(
                                        "image",
                                        input.target.files?.[0] ?? null,
                                    )
                                }
                                className="block w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                            />
                            {errors.image && (
                                <span className="block text-xs text-red-500">
                                    {errors.image}
                                </span>
                            )}
                        </label>
                    </div>

                    <label className="block space-y-2 text-sm font-medium">
                        <span>Deskripsi</span>
                        <textarea
                            value={form.data.deskripsi}
                            onChange={(input) =>
                                form.setData("deskripsi", input.target.value)
                            }
                            rows={5}
                            placeholder="Ceritakan rangkaian kegiatan, narasumber, atau informasi penting bagi warga..."
                            className="w-full rounded-xl border border-border bg-background p-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
                            required
                        />
                        {errors.deskripsi && (
                            <span className="block text-xs text-red-500">
                                {errors.deskripsi}
                            </span>
                        )}
                    </label>

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="min-h-12 w-full rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60 sm:w-auto"
                    >
                        {form.processing
                            ? "Menyimpan..."
                            : event
                              ? "Simpan perubahan"
                              : "Ajukan acara"}
                    </button>
                </div>
            </form>

            {/* Kolom Kanan: Live Mockup Halaman Event */}
            <aside className="space-y-3 xl:sticky xl:top-20">
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-text">
                        <Eye
                            aria-hidden="true"
                            className="size-4 text-accent"
                        />
                        Pratinjau Langsung Halaman Event
                    </span>
                    <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-medium text-muted">
                        Live Mockup
                    </span>
                </div>

                <EventPagePreview
                    compact
                    data={{
                        nama_event: form.data.nama_event,
                        deskripsi: form.data.deskripsi,
                        tanggal_mulai: form.data.tanggal_mulai,
                        tanggal_selesai: form.data.tanggal_selesai,
                        jenis_event: form.data.jenis_event,
                        status_event: event?.status_event ?? "PENDING",
                        max_peserta: form.data.max_peserta,
                        category_name: customCategory
                            ? form.data.new_category.nama_category
                            : selectedCategory?.nama_category,
                        desa_name: customDesa
                            ? form.data.new_desa.nama_desa
                            : selectedDesa?.nama_desa,
                        desa_kabupaten: customDesa
                            ? form.data.new_desa.kabupaten
                            : selectedDesa?.kabupaten,
                        lokasi_name: customLokasi
                            ? form.data.new_lokasi.nama_tempat
                            : selectedLokasi?.nama_tempat,
                        lokasi_alamat: customLokasi
                            ? form.data.new_lokasi.alamat
                            : selectedLokasi?.alamat,
                        latitude: customLokasi
                            ? form.data.new_lokasi.latitude
                            : selectedLokasi?.latitude,
                        longitude: customLokasi
                            ? form.data.new_lokasi.longitude
                            : selectedLokasi?.longitude,
                        organizer_name: user?.name ?? "Penyelenggara",
                        image_url: imagePreview,
                        tickets:
                            form.data.jenis_event === "BERBAYAR"
                                ? form.data.tickets
                                : [],
                    }}
                />
            </aside>
        </div>
    );
}
