import { Head } from "@inertiajs/react";
import {
    FileImage,
    FileText,
    LoaderCircle,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { toast } from "@/lib/toast";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useSharedProps } from "@/hooks/use-shared-props";
import VillageLayout from "@/layouts/village-layout";
import { http, HttpError } from "@/lib/http";
import type { ValidationErrors } from "@/lib/http";

type EventVillageItem = {
    id: number;
    nama_event: string;
    kategori: string;
    tanggal_event: string;
    lokasi: string;
    harga_tiket: string;
    berkas: string | null;
    nama_berkas: string | null;
    berkas_url: string | null;
};

type FormFields = Pick<
    EventVillageItem,
    "nama_event" | "kategori" | "tanggal_event" | "lokasi" | "harga_tiket"
>;

const emptyForm: FormFields = {
    nama_event: "",
    kategori: "",
    tanggal_event: "",
    lokasi: "",
    harga_tiket: "",
};

const fields: {
    name: keyof FormFields;
    label: string;
    type?: string;
    placeholder?: string;
}[] = [
    {
        name: "nama_event",
        label: "Nama Event / Acara",
        placeholder: "Contoh: Festival Lampion Desa Sukamaju",
    },
    {
        name: "kategori",
        label: "Kategori Event",
        placeholder: "Contoh: Festival Desa / Bazar UMKM",
    },
    { name: "tanggal_event", label: "Tanggal Pelaksanaan", type: "date" },
    {
        name: "lokasi",
        label: "Lokasi Area The Village",
        placeholder: "Contoh: Balai Desa Sukamaju",
    },
    {
        name: "harga_tiket",
        label: "Harga Tiket Masuk",
        placeholder: "Contoh: Rp 35.000 atau Gratis",
    },
];

const urls = {
    data: "/event-villages/data",
    store: "/event-villages",
    edit: (id: number) => `/event-villages/${id}/edit`,
    update: (id: number) => `/event-villages/${id}`,
    destroy: (id: number) => `/event-villages/${id}`,
};

const breadcrumbs = [{ title: "Event Village", href: "/event-villages" }];

function FileLink({ url, name }: { url: string | null; name: string | null }) {
    if (!url) {
        return <span className="text-muted">-</span>;
    }

    const Icon = name?.toLowerCase().endsWith(".pdf") ? FileText : FileImage;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-accent underline-offset-4 hover:underline"
        >
            <Icon className="size-4 shrink-0" />
            <span className="max-w-[160px] truncate">
                {name ?? "Lihat Berkas"}
            </span>
        </a>
    );
}

