import { Head, router, useForm } from "@inertiajs/react";
import { Check, Copy, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import { ConfirmDialog } from "@/components/confirm-dialog";
import VillageLayout from "@/layouts/village-layout";
import { toast } from "@/lib/toast";

type EventOption = { id: number; nama_event: string };
type UserOption = { id: number; name: string; email: string };
type Member = {
    id: number;
    role_event: string;
    role_label?: string;
    status_member: string;
    confirm_url?: string | null;
    can_modify?: boolean;
    event: EventOption;
    user: UserOption;
};

type Props = {
    members: { data: Member[] };
    events: EventOption[];
    users: UserOption[];
    canAssignOwner: boolean;
};

const jobdeskOptions = [
    {
        value: "PAYMENT_ADMIN",
        label: "Bagian Keuangan",
        desc: "Hanya melihat keuangan masuk & statistik pendapatan acara.",
    },
    {
        value: "TRAFFIC_ADMIN",
        label: "Sekretaris",
        desc: "Melihat jumlah orang masuk, kunjungan halaman event, & mengatur staf lainnya.",
    },
    {
        value: "PENYELENGGARA",
        label: "Pemilik Event",
        desc: "Akses penuh ke semua data acara, keuangan, statistik, dan staf.",
    },
    {
        value: "TICKET_ADMIN",
        label: "Admin Tiket",
        desc: "Memantau daftar tiket dan kuota peserta.",
    },
    {
        value: "VIEWER",
        label: "Pengamat",
        desc: "Melihat ringkasan acara tanpa hak ubah.",
    },
];

export default function Team({
    members,
    events,
    users,
    canAssignOwner,
}: Props) {
    const form = useForm({
        event_id: events[0]?.id ? String(events[0].id) : "",
        email: "",
        role_event: "PAYMENT_ADMIN",
    });
    const [deleting, setDeleting] = useState<Member | null>(null);
    const [processing, setProcessing] = useState(false);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    const availableRoles = canAssignOwner
        ? jobdeskOptions
        : jobdeskOptions.filter((r) => r.value !== "PENYELENGGARA");

    const selectedRoleInfo = availableRoles.find(
        (r) => r.value === form.data.role_event,
    );

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post("/organizer/team", {
            preserveScroll: true,
            onSuccess: () => form.setData("email", ""),
        });
    };

    const toggleStatus = (member: Member) => {
        router.put(
            `/organizer/team/${member.id}`,
            {
                status_member:
                    member.status_member === "AKTIF" ? "NONAKTIF" : "AKTIF",
            },
            { preserveScroll: true },
        );
    };

    const removeMember = () => {
        if (!deleting) return;

        router.delete(`/organizer/team/${deleting.id}`, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setDeleting(null);
            },
        });
    };

    const copyInviteLink = async (member: Member) => {
        if (!member.confirm_url) return;

        try {
            await navigator.clipboard.writeText(member.confirm_url);
            setCopiedId(member.id);
            toast.success(`Tautan undangan untuk ${member.user.email} disalin.`);
            window.setTimeout(() => setCopiedId(null), 1800);
        } catch {
            setCopiedId(null);
        }
    };

    const fieldClass =
        "min-h-11 w-full rounded-xl border border-border bg-background px-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none";

    return (
        <VillageLayout
            breadcrumbs={[{ title: "Tim & Staf Acara", href: "/organizer/team" }]}
        >
            <Head title="Tim & Staf Acara" />
            <div className="mx-auto max-w-6xl space-y-8">
                <header>
                    <p className="text-sm text-muted">Manajemen Staf</p>
                    <h1 className="mt-1 text-3xl font-bold text-text">
                        Undang & Atur Staf Acara
                    </h1>
                    <p className="mt-1 text-sm text-muted">
                        Masukkan alamat email calon staf sesuai jobdesk. Sistem
                        akan mengirim email konfirmasi ke penerima sebelum akses
                        staf aktif.
                    </p>
                </header>

                <FlashMessage />

                {/* Ringkasan Jobdesk */}
                <div className="grid gap-3 md:grid-cols-3">
                    {jobdeskOptions.slice(0, 3).map((role) => (
                        <div
                            key={role.value}
                            className="rounded-2xl border border-border bg-surface p-4"
                        >
                            <p className="flex items-center gap-1.5 text-sm font-bold text-accent">
                                <ShieldCheck className="size-4" />
                                {role.label}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                                {role.desc}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Form Undangan Via Email */}
                <form
                    onSubmit={submit}
                    className="space-y-4 rounded-2xl border border-border bg-surface p-5"
                >
                    <h2 className="flex items-center gap-2 text-base font-bold text-text">
                        <Mail className="size-4 text-accent" />
                        Kirim Undangan Staf via Email
                    </h2>

                    <div className="grid gap-4 md:grid-cols-3">
                        <label className="grid gap-1.5 text-sm font-medium">
                            <span>Acara</span>
                            <select
                                value={form.data.event_id}
                                onChange={(input) =>
                                    form.setData("event_id", input.target.value)
                                }
                                className={fieldClass}
                                required
                            >
                                <option value="">Pilih acara</option>
                                {events.map((event) => (
                                    <option key={event.id} value={event.id}>
                                        {event.nama_event}
                                    </option>
                                ))}
                            </select>
                        </label>

                        <label className="grid gap-1.5 text-sm font-medium">
                            <span>Email Staf</span>
                            <input
                                type="email"
                                list="registered-user-emails"
                                value={form.data.email}
                                onChange={(input) =>
                                    form.setData("email", input.target.value)
                                }
                                placeholder="nama@village.test"
                                className={fieldClass}
                                required
                            />
                            <datalist id="registered-user-emails">
                                {users.map((user) => (
                                    <option key={user.id} value={user.email}>
                                        {user.name}
                                    </option>
                                ))}
                            </datalist>
                        </label>

                        <label className="grid gap-1.5 text-sm font-medium">
                            <span>Jobdesk / Peran</span>
                            <select
                                value={form.data.role_event}
                                onChange={(input) =>
                                    form.setData(
                                        "role_event",
                                        input.target.value,
                                    )
                                }
                                className={fieldClass}
                            >
                                {availableRoles.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>

                    {selectedRoleInfo && (
                        <p className="text-xs text-muted">
                            Hak akses{" "}
                            <strong className="text-text">
                                {selectedRoleInfo.label}
                            </strong>
                            : {selectedRoleInfo.desc}
                        </p>
                    )}

                    {(form.errors.email || form.errors.event_id) && (
                        <p role="alert" className="text-sm text-red-500">
                            {form.errors.email || form.errors.event_id}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={form.processing}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover active:scale-95 disabled:opacity-60"
                    >
                        <Mail className="size-4" />
                        {form.processing
                            ? "Mengirim undangan..."
                            : "Kirim Undangan Email"}
                    </button>
                </form>

                {/* Daftar Anggota Staf */}
                <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                    <table className="w-full min-w-[48rem] text-left text-sm">
                        <thead className="bg-elevated text-text">
                            <tr>
                                <th className="px-4 py-3.5 font-semibold">
                                    Acara
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Staf & Email
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Jobdesk
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Status
                                </th>
                                <th className="px-4 py-3.5 font-semibold">
                                    Aksi
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {members.data.map((member) => (
                                <tr key={member.id}>
                                    <td className="px-4 py-3.5 font-medium text-text">
                                        {member.event.nama_event}
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="font-semibold text-text">
                                            {member.user.name}
                                        </div>
                                        <div className="text-xs text-muted">
                                            {member.user.email}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className="rounded-full border border-accent/30 bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                                            {member.role_label ??
                                                member.role_event}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <span className="rounded-full border border-border bg-elevated px-2.5 py-0.5 text-xs font-semibold text-text">
                                            {member.status_member === "PENDING"
                                                ? "Menunggu Konfirmasi"
                                                : member.status_member}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3.5">
                                        <div className="flex flex-wrap gap-2">
                                            {member.status_member ===
                                                "PENDING" &&
                                                member.confirm_url && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            copyInviteLink(
                                                                member,
                                                            )
                                                        }
                                                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 text-xs font-semibold text-text transition hover:border-accent active:scale-95"
                                                    >
                                                        {copiedId ===
                                                        member.id ? (
                                                            <>
                                                                <Check className="size-3.5 text-accent" />
                                                                Tersalin
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="size-3.5" />
                                                                Salin Link
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            {member.can_modify !== false && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            toggleStatus(member)
                                                        }
                                                        className="min-h-9 rounded-lg border border-border px-3 text-xs font-semibold text-text transition hover:border-accent active:scale-95"
                                                    >
                                                        {member.status_member ===
                                                        "AKTIF"
                                                            ? "Nonaktifkan"
                                                            : "Aktifkan"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setDeleting(member)
                                                        }
                                                        className="min-h-9 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white transition hover:bg-red-700 active:scale-95"
                                                    >
                                                        Hapus
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!members.data.length && (
                        <p className="py-8 text-center text-sm text-muted">
                            Belum ada anggota staf.
                        </p>
                    )}
                </div>
            </div>
            <ConfirmDialog
                open={deleting !== null}
                description={`Hapus ${deleting?.user.name} dari tim acara?`}
                processing={processing}
                onConfirm={removeMember}
                onOpenChange={(open) => !open && setDeleting(null)}
            />
        </VillageLayout>
    );
}
