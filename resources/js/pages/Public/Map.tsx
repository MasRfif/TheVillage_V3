import "../../../css/map-page.css";

import { Head, Link } from "@inertiajs/react";
import {
    Calendar,
    ExternalLink,
    List,
    MapPin,
    PanelLeftClose,
    Search,
    X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PublicLayout from "@/layouts/public-layout";

type Location = {
    id: number;
    nama_tempat: string;
    latitude: string | number;
    longitude: string | number;
    alamat: string | null;
    events: {
        id: number;
        nama_event: string;
        tanggal_mulai: string;
    }[];
};

function buildEmbedUrl(lat: number, lon: number): string {
    return `https://maps.google.com/maps?q=${encodeURIComponent(`${lat},${lon}`)}&hl=id&z=16&output=embed`;
}

function formatDate(value: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

export default function Map({ locations }: { locations: Location[] }) {
    const [selectedId, setSelectedId] = useState<number | null>(
        locations[0]?.id ?? null,
    );
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [query, setQuery] = useState("");

    const viewportRef = useRef<HTMLDivElement | null>(null);
    const cardRefs = useRef<Record<number, HTMLLIElement | null>>({});

    const filteredLocations = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            return locations;
        }

        return locations.filter(
            (loc) =>
                loc.nama_tempat.toLowerCase().includes(q) ||
                (loc.alamat ?? "").toLowerCase().includes(q) ||
                loc.events.some((ev) =>
                    ev.nama_event.toLowerCase().includes(q),
                ),
        );
    }, [locations, query]);

    const active =
        locations.find((item) => item.id === selectedId) ??
        filteredLocations[0] ??
        locations[0] ??
        null;

    // Hitung opasitas & skala tiap kartu berdasarkan jaraknya ke tengah viewport scroll:
    // di tengah = 100% penuh, makin mendekati tepi atas atau bawah = makin pudar & sedikit mengecil.
    const updateCardFocus = useCallback(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        const reducedMotion =
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const vpRect = viewport.getBoundingClientRect();
        if (vpRect.height <= 0) return;

        const vpCenter = vpRect.top + vpRect.height / 2;
        const halfHeight = vpRect.height / 2;

        filteredLocations.forEach((loc) => {
            const el = cardRefs.current[loc.id];
            if (!el) return;

            if (reducedMotion) {
                el.style.opacity = "1";
                el.style.transform = "scale(1)";
                return;
            }

            const rect = el.getBoundingClientRect();
            const cardCenter = rect.top + rect.height / 2;
            const normalizedDistance = Math.abs(cardCenter - vpCenter) / halfHeight;

            // Zona tengah (0..0.42) tetap tajam penuh; di luar zona tengah mulai pudar halus.
            const fadeProgress = Math.max(
                0,
                Math.min(1, (normalizedDistance - 0.42) / 0.72),
            );
            const eased = fadeProgress * fadeProgress;

            const opacity = 1 - eased * 0.72;
            const scale = 1 - eased * 0.055;

            el.style.opacity = opacity.toFixed(3);
            el.style.transform = `scale(${scale.toFixed(4)})`;
        });
    }, [filteredLocations]);

    useEffect(() => {
        const viewport = viewportRef.current;
        if (!viewport) return;

        let rafId = 0;
        const scheduleUpdate = () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
            rafId = requestAnimationFrame(updateCardFocus);
        };

        scheduleUpdate();
        viewport.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate, { passive: true });

        return () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
            }
            viewport.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
        };
    }, [updateCardFocus, sidebarOpen]);

    const handleSelectLocation = (location: Location) => {
        setSelectedId(location.id);
        const cardEl = cardRefs.current[location.id];
        if (cardEl) {
            cardEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
    };

    const mapLat = active ? Number(active.latitude) : -6.914744;
    const mapLng = active ? Number(active.longitude) : 107.60981;

    return (
        <PublicLayout showFooter={false}>
            <Head title="Peta Lokasi Acara" />

            <section className="map-stage" aria-label="Peta lokasi acara desa">
                {/* Peta Full-Screen */}
                <iframe
                    className="map-stage__canvas"
                    title={
                        active
                            ? `Peta ${active.nama_tempat}`
                            : "Peta Lokasi Desa"
                    }
                    src={buildEmbedUrl(mapLat, mapLng)}
                    loading="lazy"
                />
                <div className="map-stage__top-vignette" aria-hidden="true" />

                {locations.length > 0 && active ? (
                    <>
                        {/* Floating Sidebar Daftar Lokasi */}
                        <aside
                            className={`map-sidebar ${!sidebarOpen ? "map-sidebar--collapsed" : ""}`}
                            aria-label="Daftar lokasi acara"
                        >
                            <div className="map-sidebar__header">
                                <div className="map-sidebar__title-row">
                                    <div className="map-sidebar__title-group">
                                        <h1>Lokasi Acara</h1>
                                        <span className="map-sidebar__count">
                                            {filteredLocations.length} titik
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <a
                                            href={`https://www.google.com/maps?q=${mapLat},${mapLng}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="map-sidebar__icon-btn map-sidebar__gmaps-mobile"
                                            aria-label="Buka di Google Maps"
                                            title="Buka di Google Maps"
                                        >
                                            <ExternalLink className="size-4" />
                                        </a>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSidebarOpen(false)
                                            }
                                            className="map-sidebar__icon-btn"
                                            aria-label="Sembunyikan daftar lokasi"
                                            title="Sembunyikan daftar lokasi"
                                        >
                                            <PanelLeftClose className="size-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="map-sidebar__search">
                                    <Search
                                        aria-hidden="true"
                                        className="map-sidebar__search-icon"
                                    />
                                    <input
                                        type="search"
                                        value={query}
                                        onChange={(e) =>
                                            setQuery(e.target.value)
                                        }
                                        placeholder="Cari lokasi atau acara..."
                                        aria-label="Cari lokasi atau acara"
                                    />
                                    {query && (
                                        <button
                                            type="button"
                                            onClick={() => setQuery("")}
                                            className="map-sidebar__search-clear"
                                            aria-label="Hapus pencarian"
                                        >
                                            <X className="size-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div
                                ref={viewportRef}
                                className="map-sidebar__viewport"
                            >
                                {filteredLocations.length > 0 ? (
                                    <ul className="map-sidebar__list">
                                        {filteredLocations.map((location) => {
                                            const latitude = Number(
                                                location.latitude,
                                            );
                                            const longitude = Number(
                                                location.longitude,
                                            );
                                            const isSelected =
                                                location.id === active.id;

                                            return (
                                                <li
                                                    key={location.id}
                                                    ref={(el) => {
                                                        cardRefs.current[
                                                            location.id
                                                        ] = el;
                                                    }}
                                                    className={`map-loc-card ${
                                                        isSelected
                                                            ? "map-loc-card--active"
                                                            : ""
                                                    }`}
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleSelectLocation(
                                                                location,
                                                            )
                                                        }
                                                        aria-pressed={
                                                            isSelected
                                                        }
                                                        className="map-loc-card__trigger"
                                                    >
                                                        <span className="map-loc-card__pin">
                                                            <MapPin
                                                                aria-hidden="true"
                                                                className="size-4"
                                                            />
                                                        </span>
                                                        <span className="map-loc-card__body">
                                                            <span className="map-loc-card__name">
                                                                {
                                                                    location.nama_tempat
                                                                }
                                                            </span>
                                                            {location.alamat && (
                                                                <span className="map-loc-card__address">
                                                                    {
                                                                        location.alamat
                                                                    }
                                                                </span>
                                                            )}
                                                            <span className="map-loc-card__coords">
                                                                {latitude.toFixed(
                                                                    5,
                                                                )}
                                                                ,{" "}
                                                                {longitude.toFixed(
                                                                    5,
                                                                )}
                                                            </span>
                                                        </span>
                                                    </button>

                                                    {location.events.length >
                                                        0 && (
                                                        <div className="map-loc-card__events">
                                                            {location.events.map(
                                                                (event) => (
                                                                    <Link
                                                                        key={
                                                                            event.id
                                                                        }
                                                                        href={`/events/${event.id}`}
                                                                        className="map-loc-card__event-link"
                                                                    >
                                                                        <span className="truncate">
                                                                            {
                                                                                event.nama_event
                                                                            }
                                                                        </span>
                                                                        <span className="map-loc-card__event-date">
                                                                            <Calendar className="size-3" />
                                                                            {formatDate(
                                                                                event.tanggal_mulai,
                                                                            )}
                                                                        </span>
                                                                    </Link>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                ) : (
                                    <p className="px-5 py-10 text-center text-xs text-muted">
                                        Lokasi tidak ditemukan untuk kata kunci
                                        “{query}”.
                                    </p>
                                )}
                            </div>
                        </aside>

                        {/* Tombol buka kembali sidebar saat ditutup */}
                        {!sidebarOpen && (
                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="map-reopen-pill"
                            >
                                <List className="size-4 text-accent" />
                                <span>
                                    Daftar Lokasi ({filteredLocations.length})
                                </span>
                            </button>
                        )}

                        {/* Floating Info Lokasi Aktif + Tautan Google Maps (Desktop) */}
                        <div className="map-active-bar">
                            <div className="map-active-bar__meta">
                                <strong>{active.nama_tempat}</strong>
                                <span>
                                    {active.alamat ??
                                        `${mapLat.toFixed(5)}, ${mapLng.toFixed(5)}`}
                                </span>
                            </div>
                            <a
                                href={`https://www.google.com/maps?q=${mapLat},${mapLng}`}
                                target="_blank"
                                rel="noreferrer"
                                className="map-active-bar__cta"
                            >
                                Google Maps
                                <ExternalLink className="size-3.5" />
                            </a>
                        </div>
                    </>
                ) : (
                    <div className="map-empty-overlay">
                        <div className="map-empty-card">
                            <MapPin className="mx-auto mb-2 size-6 text-accent" />
                            <h1 className="m-0 text-lg font-bold text-text">
                                Lokasi kegiatan desa
                            </h1>
                            <p className="mt-1.5 text-sm text-muted">
                                Belum ada lokasi kegiatan yang terdaftar.
                            </p>
                        </div>
                    </div>
                )}
            </section>
        </PublicLayout>
    );
}
