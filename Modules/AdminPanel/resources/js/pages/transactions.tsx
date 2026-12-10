import { Head } from "@inertiajs/react";
import VillageLayout from "@/layouts/village-layout";

type Transaction = {
    id: number;
    status_pembayaran: string;
    total_harga: string;
    tanggal_transaksi: string;
    user?: { name: string; email: string } | null;
};

type Props = { transactions: { data: Transaction[] } };

export default function Transactions({ transactions }: Props) {
    return (
        <VillageLayout
            breadcrumbs={[{ title: "Transaksi", href: "/admin/transactions" }]}
        >
            <Head title="Transaksi" />
            <div className="mx-auto max-w-6xl">
                <h1 className="mb-6 text-3xl font-bold">Transaksi</h1>
                <div className="overflow-x-auto border-y border-border">
                    <table className="w-full min-w-[40rem] text-left text-sm">
                        <thead className="text-muted">
                            <tr>
                                <th className="py-3 pr-4 font-medium">ID</th>
                                <th className="py-3 pr-4 font-medium">Pengguna</th>
                                <th className="py-3 pr-4 font-medium">Tanggal</th>
                                <th className="py-3 pr-4 font-medium">Total</th>
                                <th className="py-3 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {transactions.data.map((transaction) => (
                                <tr key={transaction.id}>
                                    <td className="py-4 pr-4">
                                        #{transaction.id}
                                    </td>
                                    <td className="py-4 pr-4">
                                        {transaction.user?.name ?? "—"}
                                        <span className="block text-xs text-muted">
                                            {transaction.user?.email}
                                        </span>
                                    </td>
                                    <td className="py-4 pr-4 text-muted">
                                        {new Date(
                                            transaction.tanggal_transaksi,
                                        ).toLocaleDateString("id-ID")}
                                    </td>
                                    <td className="py-4 pr-4 font-semibold">
                                        Rp{" "}
                                        {Number(
                                            transaction.total_harga,
                                        ).toLocaleString("id-ID")}
                                    </td>
                                    <td className="py-4">
                                        {transaction.status_pembayaran}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </VillageLayout>
    );
}
