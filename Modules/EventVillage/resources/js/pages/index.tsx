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
import { AlertMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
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

type Message = { type: "success" | "error"; text: string } | null;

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
        placeholder: "Contoh: Festival Lampion Baturraden",
    },
    {
        name: "kategori",
        label: "Kategori Event",
        placeholder: "Contoh: Budaya & Seni / Kuliner",
    },
    { name: "tanggal_event", label: "Tanggal Pelaksanaan", type: "date" },
    {
        name: "lokasi",
        label: "Lokasi Area The Village",
        placeholder: "Contoh: Amphitheater Danau",
    },
    {
        name: "harga_tiket",
        label: "Harga Tiket Masuk",
        placeholder: "Contoh: Rp 35.000 atau Gratis",
    },
];

const urls = {
    data: "/event-village/data",
    store: "/event-village",
    edit: (id: number) => `/event-village/${id}/edit`,
    update: (id: number) => `/event-village/${id}`,
    destroy: (id: number) => `/event-village/${id}`,
};

const breadcrumbs = [{ title: "Event Village (AJAX)", href: "/event-village" }];

function FileLink({ url, name }: { url: string | null; name: string | null }) {
    if (!url) {
        return <span className="text-gray-400">-</span>;
    }

    const Icon = name?.toLowerCase().endsWith(".pdf") ? FileText : FileImage;

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-medium text-[#2E5A44] underline-offset-4 hover:underline"
        >
            <Icon className="size-4 shrink-0" />
            <span className="truncate max-w-[160px]">
                {name ?? "Lihat Berkas"}
            </span>
        </a>
    );
}

export default function Index() {
    const [records, setRecords] = useState<EventVillageItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyword, setKeyword] = useState("");
    const [message, setMessage] = useState<Message>(null);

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
        setMessage({ type: "error", text });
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
            setMessage({ type: "success", text: result.success });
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
            setMessage({ type: "success", text: result.success });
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
                        <h1 className="flex items-center gap-2.5 font-serif text-2xl font-bold text-[#1E3F2B]">
                            Manajemen Event Village
                            <span className="rounded-full bg-[#C89D54] px-3 py-0.5 font-sans text-xs font-bold text-[#1E3F2B]">
                                {records.length} Event
                            </span>
                        </h1>
                        <p className="text-sm text-gray-600">
                            Seluruh operasi tambah, ubah, hapus, dan upload
                            poster berjalan dengan AJAX (fetch) tanpa reload
                            halaman.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1E3F2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2E5A44] shadow-xs"
                    >
                        <Plus className="size-4" /> Tambah Event Village
                    </button>
                </div>

                <AlertMessage
                    type={message?.type ?? "success"}
                    message={message?.text}
                    onClose={() => setMessage(null)}
                />

                <div className="relative max-w-md">
                    <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-400" />
                    <input
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                        placeholder="Cari nama event, kategori, lokasi, tiket..."
                        className="w-full rounded-xl border border-[#D5CBB8] bg-white py-2 pr-4 pl-10 text-sm focus:border-[#2E5A44] focus:outline-none"
                    />
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#E2D9C8] bg-white shadow-xs">
                    <table className="w-full text-sm">
                        <thead className="bg-[#F3EDE2] text-left text-[#1E3F2B]">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">
                                    No
                                </th>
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
                                <th className="px-4 py-3.5 text-right font-semibold">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-10 text-center text-gray-500"
                                    >
                                        <LoaderCircle className="mx-auto size-6 animate-spin text-[#2E5A44]" />
                                    </td>
                                </tr>
                            )}
                            {!loading && filtered.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-10 text-center text-gray-500"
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
                                        className="border-t border-[#EFE9DD] hover:bg-[#FAF7F2]/60"
                                    >
                                        <td className="px-4 py-3">
                                            {index + 1}
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-[#1E3F2B]">
                                            {item.nama_event}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="rounded-full bg-[#EBF3EE] px-2.5 py-0.5 text-xs font-semibold text-[#1E3F2B]">
                                                {item.kategori}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.tanggal_event}
                                        </td>
                                        <td className="px-4 py-3">
                                            {item.lokasi}
                                        </td>
                                        <td className="px-4 py-3 font-medium text-[#2E5A44]">
                                            {item.harga_tiket}
                                        </td>
                                        <td className="px-4 py-3">
                                            <FileLink
                                                url={item.berkas_url}
                                                name={item.nama_berkas}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        openEdit(item.id)
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-lg border border-[#D5CBB8] px-3 py-1.5 text-xs font-semibold text-[#1E3F2B] hover:bg-[#F3EDE2]"
                                                >
                                                    <Pencil className="size-3.5" />{" "}
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setDeleting(item)
                                                    }
                                                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                                                >
                                                    <Trash2 className="size-3.5" />{" "}
                                                    Hapus
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Dialog Form Tambah / Edit Event Village */}
            {dialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-2xl border border-[#E2D9C8] bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-[#EFE9DD] pb-3">
                            <div>
                                <h2 className="font-serif text-xl font-bold text-[#1E3F2B]">
                                    {editing
                                        ? "Edit Event Village"
                                        : "Tambah Event Village"}
                                </h2>
                                <p className="text-xs text-gray-500">
                                    Lengkapi informasi acara beserta berkas
                                    poster/panduannya.
                                </p>
                            </div>
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setDialogOpen(false)}
                                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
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
                                        className="text-xs font-semibold text-[#1E3F2B]"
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
                                        className={`rounded-xl border px-3.5 py-2 text-sm focus:outline-none ${
                                            errors[field.name]
                                                ? "border-red-500 bg-red-50/30"
                                                : "border-[#D5CBB8] focus:border-[#2E5A44]"
                                        }`}
                                    />
                                    {errors[field.name]?.[0] && (
                                        <p className="text-xs text-red-600">
                                            {errors[field.name][0]}
                                        </p>
                                    )}
                                </div>
                            ))}

                            <div className="grid gap-1">
                                <label
                                    htmlFor="berkas"
                                    className="text-xs font-semibold text-[#1E3F2B]"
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
                                    className="rounded-xl border border-[#D5CBB8] bg-[#FAF7F2] px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-[#1E3F2B] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                                />
                                <p className="text-xs text-gray-500">
                                    Format jpg, jpeg, png, atau pdf (Maks. 2
                                    MB).{" "}
                                    {editing &&
                                        "Kosongkan jika tidak ingin mengganti berkas."}
                                </p>
                                {editing?.berkas_url && (
                                    <p className="text-xs mt-1">
                                        Berkas saat ini:{" "}
                                        <FileLink
                                            url={editing.berkas_url}
                                            name={editing.nama_berkas}
                                        />
                                    </p>
                                )}
                                {errors.berkas?.[0] && (
                                    <p className="text-xs text-red-600">
                                        {errors.berkas[0]}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2 pt-3 border-t border-[#EFE9DD]">
                                <button
                                    type="button"
                                    disabled={saving}
                                    onClick={() => setDialogOpen(false)}
                                    className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#1E3F2B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2E5A44] disabled:opacity-50"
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

            <ConfirmDialog
                open={deleting !== null}
                description={`Yakin ingin menghapus event "${deleting?.nama_event}" beserta berkas posternya?`}
                processing={processingDelete}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </VillageLayout>
    );
}
