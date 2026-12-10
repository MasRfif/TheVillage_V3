import { Link } from "@inertiajs/react";
import type { FormEvent } from "react";

export type UserFormData = {
    name: string;
    email: string;
    role: string;
    password: string;
    password_confirmation: string;
};

type UserFormProps = {
    data: UserFormData;
    errors: Partial<Record<keyof UserFormData, string>>;
    processing: boolean;
    roles: { value: string; label: string }[];
    isEdit?: boolean;
    submitLabel: string;
    setData: (key: keyof UserFormData, value: string) => void;
    onSubmit: (event: FormEvent) => void;
};

export function UserForm({
    data,
    errors,
    processing,
    roles,
    isEdit = false,
    submitLabel,
    setData,
    onSubmit,
}: UserFormProps) {
    return (
        <form
            onSubmit={onSubmit}
            noValidate
            className="max-w-xl space-y-5 rounded-2xl border border-border bg-surface p-6 shadow-xs"
        >
            <div className="grid gap-1.5">
                <label htmlFor="name" className="text-sm font-semibold text-text">
                    Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                    autoFocus
                />
                {errors.name && (
                    <p className="text-xs text-red-500">{errors.name}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="email"
                    className="text-sm font-semibold text-text"
                >
                    Alamat Email <span className="text-red-500">*</span>
                </label>
                <input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData("email", e.target.value)}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                />
                {errors.email && (
                    <p className="text-xs text-red-500">{errors.email}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label htmlFor="role" className="text-sm font-semibold text-text">
                    Role Pengguna <span className="text-red-500">*</span>
                </label>
                <select
                    id="role"
                    value={data.role}
                    onChange={(e) => setData("role", e.target.value)}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                >
                    {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
                {errors.role && (
                    <p className="text-xs text-red-500">{errors.role}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="password"
                    className="text-sm font-semibold text-text"
                >
                    Password {!isEdit && <span className="text-red-500">*</span>}
                </label>
                <input
                    id="password"
                    type="password"
                    value={data.password}
                    onChange={(e) => setData("password", e.target.value)}
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                />
                {isEdit && (
                    <p className="text-xs text-muted">
                        Kosongkan jika tidak ingin mengganti password.
                    </p>
                )}
                {errors.password && (
                    <p className="text-xs text-red-500">{errors.password}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="password_confirmation"
                    className="text-sm font-semibold text-text"
                >
                    Konfirmasi Password
                </label>
                <input
                    id="password_confirmation"
                    type="password"
                    value={data.password_confirmation}
                    onChange={(e) =>
                        setData("password_confirmation", e.target.value)
                    }
                    className="rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-text focus:border-accent focus:outline-none"
                />
            </div>

            <div className="flex gap-2 pt-2">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
                >
                    {processing ? "Menyimpan..." : submitLabel}
                </button>
                <Link
                    href="/admin/users"
                    className="rounded-xl border border-border bg-elevated px-5 py-2.5 text-sm font-medium text-text hover:opacity-90"
                >
                    Batal
                </Link>
            </div>
        </form>
    );
}