export default function Index() {
    const { isAdmin } = useSharedProps();
    const [records, setRecords] = useState<EventVillageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState("");

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editing, setEditing] = useState<EventVillageItem | null>(null);
    const [form, setForm] = useState<FormFields>(emptyForm);
    const [file, setFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [saving, setSaving] = useState(false);

    const [deleting, setDeleting] = useState<EventVillageItem | null>(null);
    const [processingDelete, setProcessingDelete] = useState(false);

    const showError = (error: unknown, fallback: string) => {
        const text =
            error instanceof HttpError
                ? (error.data?.message ?? fallback)
                : fallback;
        toast.error(text);
    };

    const loadData = async () => {
        setLoading(true);
        try {
            setRecords(await http<EventVillageItem[]>(urls.data));
        } catch (error) {
            showError(error, "Gagal memuat data Event Village.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const filtered = useMemo(() => {
        const q = keyword.trim().toLowerCase();
        if (q === "") return records;

        return records.filter((item) =>
            [
                item.nama_event,
                item.kategori,
                item.tanggal_event,
                item.lokasi,
                item.harga_tiket,
            ].some((val) => val.toLowerCase().includes(q)),
        );
    }, [records, keyword]);

    const resetFileAndErrors = () => {
        setFile(null);
        setFileInputKey((key) => key + 1);
        setErrors({});
    };

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        resetFileAndErrors();
        setDialogOpen(true);
    };

    const openEdit = async (id: number) => {
        try {
            const data = await http<EventVillageItem>(urls.edit(id));
            setEditing(data);
            setForm({
                nama_event: data.nama_event,
                kategori: data.kategori,
                tanggal_event: data.tanggal_event,
                lokasi: data.lokasi,
                harga_tiket: data.harga_tiket,
            });
            resetFileAndErrors();
            setDialogOpen(true);
        } catch (error) {
            showError(error, "Data event tidak ditemukan.");
        }
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [event.target.name]: event.target.value });
    };

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setSaving(true);
        setErrors({});

        const formData = new FormData();
        Object.entries(form).forEach(([key, value]) =>
            formData.append(key, value),
        );

        if (file) {
            formData.append("berkas", file);
        }

        if (editing) {
            formData.append("_method", "PUT");
        }

        try {
            const result = await http<{ success: string }>(
                editing ? urls.update(editing.id) : urls.store,
                {
                    method: "POST",
                    body: formData,
                },
            );

            setDialogOpen(false);
            toast.success(result.success);
            await loadData();
        } catch (error) {
            if (error instanceof HttpError && error.status === 422) {
                setErrors(error.data?.errors ?? {});
            } else {
                showError(error, "Terjadi kesalahan saat menyimpan data.");
            }
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;

        setProcessingDelete(true);
        try {
            const result = await http<{ success: string }>(
                urls.destroy(deleting.id),
                {
                    method: "DELETE",
                },
            );
            toast.success(result.success);
            await loadData();
        } catch (error) {
            showError(error, "Data event gagal dihapus.");
        } finally {
            setProcessingDelete(false);
            setDeleting(null);
        }
    };

    return (
        <VillageLayout breadcrumbs={breadcrumbs}>
            <Head title="Event Village - CRUD AJAX" />

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="flex flex-wrap items-center gap-2.5 text-2xl font-bold text-text">
                            Manajemen Event Village
                            <span className="rounded-full border border-accent/30 bg-accent/15 px-3 py-0.5 text-xs font-bold text-accent">
                                {records.length} Event
                            </span>
                        </h1>
                        <p className="text-sm text-muted">
                            Seluruh operasi tambah, ubah, hapus, dan upload
                            poster berjalan dengan AJAX (fetch) tanpa reload
                            halaman.
                        </p>
                    </div>
                    {isAdmin && (
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-accent-hover active:scale-[0.98]"
                        >
                            <Plus className="size-4" /> Tambah Event Village
                        </button>
                    )}
                </div>

                <div className="relative max-w-md">
                    <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="Cari nama event, kategori, lokasi, tiket..."
                        className="w-full rounded-xl border border-border bg-surface py-2 pr-4 pl-10 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
                    />
                </div>

                <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-xs">
                    <table className="w-full text-sm">
                        <thead className="bg-elevated text-left text-text">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">No</th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Nama Event
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Kategori
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Tanggal
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Lokasi
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Harga Tiket
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Poster / Berkas
                                </th>
                                {isAdmin && (
                                    <th className="px-4 py-3.5 text-right font-semibold">
                                        Aksi
                                    </th>
                                )}
                            </tr>
                        </thead>
                        <tbody>
                            {loading &&
                                [0, 1, 2, 3].map((row) => (
                                    <tr
                                        key={`skeleton-${row}`}
                                        className="border-t border-border"
                                    >
                                        <td
                                            colSpan={isAdmin ? 8 : 7}
                                            className="px-4 py-3.5"
                                        >
                                            <div className="village-skeleton h-5 w-full" />
                                        </td>
                                    </tr>
                                ))}
                            {!loading && filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={isAdmin ? 8 : 7}
                                        className="px-4 py-10 text-center text-muted"
                                    >
                                        {records.length === 0
                                            ? "Belum ada data Event Village."
                                            : "Data event tidak ditemukan."}
                                    </td>
                                </tr>
                            )}
                            {!loading &&
                                filtered.map((item, index) => (
                                    <tr
                                        key={item.id}
                                        className="border-t border-border transition hover:bg-elevated/50"
                                    >
                                        <td className="px-4 py-3 text-muted">
                                            {index + 1}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-text">
                                            {item.nama_event}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-semibold text-text">
                                                {item.kategori}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-text">
                                            {item.tanggal_event}
                                        </td>
                                        <td className="px-4 py-3 text-muted">
                                            {item.lokasi}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-accent">
                                            {item.harga_tiket}
                                        </td>
                                        <td className="px-4 py-3">
                                            <FileLink
                                                url={item.berkas_url}
                                                name={item.nama_berkas}
                                            />
                                        </td>
                                        {isAdmin && (
                                            <td className="px-4 py-3">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            openEdit(item.id)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-semibold text-text transition hover:border-accent active:scale-95"
                                                    >
                                                        <Pencil className="size-3.5" />{" "}
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleting(item)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 active:scale-95"
                                                    >
                                                        <Trash2 className="size-3.5" />{" "}
                                                        Hapus
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {isAdmin && dialogOpen && (
                <div className="village-modal-backdrop fixed inset-0 z-[999] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                    <div className="village-modal-panel max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-surface p-6 text-text shadow-xl">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <div>
                                <h2 className="text-xl font-bold text-text">
                                    {editing
                                        ? "Edit Event Village"
                                        : "Tambah Event Village"}
                                </h2>
                                <p className="text-xs text-muted">
                                    Lengkapi informasi acara beserta berkas
                                    poster/panduannya.
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setDialogOpen(false)}
                                className="rounded-lg p-1 text-muted hover:bg-elevated hover:text-text"
                            >
                                <X className="size-5" />
                            </button>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            noValidate
                            className="mt-4 space-y-4"
                        >
                            {fields.map((field) => (
                                <div key={field.name} className="grid gap-1">
                                    <label
                                        htmlFor={field.name}
                                        className="text-xs font-semibold text-text"
                                    >
                                        {field.label}{" "}
                                        <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        id={field.name}
                                        name={field.name}
                                        type={field.type ?? "text"}
                                        placeholder={field.placeholder}
                                        value={form[field.name]}
                                        onChange={handleChange}
                                        className={`rounded-xl border bg-background px-3.5 py-2 text-sm text-text placeholder:text-muted focus:outline-none ${
                                            errors[field.name]
                                                ? "border-red-500"
                                                : "border-border focus:border-accent"
                                        }`}
                                    />
                                    {errors[field.name]?.[0] && (
                                        <p className="text-xs text-red-500">
                                            {errors[field.name][0]}
                                        </p>
                                    )}
                                </div>
                            ))}

                            <div className="grid gap-1">
                                <label
                                    htmlFor="berkas"
                                    className="text-xs font-semibold text-text"
                                >
                                    Poster / Berkas Pendukung{" "}
                                    {!editing && (
                                        <span className="text-red-500">*</span>
                                    )}
                                </label>
                                <input
                                    key={fileInputKey}
                                    id="berkas"
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) =>
                                        setFile(e.target.files?.[0] ?? null)
                                    }
                                    className="rounded-xl border border-border bg-background px-3 py-2 text-xs text-text file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                />
                                <p className="text-xs text-muted">
                                    Format jpg, jpeg, png, atau pdf (Maks. 2
                                    MB).{" "}
                                    {editing &&
                                        "Kosongkan jika tidak ingin mengganti berkas."}
                                </p>
                                {editing?.berkas_url && (
                                    <p className="mt-1 text-xs text-muted">
                                        Berkas saat ini:{" "}
                                        <FileLink
                                            url={editing.berkas_url}
                                            name={editing.nama_berkas}
                                        />
                                    </p>
                                )}
                                {errors.berkas?.[0] && (
                                    <p className="text-xs text-red-500">
                                        {errors.berkas[0]}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 border-t border-border pt-3">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setDialogOpen(false)}
                                    className="rounded-xl border border-border bg-elevated px-4 py-2 text-sm font-medium text-text hover:opacity-90"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
                                >
                                    {saving && (
                                        <LoaderCircle className="size-4 animate-spin" />
                                    )}
                                    {saving ? "Menyimpan..." : "Simpan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {isAdmin && (
                <ConfirmDialog
                    open={deleting !== null}
                    description={`Yakin ingin menghapus event "${deleting?.nama_event}" beserta berkas posternya?`}
                    processing={processingDelete}
                    onConfirm={handleDelete}
                    onOpenChange={(open) => !open && setDeleting(null)}
                />
            )}
        </VillageLayout>
    );
}
