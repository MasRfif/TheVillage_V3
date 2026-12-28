import { Head, Link } from "@inertiajs/react";
import {
    BookOpen,
    CalendarDays,
    ChevronLeft,
    ChevronRight,
    HeartPulse,
    LayoutGrid,
    MessagesSquare,
    Music2,
    Store,
    Trees,
    Trophy,
    UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import PublicEventCard, {
    type PublicEvent,
} from "@/components/public-event-card";
import {
    CountUpNumber,
    MarkerHighlight,
    MaskRiseText,
} from "@/components/motion-primitives";
import PublicLayout from "@/layouts/public-layout";

type Category = { id: number; nama_category: string };
type ScheduleEvent = Pick<
    PublicEvent,
    "id" | "nama_event" | "tanggal_mulai" | "desa" | "lokasi"
>;
type Testimonial = {
    id: number;
    name: string;
    event: string;
    text: string;
    rating: number | null;
};

type Props = {
    events: PublicEvent[];
    categories: Category[];
    schedule: ScheduleEvent[];
    testimonials: Testimonial[];
    averageRating: number;
    ratingCount: number;
};

const categoryOrder = [
    "Acara 17 Agustus",
    "Bazar UMKM",
    "Festival Desa",
    "Karang Taruna",
    "Kerja Bakti",
    "Lomba Desa",
    "Musyawarah Desa",
    "Pengajian",
    "Posyandu",
    "Rapat RT/RW",
];

const categoryIcons: Record<string, LucideIcon> = {
    "Acara 17 Agustus": CalendarDays,
    "Bazar UMKM": Store,
    "Festival Desa": Music2,
    "Karang Taruna": UsersRound,
    "Kerja Bakti": Trees,
    "Lomba Desa": Trophy,
    "Musyawarah Desa": MessagesSquare,
    Pengajian: BookOpen,
    Posyandu: HeartPulse,
    "Rapat RT/RW": UsersRound,
};

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(value));
}

function orderedCategories(categories: Category[]): Category[] {
    return [...categories].sort((first, second) => {
        const firstOrder = categoryOrder.indexOf(first.nama_category);
        const secondOrder = categoryOrder.indexOf(second.nama_category);

        return (
            (firstOrder === -1 ? categoryOrder.length : firstOrder) -
            (secondOrder === -1 ? categoryOrder.length : secondOrder)
        );
    });
}

