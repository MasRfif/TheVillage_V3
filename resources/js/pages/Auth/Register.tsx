import { Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import PublicLayout from "@/layouts/public-layout";

type RegistrationRole = "USER" | "PENYELENGGARA";

type RegistrationData = {
    nama_awal: string;
    nama_akhir: string;
    email: string;
    password: string;
    password_confirmation: string;
    role: RegistrationRole;
};

export default function Register({ role }: { role: RegistrationRole }) {
    const form = useForm<RegistrationData>({
        nama_awal: "",
        nama_akhir: "",
        email: "",
        password: "",
        password_confirmation: "",
        role,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post("/register", { preserveScroll: true });
    };

    return (
        <PublicLayout>
            <section className="auth-page">
                <header className="auth-page__heading">
                    <h1>Daftar akun</h1>
                    <p>
                        {role === "PENYELENGGARA"
                            ? "Buat akun penyelenggara untuk menyiapkan kegiatan desa."
                            : "Buat akun untuk menemukan dan mengikuti kegiatan desa."}
                    </p>
                </header>

                <form onSubmit={submit} className="auth-form">
                    <div className="auth-name-fields">
                        <div
                            className={`auth-field ${form.errors.nama_awal ? "ux-field--error" : ""}`}
                        >
                            <label htmlFor="nama_awal">Nama depan</label>
                            <input
                                id="nama_awal"
                                autoComplete="given-name"
                                value={form.data.nama_awal}
                                onChange={(event) =>
                                    form.setData("nama_awal", event.target.value)
                                }
                                required
                            />
                            {form.errors.nama_awal && (
                                <p className="field-error" role="alert">
                                    {form.errors.nama_awal}
                                </p>
                            )}
                        </div>
                        <div className="auth-field">
                            <label htmlFor="nama_akhir">Nama belakang</label>
                            <input
                                id="nama_akhir"
                                autoComplete="family-name"
                                value={form.data.nama_akhir}
                                onChange={(event) =>
                                    form.setData("nama_akhir", event.target.value)
                                }
                            />
                            {form.errors.nama_akhir && (
                                <p className="field-error" role="alert">
                                    {form.errors.nama_akhir}
                                </p>
                            )}
                        </div>
                    </div>

                    <div
                        className={`auth-field ${form.errors.email ? "ux-field--error" : ""}`}
                    >
                        <label htmlFor="email">Email</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={form.data.email}
                            onChange={(event) =>
                                form.setData("email", event.target.value)
                            }
                            required
                        />
                        {form.errors.email && (
                            <p className="field-error" role="alert">
                                {form.errors.email}
                            </p>
                        )}
                    </div>

                    <div
                        className={`auth-field ${form.errors.password ? "ux-field--error" : ""}`}
                    >
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password}
                            onChange={(event) =>
                                form.setData("password", event.target.value)
                            }
                            required
                        />
                        {form.errors.password && (
                            <p className="field-error" role="alert">
                                {form.errors.password}
                            </p>
                        )}
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password_confirmation">
                            Konfirmasi password
                        </label>
                        <input
                            id="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            value={form.data.password_confirmation}
                            onChange={(event) =>
                                form.setData(
                                    "password_confirmation",
                                    event.target.value,
                                )
                            }
                            required
                        />
                    </div>

                    <button type="submit" disabled={form.processing}>
                        {form.processing ? "Membuat akun..." : "Buat akun"}
                    </button>
                </form>

                <p className="auth-page__footer">
                    Sudah punya akun? <Link href="/login">Masuk</Link>
                </p>
            </section>
        </PublicLayout>
    );
}
