import { Head, Link, useForm } from "@inertiajs/react";
import type { FormEvent } from "react";
import PublicLayout from "@/layouts/public-layout";

export default function Login() {
    const form = useForm({
        email: "",
        password: "",
        remember: false,
    });

    const submit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post("/login", { preserveScroll: true });
    };

    return (
        <PublicLayout>
            <Head title="Masuk" />
            <section className="auth-page">
                <header className="auth-page__heading">
                    <h1>Masuk</h1>
                    <p>Lanjutkan menjelajahi kegiatan di desamu.</p>
                </header>

                <form onSubmit={submit} className="auth-form">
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
                            autoComplete="current-password"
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

                    <label className="auth-remember">
                        <input
                            type="checkbox"
                            checked={form.data.remember}
                            onChange={(event) =>
                                form.setData("remember", event.target.checked)
                            }
                        />
                        Ingat saya
                    </label>

                    <button type="submit" disabled={form.processing}>
                        {form.processing ? "Memproses..." : "Masuk"}
                    </button>
                </form>

                <p className="auth-page__footer">
                    Belum punya akun? <Link href="/role">Daftar</Link>
                </p>
            </section>
        </PublicLayout>
    );
}
