import { Head } from "@inertiajs/react";
import VillageLayout from "@/layouts/village-layout";

type Props = {
    stats: { id: number; nama_desa: string; events_count: number }[];
};

export default function GeoStats({ stats }: Props) {
    return (
        <VillageLayout
            breadcrumbs={[
                { title: "Statistik Desa", href: "/admin/geo-stats" },
            ]}
        >
            <Head title="Statistik Desa" />
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-6 text-3xl font-bold">Acara per desa</h1>
                <ul className="divide-y divide-border border-y border-border">
                    {stats.map((village) => (
                        <li
                            key={village.id}
                            className="flex justify-between gap-4 py-4"
                        >
                            <span>{village.nama_desa}</span>
                            <span className="font-semibold">
                                {village.events_count} acara
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </VillageLayout>
    );
}
