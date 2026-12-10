import { Head } from "@inertiajs/react";
import VillageLayout from "@/layouts/village-layout";

type Stream = {
    id: number;
    url_stream: string;
    lokasi_cctv: string;
    event?: { nama_event: string } | null;
};

type Props = { streams: { data: Stream[] } };

export default function Cctv({ streams }: Props) {
    return (
        <VillageLayout breadcrumbs={[{ title: "CCTV", href: "/admin/cctv" }]}>
            <Head title="CCTV" />
            <div className="mx-auto max-w-6xl">
                <h1 className="mb-6 text-3xl font-bold">Pemantauan CCTV</h1>
                <ul className="divide-y divide-border border-y border-border">
                    {streams.data.map((stream) => (
                        <li
                            key={stream.id}
                            className="flex flex-wrap justify-between gap-2 py-4"
                        >
                            <span className="font-medium">
                                {stream.event?.nama_event ?? "Tanpa acara"} —{" "}
                                {stream.lokasi_cctv}
                            </span>
                            <a
                                href={stream.url_stream}
                                target="_blank"
                                rel="noreferrer"
                                className="text-sm font-semibold text-accent underline"
                            >
                                Buka stream
                            </a>
                        </li>
                    ))}
                    {!streams.data.length && (
                        <li className="py-8 text-center text-sm text-muted">
                            Belum ada stream CCTV.
                        </li>
                    )}
                </ul>
            </div>
        </VillageLayout>
    );
}
