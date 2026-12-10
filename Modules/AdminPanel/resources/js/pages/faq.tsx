import { Head, useForm } from "@inertiajs/react";
import { useState } from "react";
import type { FormEvent } from "react";
import { FlashMessage } from "@/components/alert-message";
import VillageLayout from "@/layouts/village-layout";

type Faq = {
    id: number;
    pertanyaan: string;
    user?: { name: string } | null;
};

type Props = { faqs: { data: Faq[] } };

function AnswerForm({ faq }: { faq: Faq }) {
    const [open, setOpen] = useState(false);
    const form = useForm({ faq_id: faq.id, jawaban: "" });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post("/admin/faq-answer", {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        });
    };

    return (
        <li className="py-5">
            <p className="font-semibold">{faq.pertanyaan}</p>
            <p className="mt-1 text-sm text-muted">
                {faq.user?.name ?? "Pengguna"}
            </p>
            <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen((value) => !value)}
                className="mt-3 min-h-10 rounded-lg border border-border px-3 text-sm font-semibold active:scale-95"
            >
                {open ? "Tutup jawaban" : "Tulis jawaban"}
            </button>
            {open && (
                <form onSubmit={submit} className="village-inline-reveal mt-3 space-y-3">
                    <label className="block text-sm font-medium" htmlFor={`faq-${faq.id}`}>
                        Jawaban
                    </label>
                    <textarea
                        id={`faq-${faq.id}`}
                        value={form.data.jawaban}
                        onChange={(event) =>
                            form.setData("jawaban", event.target.value)
                        }
                        rows={4}
                        className="w-full rounded-xl border border-border bg-surface p-3 text-text"
                        required
                    />
                    {form.errors.jawaban && (
                        <p role="alert" className="text-sm text-red-600">
                            {form.errors.jawaban}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="min-h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-white active:scale-95 disabled:opacity-60"
                    >
                        {form.processing ? "Menyimpan..." : "Simpan jawaban"}
                    </button>
                </form>
            )}
        </li>
    );
}

export default function FaqQueue({ faqs }: Props) {
    return (
        <VillageLayout breadcrumbs={[{ title: "FAQ", href: "/admin/faq" }]}>
            <Head title="FAQ menunggu jawaban" />
            <div className="mx-auto max-w-4xl">
                <FlashMessage />
                <h1 className="mb-6 text-3xl font-bold">
                    FAQ menunggu jawaban
                </h1>
                {faqs.data.length ? (
                    <ul className="divide-y divide-border border-y border-border">
                        {faqs.data.map((faq) => (
                            <AnswerForm key={faq.id} faq={faq} />
                        ))}
                    </ul>
                ) : (
                    <p className="border-y border-border py-8 text-center text-sm text-muted">
                        Semua pertanyaan sudah dijawab.
                    </p>
                )}
            </div>
        </VillageLayout>
    );
}