export default function HomePage({
    events,
    categories,
    schedule,
    testimonials,
    averageRating,
    ratingCount,
}: Props) {
    const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
    const eventRowRef = useRef<HTMLDivElement | null>(null);

    const sortedCategories = useMemo(
        () => orderedCategories(categories),
        [categories],
    );

    const filteredEvents = useMemo(() => {
        if (selectedCategory === "Semua") {
            return events;
        }

        return events.filter(
            (event) => event.category?.nama_category === selectedCategory,
        );
    }, [events, selectedCategory]);

    const handleSelectCategory = (name: string) => {
        setSelectedCategory(name);
        eventRowRef.current?.scrollTo({ left: 0, behavior: "smooth" });
    };

    const scrollEvents = (direction: -1 | 1) => {
        const container = eventRowRef.current;
        if (!container) return;

        const step = Math.max(container.clientWidth * 0.72, 300);
        container.scrollBy({ left: direction * step, behavior: "smooth" });
    };

    const marqueeItems = useMemo(() => {
        if (testimonials.length <= 1) {
            return testimonials;
        }

        // Gandakan urutan testimoni agar loop marquee berjalan mulus tanpa jeda di ujung.
        return [...testimonials, ...testimonials];
    }, [testimonials]);

    return (
        <PublicLayout transparentAtTop>
            <Head title="Beranda" />
            <section className="discovery-hero" aria-labelledby="discovery-title">
                <img
                    src="/assets/desa_splash.jpg"
                    alt=""
                    className="discovery-hero__image"
                />
                <div className="discovery-hero__content">
                    <h1 id="discovery-title">
                        <MaskRiseText text="Temukan kegiatan di desamu" />
                    </h1>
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
                className="category-section"
                aria-labelledby="categories-title"
            >
                <div className="section-heading">
                    <h2 id="categories-title">Jelajahi kategori acara</h2>
                    {selectedCategory !== "Semua" ? (
                        <button
                            type="button"
                            onClick={() => handleSelectCategory("Semua")}
                            className="category-reset-btn"
                        >
                            Tampilkan semua ({events.length})
                        </button>
                    ) : (
                        <Link href="/events" className="text-link">
                            Semua acara
                        </Link>
                    )}
                </div>
                <div
                    role="group"
                    aria-label="Filter kategori acara"
                    className="category-strip"
                >
                    <button
                        type="button"
                        onClick={() => handleSelectCategory("Semua")}
                        aria-pressed={selectedCategory === "Semua"}
                        className={`category-link ${selectedCategory === "Semua" ? "category-link--active" : ""}`}
                    >
                        <span className="category-link__icon">
                            <LayoutGrid aria-hidden="true" />
                        </span>
                        <span>Semua</span>
                    </button>
                    {sortedCategories.map((category) => {
                        const Icon =
                            categoryIcons[category.nama_category] ??
                            CalendarDays;
                        const isActive =
                            selectedCategory === category.nama_category;

                        return (
                            <button
                                key={category.id}
                                type="button"
                                onClick={() =>
                                    handleSelectCategory(category.nama_category)
                                }
                                aria-pressed={isActive}
                                className={`category-link ${isActive ? "category-link--active" : ""}`}
                            >
                                <span className="category-link__icon">
                                    <Icon aria-hidden="true" />
                                </span>
                                <span>{category.nama_category}</span>
                            </button>
                        );
                    })}
                </div>
            </section>

            <section
                className="discovery-section"
                aria-labelledby="events-title"
            >
                <div className="discovery-section__heading">
                    <div>
                        <h2 id="events-title">
                            {selectedCategory === "Semua"
                                ? "Acara mendatang"
                                : `Acara ${selectedCategory}`}
                        </h2>
                        <p>
                            {selectedCategory === "Semua"
                                ? `Menampilkan ${filteredEvents.length} kegiatan yang akan berlangsung di desa sekitar.`
                                : `${filteredEvents.length} acara ditemukan pada kategori ${selectedCategory}.`}
                        </p>
                    </div>
                    <div className="event-row-controls">
                        {filteredEvents.length > 1 && (
                            <div className="event-row-controls__arrows">
                                <button
                                    type="button"
                                    aria-label="Geser daftar acara ke kiri"
                                    onClick={() => scrollEvents(-1)}
                                    className="event-scroll-btn"
                                >
                                    <ChevronLeft
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </button>
                                <button
                                    type="button"
                                    aria-label="Geser daftar acara ke kanan"
                                    onClick={() => scrollEvents(1)}
                                    className="event-scroll-btn"
                                >
                                    <ChevronRight
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                </button>
                            </div>
                        )}
                        <Link href="/events" className="text-link">
                            Lihat semua acara
                        </Link>
                    </div>
                </div>

                {filteredEvents.length > 0 ? (
                    <div
                        key={selectedCategory}
                        ref={eventRowRef}
                        className="event-row-scroll village-list-swap ux-stagger-grid"
                        role="region"
                        aria-label="Daftar acara mendatang"
                    >
                        {filteredEvents.map((event) => (
                            <div key={event.id} className="event-row-scroll__item">
                                <PublicEventCard event={event} />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-filter-state">
                        <p className="empty-message">
                            Belum ada acara publik pada kategori{" "}
                            {selectedCategory}.
                        </p>
                        <button
                            type="button"
                            onClick={() => handleSelectCategory("Semua")}
                            className="empty-filter-state__reset"
                        >
                            Lihat semua kategori
                        </button>
                    </div>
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
                    <ol className="schedule-list ux-stagger-grid">
                        {schedule.map((event) => (
                            <li key={event.id} className="schedule-list__item">
                                <time dateTime={event.tanggal_mulai}>
                                    {formatDate(event.tanggal_mulai)}
                                </time>
                                <Link href={`/events/${event.id}`}>
                                    {event.nama_event}
                                </Link>
                                <span>
                                    {event.lokasi?.nama_tempat ??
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

            <section
                className="testimonials-section"
                aria-labelledby="testimonials-title"
            >
                <div className="testimonials-section__heading">
                    <div>
                        <h2 id="testimonials-title">Cerita dari warga</h2>
                        <p>Ulasan peserta setelah mengikuti acara desa.</p>
                    </div>
                    <div className="rating-summary">
                        <strong>
                            {ratingCount > 0 ? (
                                <CountUpNumber
                                    value={averageRating}
                                    decimals={1}
                                />
                            ) : (
                                "—"
                            )}
                        </strong>
                        <span>
                            {ratingCount > 0
                                ? `Rata-rata dari ${ratingCount} penilaian`
                                : "Belum ada penilaian"}
                        </span>
                    </div>
                </div>
                {testimonials.length > 0 ? (
                    <div
                        className="testimonial-carousel"
                        aria-label="Carousel testimoni warga"
                    >
                        <div
                            className={`testimonial-carousel__track ${
                                testimonials.length > 1
                                    ? "testimonial-carousel__track--animated"
                                    : ""
                            }`}
                        >
                            {marqueeItems.map((testimonial, idx) => (
                                <article
                                    key={`${testimonial.id}-${idx}`}
                                    className="testimonial testimonial-carousel__slide"
                                    aria-hidden={
                                        idx >= testimonials.length
                                            ? true
                                            : undefined
                                    }
                                >
                                    {testimonial.rating !== null && (
                                        <span
                                            className="testimonial__rating"
                                            aria-label={`Nilai ${testimonial.rating} dari 5`}
                                        >
                                            {testimonial.rating} / 5
                                        </span>
                                    )}
                                    <p>“{testimonial.text}”</p>
                                    <footer>
                                        <strong>{testimonial.name}</strong>
                                        <span>{testimonial.event}</span>
                                    </footer>
                                </article>
                            ))}
                        </div>
                    </div>
                ) : (
                    <p className="empty-message">
                        Ulasan warga akan tampil setelah acara berlangsung.
                    </p>
                )}
            </section>

            <section
                className="organizer-banner"
                aria-labelledby="organizer-title"
            >
                <div>
                    <h2 id="organizer-title">
                        Punya acara desa yang ingin{" "}
                        <MarkerHighlight>dipromosikan</MarkerHighlight>?
                    </h2>
                    <p>
                        Daftarkan sebagai penyelenggara dan kelola acaramu
                        dengan mudah.
                    </p>
                </div>
                <Link href="/role">Daftar sebagai penyelenggara</Link>
            </section>
        </PublicLayout>
    );
}
