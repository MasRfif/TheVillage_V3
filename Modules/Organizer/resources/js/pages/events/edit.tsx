import { Head } from "@inertiajs/react";
import EventForm, {
    type CategoryOption,
    type EventRecord,
    type LocationOption,
    type VillageOption,
} from "./event-form";
import VillageLayout from "@/layouts/village-layout";

type Props = {
    event: EventRecord;
    villages: VillageOption[];
    categories: CategoryOption[];
    locations: LocationOption[];
};

export default function EditEvent(props: Props) {
    return (
        <VillageLayout
            breadcrumbs={[
                { title: "Acara Saya", href: "/organizer/events" },
                {
                    title: "Ubah acara",
                    href: `/organizer/events/${props.event.id}/edit`,
                },
            ]}
        >
            <Head title={`Ubah ${props.event.nama_event}`} />
            <div className="mx-auto max-w-7xl space-y-6">
                <header>
                    <p className="text-sm text-muted">Penyelenggara</p>
                    <h1 className="mt-1 text-3xl font-bold">Ubah acara</h1>
                    <p className="mt-2 text-sm text-muted">
                        Perubahan yang Anda ketik akan langsung terlihat pada
                        pratinjau halaman event di samping.
                    </p>
                </header>
                <EventForm {...props} />
            </div>
        </VillageLayout>
    );
}
