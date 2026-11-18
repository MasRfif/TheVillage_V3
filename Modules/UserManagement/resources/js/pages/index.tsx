import { Head, Link, router } from "@inertiajs/react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useSharedProps } from "@/hooks/use-shared-props";
import VillageLayout from "@/layouts/village-layout";

type UserRow = {
    id: number;
    name: string;
    email: string;
    role: "admin" | "user";
    role_label: string;
    created_at: string | null;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

type IndexProps = {
    users: {
        data: UserRow[];
        links: PaginationLink[];
        from: number | null;
        to: number | null;
        total: number;
    };
    filters: { search: string; role: string };
    roles: { value: string; label: string }[];
};

const breadcrumbs = [{ title: "Kelola User", href: "/admin/users" }];

export default function Index({ users, filters, roles }: IndexProps) {
    const { user: currentUser } = useSharedProps();
    const [search, setSearch] = useState(filters.search);
    const [deleting, setDeleting] = useState<UserRow | null>(null);
    const [processing, setProcessing] = useState(false);

    const applyFilters = (params: { search?: string; role?: string }) => {
        router.get(
            "/admin/users",
            { ...filters, search, ...params },
            { preserveState: true, replace: true },
        );
    };

    const handleSearch = (event: FormEvent) => {
        event.preventDefault();
        applyFilters({ search });
    };

    const handleDelete = () => {
        if (!deleting) return;

        router.delete(`/admin/users/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    return (
        <VillageLayout breadcrumbs={breadcrumbs}>
            <Head title="Kelola User" />

            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="font-serif text-2xl font-bold text-[#1E3F2B]">
                            Kelola User (Modul HMVC Inertia)
                        </h1>
                        <p className="text-sm text-gray-600">
                            Total {users.total} akun terdaftar pada sistem The
                            Village.
                        </p>
                    </div>
                    <Link
                        href="/admin/users/create"
                        className="inline-flex items-center gap-2 rounded-xl bg-[#1E3F2B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2E5A44] shadow-xs"
                    >
                        <Plus className="size-4" /> Tambah User
                    </Link>
                </div>

                <FlashMessage />

                <div className="flex flex-wrap gap-3">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-1 gap-2 max-w-md"
                    >
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau email..."
                            className="flex-1 rounded-xl border border-[#D5CBB8] bg-white px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C89D54] px-4 py-2 text-sm font-semibold text-[#1E3F2B] hover:opacity-90"
                        >
                            <Search className="size-4" /> Cari
                        </button>
                    </form>

                    <select
                        value={filters.role}
                        onChange={(e) => applyFilters({ role: e.target.value })}
                        className="rounded-xl border border-[#D5CBB8] bg-white px-3.5 py-2 text-sm"
                    >
                        <option value="">Semua Role</option>
                        {roles.map((role) => (
                            <option key={role.value} value={role.value}>
                                {role.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-[#E2D9C8] bg-white shadow-xs">
                    <table className="w-full text-sm">
                        <thead className="bg-[#F3EDE2] text-left text-[#1E3F2B]">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">
                                    No
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Nama
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Email
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Role
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Terdaftar
                                </th>
                                <th className="px-4 py-3.5 text-right font-semibold">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-4 py-8 text-center text-gray-500"
                                    >
                                        Data user tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {users.data.map((user, index) => (
                                <tr
                                    key={user.id}
                                    className="border-t border-[#EFE9DD] hover:bg-[#FAF7F2]/60"
                                >
                                    <td className="px-4 py-3">
                                        {(users.from ?? 1) + index}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-[#1E3F2B]">
                                        {user.name}
                                        {currentUser &&
                                            user.id === currentUser.id && (
                                                <span className="ml-2 rounded-full border border-[#C89D54] bg-[#C89D54]/15 px-2 py-0.5 text-xs font-medium text-[#1E3F2B]">
                                                    Anda
                                                </span>
                                            )}
                                    </td>
                                    <td className="px-4 py-3">{user.email}</td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                user.role === "admin"
                                                    ? "bg-[#1E3F2B] text-white"
                                                    : "bg-gray-200 text-gray-800"
                                            }`}
                                        >
                                            {user.role_label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-gray-500">
                                        {user.created_at}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/admin/users/${user.id}/edit`}
                                                className="inline-flex items-center gap-1 rounded-lg border border-[#D5CBB8] px-3 py-1.5 text-xs font-semibold text-[#1E3F2B] hover:bg-[#F3EDE2]"
                                            >
                                                <Pencil className="size-3.5" />{" "}
                                                Edit
                                            </Link>
                                            {currentUser &&
                                                user.id !== currentUser.id && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleting(user)
                                                        }
                                                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                                                    >
                                                        <Trash2 className="size-3.5" />{" "}
                                                        Hapus
                                                    </button>
                                                )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="text-gray-600">
                        Menampilkan {users.from ?? 0}–{users.to ?? 0} dari{" "}
                        {users.total} data
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {users.links.map((link, idx) =>
                            link.url ? (
                                <Link
                                    key={idx}
                                    href={link.url}
                                    preserveScroll
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                        link.active
                                            ? "bg-[#1E3F2B] text-white"
                                            : "border border-[#D5CBB8] bg-white text-[#1E3F2B]"
                                    }`}
                                >
                                    {cleanLabel(link.label)}
                                </Link>
                            ) : (
                                <span
                                    key={idx}
                                    className="rounded-lg border border-gray-200 bg-gray-100 px-3 py-1.5 text-xs text-gray-400"
                                >
                                    {cleanLabel(link.label)}
                                </span>
                            ),
                        )}
                    </div>
                </div>
            </div>

            <ConfirmDialog
                open={deleting !== null}
                description={`Yakin ingin menghapus user "${deleting?.name}"? Tindakan ini tidak dapat dibatalkan.`}
                processing={processing}
                onConfirm={handleDelete}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </VillageLayout>
    );
}

function cleanLabel(label: string): string {
    return label.replace("&laquo;", "«").replace("&raquo;", "»");
}
