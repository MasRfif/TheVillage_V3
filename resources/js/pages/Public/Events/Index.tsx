import { MaskRiseText } from "@/components/motion-primitives";
import PublicLayout from "@/layouts/public-layout";
import PublicEventCard, { type PublicEvent } from "@/components/public-event-card";

type Props = {
    events: PublicEvent[];
    categories: { id: number; nama_category: string }[];
    cities: string[];
    category: string;
    city: string;
    q: string;
};

export default function Index({
    events,
    categories,
    cities,
    category,
    city,
    q,
}: Props) {
    return (
        <PublicLayout>
            <section className="listing-page">
                <header className="listing-page__heading">
                    <h1><MaskRiseText text="Semua acara" /></h1>
                    <p>Temukan kegiatan dari desa dan komunitas di sekitar Anda.</p>
                </header>

                <form action="/events" method="get" className="event-filters">
                    <label className="sr-only" htmlFor="event-query">
                        Cari acara atau kota
                    </label>
                    <input
                        id="event-query"
                        type="search"
                        name="q"
                        defaultValue={q}
                        placeholder="Cari acara atau kota"
                    />
                    <details className="event-filters__advanced">
                        <summary>Filter kategori dan kota</summary>
                        <div className="event-filters__fields">
                            <label>
                                Kategori
                                <select
                                    name="category"
                                    defaultValue={category}
                                >
                                    <option value="">Semua kategori</option>
                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.nama_category}
                                        >
                                            {category.nama_category}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label>
                                Kabupaten
                                <select name="city" defaultValue={city}>
                                    <option value="">Semua kabupaten</option>
                                    {cities.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </details>
                    <button type="submit">Cari acara</button>
                </form>

                <p className="event-results-count">
                    {events.length} acara ditemukan
                </p>

                {events.length > 0 ? (
                    <div className="event-grid ux-stagger-grid">
                        {events.map((event) => (
                            <PublicEventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <p className="empty-message ux-empty-state">
                        Tidak ada acara yang sesuai. Coba kata kunci atau filter
                        lain.
                    </p>
                )}
            </section>
        </PublicLayout>
    );
}
