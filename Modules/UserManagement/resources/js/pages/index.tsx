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
    role: "ADMIN_BG" | "ADMIN_SYSTEM" | "PENYELENGGARA" | "USER";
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
                        <h1 className="text-2xl font-bold text-text">
                            Kelola User
                        </h1>
                        <p className="text-sm text-muted">
                            Total {users.total} akun terdaftar pada sistem The
                            Village.
                        </p>
                    </div>
                    <Link
                        href="/admin/users/create"
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-accent-hover active:scale-[0.98]"
                    >
                        <Plus className="size-4" /> Tambah User
                    </Link>
                </div>

                <FlashMessage />

                <div className="flex flex-wrap gap-3">
                    <form
                        onSubmit={handleSearch}
                        className="flex max-w-md flex-1 gap-2"
                    >
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama atau email..."
                            className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95"
                        >
                            <Search className="size-4" /> Cari
                        </button>
                    </form>

                    <select
                        value={filters.role}
                        onChange={(e) => applyFilters({ role: e.target.value })}
                        className="rounded-xl border border-border bg-surface px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                    >
                        <option value="">Semua Role</option>
                        {roles.map((role) => (
                            <option key={role.value} value={role.value}>
                                {role.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-xs">
                    <table className="w-full text-sm">
                        <thead className="bg-elevated text-left text-text">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">No</th>
                                <th className="px-4 py-3.5 font-semibold">Nama</th>
                                <th className="px-4 py-3.5 font-semibold">Email</th>
                                <th className="px-4 py-3.5 font-semibold">Role</th>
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
                                        className="px-4 py-8 text-center text-muted"
                                    >
                                        Data user tidak ditemukan.
                                    </td>
                                </tr>
                            )}
                            {users.data.map((user, index) => (
                                <tr
                                    key={user.id}
                                    className="border-t border-border transition hover:bg-elevated/50"
                                >
                                    <td className="px-4 py-3 text-muted">
                                        {(users.from ?? 1) + index}
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-text">
                                        {user.name}
                                        {currentUser &&
                                            user.id === currentUser.id && (
                                                <span className="ml-2 rounded-full border border-accent/40 bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent">
                                                    Anda
                                                </span>
                                            )}
                                    </td>
                                    <td className="px-4 py-3 text-text">
                                        {user.email}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                user.role === "ADMIN_BG" ||
                                                user.role === "ADMIN_SYSTEM"
                                                    ? "bg-accent text-white"
                                                    : "border border-border bg-elevated text-text"
                                            }`}
                                        >
                                            {user.role_label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-muted">
                                        {user.created_at}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-2">
                                            <Link
                                                href={`/admin/users/${user.id}/edit`}
                                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs font-semibold text-text transition hover:border-accent"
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
                                                        className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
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

                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p className="text-muted">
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
                                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                                        link.active
                                            ? "bg-accent text-white"
                                            : "border border-border bg-surface text-text hover:border-accent"
                                    }`}
                                >
                                    {cleanLabel(link.label)}
                                </Link>
                            ) : (
                                <span
                                    key={idx}
                                    className="rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs text-muted opacity-60"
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
