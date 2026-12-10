import { Head } from "@inertiajs/react";
import VillageLayout from "@/layouts/village-layout";

type Ticket = {
    id: number;
    nama_tiket: string;
    harga_tiket: string;
    qty: number;
    event?: { nama_event: string } | null;
    kategori?: { nama_kategori: string } | null;
};

type Props = { tickets: { data: Ticket[] } };

export default function Tickets({ tickets }: Props) {
    return (
        <VillageLayout breadcrumbs={[{ title: "Tiket", href: "/organizer/tickets" }]}>
            <Head title="Tiket Acara" />
            <div className="mx-auto max-w-6xl">
                <header className="mb-6">
                    <p className="text-sm text-muted">Penyelenggara</p>
                    <h1 className="mt-1 text-3xl font-bold">Jenis tiket</h1>
                    <p className="mt-2 text-sm text-muted">
                        Daftar tiket bersifat baca-saja pada fase ini.
                    </p>
                </header>
                <div className="overflow-x-auto border-y border-border">
                    <table className="w-full min-w-[40rem] text-left text-sm">
                        <thead className="text-muted">
                            <tr>
                                <th className="py-3 pr-4 font-medium">Acara</th>
                                <th className="py-3 pr-4 font-medium">Jenis tiket</th>
                                <th className="py-3 pr-4 font-medium">Harga</th>
                                <th className="py-3 font-medium">Sisa stok</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {tickets.data.map((ticket) => (
                                <tr key={ticket.id}>
                                    <td className="py-4 pr-4">
                                        {ticket.event?.nama_event ?? "—"}
                                    </td>
                                    <td className="py-4 pr-4 font-semibold">
                                        {ticket.nama_tiket}
                                    </td>
                                    <td className="py-4 pr-4">
                                        Rp{" "}
                                        {Number(
                                            ticket.harga_tiket,
                                        ).toLocaleString("id-ID")}
                                    </td>
                                    <td className="py-4">{ticket.qty}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!tickets.data.length && (
                        <p className="py-8 text-center text-sm text-muted">
                            Belum ada jenis tiket.
                        </p>
                    )}
                </div>
            </div>
        </VillageLayout>
    );
}
