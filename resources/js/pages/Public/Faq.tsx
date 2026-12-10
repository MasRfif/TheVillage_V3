import { Head, Link, useForm, usePage } from "@inertiajs/react";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import PublicLayout from "@/layouts/public-layout";

type FaqEntry = {
    id: number;
    pertanyaan: string;
    jawaban: string;
};

type SharedProps = {
    auth: { user: { id: number; name: string } | null };
};

export default function Faq({ faqs }: { faqs: FaqEntry[] }) {
    const { auth } = usePage<SharedProps>().props;
    const form = useForm({ pertanyaan: "" });
    const [openId, setOpenId] = useState<number | null>(faqs[0]?.id ?? null);
    const [submitted, setSubmitted] = useState(false);

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        form.post("/faq", {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSubmitted(true);
                window.setTimeout(() => setSubmitted(false), 240);
            },
        });
    };

    return (
        <PublicLayout>
            <Head title="Pertanyaan Umum (FAQ)" />
            <section className="faq-page">
                <header className="faq-page__heading">
                    <h1>Pertanyaan yang sering diajukan</h1>
                    <p>Temukan jawaban tentang acara dan kegiatan di desa.</p>
                </header>

                <div className="faq-list">
                    {faqs.length > 0 ? (
                        faqs.map((faq) => {
                            const isOpen = openId === faq.id;

                            return (
                                <div
                                    key={faq.id}
                                    className={`faq-accordion-item ${
                                        isOpen
                                            ? "faq-accordion-item--open"
                                            : ""
                                    }`}
                                >
                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={`faq-answer-${faq.id}`}
                                        onClick={() =>
                                            setOpenId(isOpen ? null : faq.id)
                                        }
                                        className="faq-accordion-trigger"
                                    >
                                        <span>{faq.pertanyaan}</span>
                                        <ChevronDown
                                            aria-hidden="true"
                                            className="faq-accordion-chevron size-5"
                                        />
                                    </button>
                                    <div
                                        id={`faq-answer-${faq.id}`}
                                        className="faq-accordion-panel"
                                    >
                                        <div className="faq-accordion-panel__inner">
                                            <p>{faq.jawaban}</p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="empty-message">
                            Belum ada pertanyaan dengan jawaban.
                        </p>
                    )}
                </div>

                {auth.user ? (
                    <form onSubmit={submit} className="faq-form">
                        <h2>Masih ada pertanyaan?</h2>
                        <label htmlFor="faq-question">
                            Tulis pertanyaan Anda
                        </label>
                        <textarea
                            id="faq-question"
                            value={form.data.pertanyaan}
                            onChange={(event) =>
                                form.setData("pertanyaan", event.target.value)
                            }
                            rows={4}
                            required
                        />
                        {form.errors.pertanyaan && (
                            <p className="field-error" role="alert">
                                {form.errors.pertanyaan}
                            </p>
                        )}
                        <button
                            type="submit"
                            className={submitted ? "faq-submit--confirmed" : ""}
                            disabled={form.processing}
                        >
                            {form.processing
                                ? "Mengirim..."
                                : "Kirim pertanyaan"}
                        </button>
                    </form>
                ) : (
                    <p className="faq-login-prompt">
                        <Link href="/login">Masuk</Link> untuk mengirim
                        pertanyaan.
                    </p>
                )}
            </section>
        </PublicLayout>
    );
}
