import { Head } from "@inertiajs/react";
import EventForm, {
    type CategoryOption,
    type LocationOption,
    type VillageOption,
} from "./event-form";
import VillageLayout from "@/layouts/village-layout";

type Props = {
    villages: VillageOption[];
    categories: CategoryOption[];
    locations: LocationOption[];
};

export default function CreateEvent(props: Props) {
    return (
        <VillageLayout
            breadcrumbs={[
                { title: "Acara Saya", href: "/organizer/events" },
                { title: "Ajukan acara", href: "/organizer/events/create" },
            ]}
        >
            <Head title="Ajukan acara" />
            <div className="mx-auto max-w-7xl space-y-6">
                <header>
                    <p className="text-sm text-muted">Acara baru</p>
                    <h1 className="mt-1 text-3xl font-bold">Ajukan acara</h1>
                    <p className="mt-2 text-sm text-muted">
                        Isi formulir di sebelah kiri dan lihat pratinjau halaman
                        event secara langsung di sebelah kanan sebelum diajukan
                        ke Admin.
                    </p>
                </header>
                <EventForm {...props} />
            </div>
        </VillageLayout>
    );
}
