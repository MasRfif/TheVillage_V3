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
            className="max-w-xl space-y-5 rounded-2xl border border-[#E2D9C8] bg-white p-6 shadow-xs"
        >
            <div className="grid gap-1.5">
                <label
                    htmlFor="name"
                    className="text-sm font-semibold text-[#1E3F2B]"
                >
                    Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                    id="name"
                    value={data.name}
                    onChange={(e) => setData("name", e.target.value)}
                    className="rounded-xl border border-[#D5CBB8] px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                    autoFocus
                />
                {errors.name && (
                    <p className="text-xs text-red-600">{errors.name}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="email"
                    className="text-sm font-semibold text-[#1E3F2B]"
                >
                    Alamat Email <span className="text-red-500">*</span>
                </label>
                <input
                    id="email"
                    type="email"
                    value={data.email}
                    onChange={(e) => setData("email", e.target.value)}
                    className="rounded-xl border border-[#D5CBB8] px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                />
                {errors.email && (
                    <p className="text-xs text-red-600">{errors.email}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="role"
                    className="text-sm font-semibold text-[#1E3F2B]"
                >
                    Role Pengguna <span className="text-red-500">*</span>
                </label>
                <select
                    id="role"
                    value={data.role}
                    onChange={(e) => setData("role", e.target.value)}
                    className="rounded-xl border border-[#D5CBB8] bg-white px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                >
                    {roles.map((role) => (
                        <option key={role.value} value={role.value}>
                            {role.label}
                        </option>
                    ))}
                </select>
                {errors.role && (
                    <p className="text-xs text-red-600">{errors.role}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="password"
                    className="text-sm font-semibold text-[#1E3F2B]"
                >
                    Password{" "}
                    {!isEdit && <span className="text-red-500">*</span>}
                </label>
                <input
                    id="password"
                    type="password"
                    value={data.password}
                    onChange={(e) => setData("password", e.target.value)}
                    className="rounded-xl border border-[#D5CBB8] px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                />
                {isEdit && (
                    <p className="text-xs text-gray-500">
                        Kosongkan jika tidak ingin mengganti password.
                    </p>
                )}
                {errors.password && (
                    <p className="text-xs text-red-600">{errors.password}</p>
                )}
            </div>

            <div className="grid gap-1.5">
                <label
                    htmlFor="password_confirmation"
                    className="text-sm font-semibold text-[#1E3F2B]"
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
                    className="rounded-xl border border-[#D5CBB8] px-3.5 py-2 text-sm focus:border-[#2E5A44] focus:outline-none"
                />
            </div>

            <div className="flex gap-2 pt-2">
                <button
                    type="submit"
                    disabled={processing}
                    className="rounded-xl bg-[#1E3F2B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2E5A44] disabled:opacity-50"
                >
                    {processing ? "Menyimpan..." : submitLabel}
                </button>
                <Link
                    href="/admin/users"
                    className="rounded-xl border border-[#D5CBB8] bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                    Batal
                </Link>
            </div>
        </form>
    );
}
