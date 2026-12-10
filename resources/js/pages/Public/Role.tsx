import { Head, Link } from "@inertiajs/react";
import { Building2, Users } from "lucide-react";
import PublicLayout from "@/layouts/public-layout";

type RoleChoice = {
    id: string;
    judul: string;
    to: string;
    desc: string;
};

export default function Role({ roles }: { roles: RoleChoice[] }) {
    return (
        <PublicLayout>
            <Head title="Pilih Peran" />
            <section className="role-page">
                <header className="role-page__heading">
                    <h1>Bergabung dengan The Village</h1>
                    <p>Pilih cara Anda ingin ikut serta dalam kegiatan desa.</p>
                </header>

                <div className="role-options">
                    {roles.map((role) => {
                        const Icon =
                            role.id === "PENYELENGGARA" ? Building2 : Users;

                        return (
                            <article key={role.id} className="role-option">
                                <span className="role-option__icon">
                                    <Icon
                                        aria-hidden="true"
                                        className="size-6"
                                    />
                                </span>
                                <h2>{role.judul}</h2>
                                <p>{role.desc}</p>
                                <Link
                                    href={role.to}
                                    className="role-option__cta"
                                >
                                    Lanjutkan pendaftaran
                                </Link>
                            </article>
                        );
                    })}
                </div>

                <p className="role-login-prompt">
                    Sudah punya akun? <Link href="/login">Masuk</Link>
                </p>
            </section>
        </PublicLayout>
    );
}
