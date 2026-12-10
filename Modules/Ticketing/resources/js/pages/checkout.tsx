import { Head, Link, useForm } from "@inertiajs/react";
import { ArrowLeft, CheckCircle2, CreditCard } from "lucide-react";
import type { FormEvent } from "react";
import PublicLayout from "@/layouts/public-layout";

type CheckoutProps = {
    ticket: {
        id: number;
        nama_tiket: string;
        harga_tiket: string;
        qty: number;
        tanggal_exp: string | null;
        event: { id: number; nama_event: string };
    };
    methods: { id: number; nama_metode: string; tipe_metode: string }[];
};

const money = (amount: number) =>
    amount <= 0
        ? "GRATIS"
        : new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
          }).format(amount);

export default function Checkout({ ticket, methods }: CheckoutProps) {
    const isFree = Number(ticket.harga_tiket) <= 0;
    const form = useForm({
        jumlah: 1,
        payment_method_id: isFree ? "" : (methods[0]?.id ?? ""),
    });
    const total = Number(ticket.harga_tiket) * Number(form.data.jumlah);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/checkout/${ticket.id}`);
    };

    return (
        <PublicLayout>
            <Head title={isFree ? "Ambil Tiket Gratis" : "Checkout Tiket"} />
            <section className="mx-auto w-[min(60rem,calc(100%-2rem))] pt-28 pb-20">
                <Link
                    href={`/events/${ticket.event.id}`}
                    className="mb-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted hover:text-accent"
                >
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Kembali ke acara
                </Link>

                <div className="grid gap-8 md:grid-cols-[1fr_19rem]">
                    <form
                        onSubmit={submit}
                        className="space-y-6 rounded-2xl border border-border bg-surface p-6"
                    >
                        <header>
                            <p className="text-sm text-muted">
                                {ticket.event.nama_event}
                            </p>
                            <h1 className="mt-1 text-2xl font-bold text-text sm:text-3xl">
                                {isFree
                                    ? "Konfirmasi Tiket Gratis"
                                    : "Selesaikan Pembelian"}
                            </h1>
                        </header>

                        <div className="space-y-2">
                            <label
                                htmlFor="jumlah"
                                className="block text-sm font-semibold text-text"
                            >
                                Jumlah tiket
                            </label>
                            <input
                                id="jumlah"
                                type="number"
                                min={1}
                                max={ticket.qty}
                                value={form.data.jumlah}
                                onChange={(event) =>
                                    form.setData(
                                        "jumlah",
                                        Number(event.target.value),
                                    )
                                }
                                className="min-h-12 w-full rounded-xl border border-border bg-background px-4 text-text focus:border-accent focus:outline-none"
                                required
                            />
                            <p className="text-xs text-muted">
                                {ticket.qty} tiket tersedia
                            </p>
                            {form.errors.jumlah && (
                                <p role="alert" className="text-sm text-red-500">
                                    {form.errors.jumlah}
                                </p>
                            )}
                        </div>

                        {isFree ? (
                            <div className="rounded-xl border border-accent/30 bg-accent/10 p-4 text-sm text-text">
                                Tiket ini <strong>gratis (Rp 0)</strong>. Tidak
                                ada pembayaran yang diperlukan—bukti tiket
                                langsung diterbitkan setelah Anda menekan tombol
                                di bawah.
                            </div>
                        ) : (
                            <fieldset className="space-y-3">
                                <legend className="text-sm font-semibold text-text">
                                    Metode pembayaran
                                </legend>
                                {methods.map((method) => (
                                    <label
                                        key={method.id}
                                        className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 transition hover:border-accent"
                                    >
                                        <input
                                            type="radio"
                                            name="payment_method_id"
                                            value={method.id}
                                            checked={
                                                Number(
                                                    form.data.payment_method_id,
                                                ) === method.id
                                            }
                                            onChange={() =>
                                                form.setData(
                                                    "payment_method_id",
                                                    method.id,
                                                )
                                            }
                                            required
                                        />
                                        <CreditCard
                                            aria-hidden="true"
                                            className="size-4 text-accent"
                                        />
                                        <span>
                                            <span className="block text-sm font-medium text-text">
                                                {method.nama_metode}
                                            </span>
                                            <span className="block text-xs text-muted">
                                                {method.tipe_metode}
                                            </span>
                                        </span>
                                    </label>
                                ))}
                                {form.errors.payment_method_id && (
                                    <p
                                        role="alert"
                                        className="text-sm text-red-500"
                                    >
                                        {form.errors.payment_method_id}
                                    </p>
                                )}
                            </fieldset>
                        )}

                        <button
                            type="submit"
                            disabled={
                                form.processing ||
                                (!isFree && methods.length === 0)
                            }
                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]"
                        >
                            {isFree && <CheckCircle2 className="size-4" />}
                            {form.processing
                                ? "Memproses..."
                                : isFree
                                  ? "Terbitkan Bukti Tiket Gratis"
                                  : "Lanjut ke Invoice"}
                        </button>
                    </form>

                    <aside className="h-fit rounded-2xl border border-border bg-surface p-5">
                        <h2 className="font-semibold text-text">
                            Ringkasan tiket
                        </h2>
                        <p className="mt-3 text-sm text-muted">
                            {ticket.nama_tiket}
                        </p>
                        <p className="mt-1 text-sm text-text">
                            {money(Number(ticket.harga_tiket))} ×{" "}
                            {form.data.jumlah}
                        </p>
                        <div className="mt-5 flex justify-between border-t border-border pt-4 font-bold text-text">
                            <span>Total</span>
                            <span className="text-accent">{money(total)}</span>
                        </div>
                    </aside>
                </div>
            </section>
        </PublicLayout>
    );
}
