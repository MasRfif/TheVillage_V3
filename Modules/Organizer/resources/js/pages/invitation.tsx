import { Head, Link, router } from "@inertiajs/react";
import { Calendar, CheckCircle2, MapPin, ShieldCheck, XCircle } from "lucide-react";
import { useState } from "react";
import PublicLayout from "@/layouts/public-layout";
import { useSharedProps } from "@/hooks/use-shared-props";

type InvitationProps = {
    invitation: {
        token: string;
        role_event: string;
        role_label: string;
        role_description: string;
        status_member: string;
        event: {
            id?: number;
            nama_event: string;
            tanggal_mulai?: string | null;
            desa?: string | null;
            lokasi?: string | null;
        };
        invitee: {
            id?: number;
            name?: string | null;
            email?: string | null;
        };
        inviter: {
            name: string;
        };
    };
    isMatchedUser: boolean;
    loginUrl: string;
};

export default function Invitation({
    invitation,
    isMatchedUser,
    loginUrl,
}: InvitationProps) {
    const { user } = useSharedProps();
    const [submitting, setSubmitting] = useState(false);

    const accept = () => {
        setSubmitting(true);
        router.post(
            `/organizer/invitations/${invitation.token}/accept`,
            {},
            { onFinish: () => setSubmitting(false) },
        );
    };

    const decline = () => {
        setSubmitting(true);
        router.post(
            `/organizer/invitations/${invitation.token}/decline`,
            {},
            { onFinish: () => setSubmitting(false) },
        );
    };

    return (
        <PublicLayout>
            <Head title="Konfirmasi Undangan Staf" />
            <section className="mx-auto w-[min(38rem,calc(100%-2rem))] pt-28 pb-20">
                <div className="space-y-6 rounded-2xl border border-border bg-surface p-6 sm:p-8">
                    <div>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/15 px-3 py-1 text-xs font-semibold text-accent">
                            <ShieldCheck className="size-3.5" />
                            Undangan Staf Acara
                        </span>
                        <h1 className="mt-3 text-2xl font-bold text-text sm:text-3xl">
                            Konfirmasi Bergabung ke Tim
                        </h1>
                        <p className="mt-1.5 text-sm text-muted">
                            <strong className="text-text">
                                {invitation.inviter.name}
                            </strong>{" "}
                            mengundang{" "}
                            <strong className="text-text">
                                {invitation.invitee.email}
                            </strong>{" "}
                            untuk menjadi staf acara di The Village.
                        </p>
                    </div>

                    <div className="space-y-3 rounded-xl border border-border bg-background p-4 text-sm">
                        <div>
                            <span className="block text-xs text-muted">
                                Nama Acara
                            </span>
                            <strong className="text-base text-text">
                                {invitation.event.nama_event}
                            </strong>
                        </div>

                        {(invitation.event.tanggal_mulai ||
                            invitation.event.lokasi) && (
                            <div className="flex flex-wrap gap-4 text-xs text-muted">
                                {invitation.event.tanggal_mulai && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Calendar className="size-3.5 text-accent" />
                                        {new Date(
                                            invitation.event.tanggal_mulai,
                                        ).toLocaleDateString("id-ID", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </span>
                                )}
                                {invitation.event.lokasi && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="size-3.5 text-accent" />
                                        {invitation.event.lokasi}
                                    </span>
                                )}
                            </div>
                        )}

                        <div className="border-t border-border pt-3">
                            <span className="block text-xs text-muted">
                                Jobdesk yang Diberikan
                            </span>
                            <strong className="text-accent">
                                {invitation.role_label}
                            </strong>
                            <p className="mt-1 text-xs text-muted">
                                {invitation.role_description}
                            </p>
                        </div>
                    </div>

                    {!user ? (
                        <div className="space-y-3">
                            <p className="text-sm text-muted">
                                Masuk terlebih dahulu menggunakan akun{" "}
                                <strong className="text-text">
                                    {invitation.invitee.email}
                                </strong>{" "}
                                untuk menerima undangan ini.
                            </p>
                            <Link
                                href={loginUrl}
                                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover"
                            >
                                Masuk untuk Konfirmasi
                            </Link>
                        </div>
                    ) : !isMatchedUser ? (
                        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
                            Anda sedang login sebagai{" "}
                            <strong>{user.email}</strong>, sedangkan undangan
                            ini dikirim untuk{" "}
                            <strong>{invitation.invitee.email}</strong>.
                            Silakan keluar dan login menggunakan akun yang
                            sesuai.
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={accept}
                                className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95 disabled:opacity-60"
                            >
                                <CheckCircle2 className="size-4" />
                                Terima Undangan
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={decline}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-elevated px-5 text-sm font-semibold text-text transition hover:border-red-500 active:scale-95 disabled:opacity-60"
                            >
                                <XCircle className="size-4" />
                                Tolak
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </PublicLayout>
    );
}
