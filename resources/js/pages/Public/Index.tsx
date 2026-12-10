import { Link } from "@inertiajs/react";
import PublicLayout from "@/layouts/public-layout";
import PublicEventCard, { type PublicEvent } from "@/components/public-event-card";

type Props = {
    events: PublicEvent[];
    schedule: PublicEvent[];
};

function eventDate(value: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(value));
}

export default function Index({ events, schedule }: Props) {
    return (
        <PublicLayout transparentAtTop>
            <section className="discovery-hero" aria-labelledby="discovery-title">
                <img
                    src="/assets/desa_splash.jpg"
                    alt=""
                    className="discovery-hero__image"
                />
                <div className="discovery-hero__content">
                    <h1 id="discovery-title">Temukan Kegiatan di Desamu</h1>
                    <p>
                        Jelajahi acara warga, budaya, dan komunitas yang
                        berlangsung di sekitar Anda.
                    </p>
                    <form
                        action="/events"
                        method="get"
                        className="discovery-search"
                    >
                        <label className="sr-only" htmlFor="event-search">
                            Cari acara atau kota
                        </label>
                        <input
                            id="event-search"
                            name="q"
                            type="search"
                            placeholder="Cari acara atau kota"
                        />
                        <button type="submit">Cari acara</button>
                    </form>
                </div>
            </section>

            <section
                className="discovery-section"
                aria-labelledby="events-title"
            >
                <div className="discovery-section__heading">
                    <div>
                        <h2 id="events-title">Acara yang bisa Anda ikuti</h2>
                        <p>
                            Pilihan kegiatan dari komunitas di berbagai desa.
                        </p>
                    </div>
                    <Link href="/events" className="text-link">
                        Lihat semua acara
                    </Link>
                </div>

                {events.length > 0 ? (
                    <div className="event-grid">
                        {events.map((event) => (
                            <PublicEventCard key={event.id} event={event} />
                        ))}
                    </div>
                ) : (
                    <p className="empty-message">
                        Belum ada acara publik yang dijadwalkan.
                    </p>
                )}
            </section>

            <section
                className="schedule-section"
                aria-labelledby="schedule-title"
            >
                <div className="schedule-section__intro">
                    <h2 id="schedule-title">Jadwal terdekat</h2>
                    <p>Waktu mulai acara dari desa dan komunitas.</p>
                </div>
                {schedule.length > 0 ? (
                    <ol className="schedule-list">
                        {schedule.map((event) => (
                            <li key={event.id} className="schedule-list__item">
                                <time dateTime={event.tanggal_mulai}>
                                    {eventDate(event.tanggal_mulai)}
                                </time>
                                <Link href={`/events/${event.id}`}>
                                    {event.nama_event}
                                </Link>
                                <span>
                                    {event.desa?.kabupaten ??
                                        event.desa?.nama_desa}
                                </span>
                            </li>
                        ))}
                    </ol>
                ) : (
                    <p className="empty-message">
                        Jadwal acara akan tampil setelah ada kegiatan yang
                        dipublikasikan.
                    </p>
                )}
            </section>
        </PublicLayout>
    );
}
