import {
    Crosshair,
    Link2,
    LoaderCircle,
    MapPin,
    Search,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { http, HttpError } from "@/lib/http";

export type PickedLocation = {
    nama_tempat: string;
    alamat: string;
    latitude: string;
    longitude: string;
};

type SearchResult = {
    nama_tempat: string;
    alamat: string;
    latitude: number;
    longitude: number;
};

type LeafletMarker = {
    setLatLng: (coords: [number, number]) => void;
    getLatLng: () => { lat: number; lng: number };
    on: (event: string, cb: () => void) => void;
};

type LeafletMap = {
    setView: (coords: [number, number], zoom?: number) => void;
    on: (event: string, cb: (ev: { latlng: { lat: number; lng: number } }) => void) => void;
    remove: () => void;
    invalidateSize: () => void;
};

type LeafletGlobal = {
    map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
    tileLayer: (url: string, opts?: Record<string, unknown>) => { addTo: (map: LeafletMap) => void };
    divIcon: (opts: Record<string, unknown>) => unknown;
    marker: (
        coords: [number, number],
        opts?: Record<string, unknown>,
    ) => LeafletMarker & { addTo: (map: LeafletMap) => LeafletMarker };
};

declare global {
    interface Window {
        L?: LeafletGlobal;
    }
}

const DEFAULT_CENTER: [number, number] = [-6.914744, 107.60981];

let leafletPromise: Promise<LeafletGlobal> | null = null;

function loadLeafletFromCdn(): Promise<LeafletGlobal> {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("Browser environment required"));
    }
    if (window.L) {
        return Promise.resolve(window.L);
    }
    if (leafletPromise) {
        return leafletPromise;
    }

    leafletPromise = new Promise<LeafletGlobal>((resolve, reject) => {
        if (!document.getElementById("leaflet-cdn-css")) {
            const link = document.createElement("link");
            link.id = "leaflet-cdn-css";
            link.rel = "stylesheet";
            link.href =
                "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
            document.head.appendChild(link);
        }

        const loadScript = (src: string, fallback?: string) => {
            const script = document.createElement("script");
            script.src = src;
            script.async = true;
            script.onload = () => {
                if (window.L) {
                    resolve(window.L);
                } else if (fallback) {
                    loadScript(fallback);
                } else {
                    leafletPromise = null;
                    reject(new Error("Gagal memuat library peta."));
                }
            };
            script.onerror = () => {
                if (fallback) {
                    loadScript(fallback);
                } else {
                    leafletPromise = null;
                    reject(new Error("Gagal mengunduh library peta dari CDN."));
                }
            };
            document.head.appendChild(script);
        };

        loadScript(
            "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js",
            "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
        );
    });

    return leafletPromise;
}

export default function LocationMapPicker({
    value,
    onChange,
}: {
    value: PickedLocation;
    onChange: (next: PickedLocation) => void;
}) {
    const mapContainerRef = useRef<HTMLDivElement | null>(null);
    const mapInstanceRef = useRef<LeafletMap | null>(null);
    const markerRef = useRef<LeafletMarker | null>(null);
    const latestValueRef = useRef<PickedLocation>(value);
    const onChangeRef = useRef(onChange);

    const [mapReady, setMapReady] = useState(false);
    const [mapLoadError, setMapLoadError] = useState<string | null>(null);

    const [searchQuery, setSearchQuery] = useState("");
    const [searching, setSearching] = useState(false);
    const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

    const [gmapsInput, setGmapsInput] = useState("");
    const [resolvingLink, setResolvingLink] = useState(false);

    const [reversing, setReversing] = useState(false);
    const [locatingGps, setLocatingGps] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: "info" | "error";
        text: string;
    } | null>(null);

    latestValueRef.current = value;
    onChangeRef.current = onChange;

    const parsedLat = Number(value.latitude);
    const parsedLng = Number(value.longitude);
    const hasCoords =
        value.latitude !== "" &&
        value.longitude !== "" &&
        Number.isFinite(parsedLat) &&
        Number.isFinite(parsedLng) &&
        Math.abs(parsedLat) <= 90 &&
        Math.abs(parsedLng) <= 180;

    const applyCoordinatesWithReverse = async (
        lat: number,
        lng: number,
        panMap = false,
    ) => {
        const roundedLat = Number(lat.toFixed(7));
        const roundedLng = Number(lng.toFixed(7));

        onChangeRef.current({
            ...latestValueRef.current,
            latitude: String(roundedLat),
            longitude: String(roundedLng),
        });

        if (panMap && mapInstanceRef.current && markerRef.current) {
            markerRef.current.setLatLng([roundedLat, roundedLng]);
            mapInstanceRef.current.setView([roundedLat, roundedLng], 16);
        }

        setReversing(true);
        setFeedback(null);

        try {
            const res = await http<{ data: SearchResult }>(
                `/organizer/locations/reverse?lat=${roundedLat}&lng=${roundedLng}`,
            );

            const current = latestValueRef.current;
            onChangeRef.current({
                nama_tempat:
                    current.nama_tempat.trim() !== ""
                        ? current.nama_tempat
                        : res.data.nama_tempat,
                alamat: res.data.alamat || current.alamat,
                latitude: String(roundedLat),
                longitude: String(roundedLng),
            });
        } catch {
            // Koordinat tetap tersimpan meski reverse geocoding gagal.
        } finally {
            setReversing(false);
        }
    };

    // Inisialisasi peta interaktif Leaflet
    useEffect(() => {
        let cancelled = false;

        loadLeafletFromCdn()
            .then((L) => {
                if (cancelled || !mapContainerRef.current) return;

                const startCoords: [number, number] = hasCoords
                    ? [parsedLat, parsedLng]
                    : DEFAULT_CENTER;

                const map = L.map(mapContainerRef.current, {
                    scrollWheelZoom: true,
                });
                map.setView(startCoords, hasCoords ? 16 : 13);

                L.tileLayer(
                    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
                    {
                        maxZoom: 19,
                        attribution: "&copy; OpenStreetMap",
                    },
                ).addTo(map);

                const pinIcon = L.divIcon({
                    className: "village-map-pin-icon",
                    html: `<div style="width:28px;height:28px;border-radius:999px 999px 999px 0;background:#C85C00;border:3px solid #FFFFFF;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,0.45);"></div>`,
                    iconSize: [28, 28],
                    iconAnchor: [14, 28],
                });

                const marker = L.marker(startCoords, {
                    draggable: true,
                    icon: pinIcon,
                }).addTo(map);

                marker.on("dragend", () => {
                    const pos = marker.getLatLng();
                    applyCoordinatesWithReverse(pos.lat, pos.lng, false);
                });

                map.on("click", (ev) => {
                    marker.setLatLng([ev.latlng.lat, ev.latlng.lng]);
                    applyCoordinatesWithReverse(
                        ev.latlng.lat,
                        ev.latlng.lng,
                        false,
                    );
                });

                mapInstanceRef.current = map;
                markerRef.current = marker;
                setMapReady(true);

                window.setTimeout(() => map.invalidateSize(), 150);
            })
            .catch((err: unknown) => {
                if (!cancelled) {
                    setMapLoadError(
                        err instanceof Error
                            ? err.message
                            : "Peta interaktif gagal dimuat.",
                    );
                }
            });

        return () => {
            cancelled = true;
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markerRef.current = null;
            }
        };
    }, []);

    // Sinkronisasi marker saat koordinat diubah lewat search / Google Maps link / input manual
    useEffect(() => {
        if (!mapReady || !hasCoords || !mapInstanceRef.current || !markerRef.current) {
            return;
        }
        const currentPos = markerRef.current.getLatLng();
        if (
            Math.abs(currentPos.lat - parsedLat) > 0.00001 ||
            Math.abs(currentPos.lng - parsedLng) > 0.00001
        ) {
            markerRef.current.setLatLng([parsedLat, parsedLng]);
            mapInstanceRef.current.setView([parsedLat, parsedLng], 16);
        }
    }, [mapReady, hasCoords, parsedLat, parsedLng]);

    const handleSearchPlace = async () => {
        const q = searchQuery.trim();
        if (q.length < 2) {
            setFeedback({
                type: "error",
                text: "Ketik minimal 2 huruf nama tempat untuk mencari.",
            });
            return;
        }

        setSearching(true);
        setFeedback(null);
        setSearchResults([]);

        try {
            const res = await http<{ data: SearchResult[] }>(
                `/organizer/locations/search?q=${encodeURIComponent(q)}`,
            );
            setSearchResults(res.data ?? []);
            if (!res.data || res.data.length === 0) {
                setFeedback({
                    type: "info",
                    text: "Tempat tidak ditemukan. Coba kata kunci lebih umum atau klik langsung di peta.",
                });
            }
        } catch (err) {
            setFeedback({
                type: "error",
                text:
                    err instanceof HttpError
                        ? err.message
                        : "Gagal mencari tempat.",
            });
        } finally {
            setSearching(false);
        }
    };

    const handlePickSearchResult = (item: SearchResult) => {
        onChange({
            nama_tempat: item.nama_tempat,
            alamat: item.alamat,
            latitude: String(item.latitude),
            longitude: String(item.longitude),
        });
        setSearchResults([]);
        setFeedback({
            type: "info",
            text: `Titik lokasi diatur ke ${item.nama_tempat}.`,
        });
    };

    const handleResolveGoogleMaps = async () => {
        const raw = gmapsInput.trim();
        if (!raw) {
            setFeedback({
                type: "error",
                text: "Tempel tautan Google Maps terlebih dahulu.",
            });
            return;
        }

        setResolvingLink(true);
        setFeedback(null);

        try {
            const formData = new FormData();
            formData.append("url", raw);
            const res = await http<{ data: SearchResult }>(
                "/organizer/locations/resolve-gmaps",
                {
                    method: "POST",
                    body: formData,
                },
            );

            onChange({
                nama_tempat: res.data.nama_tempat || value.nama_tempat,
                alamat: res.data.alamat || value.alamat,
                latitude: String(res.data.latitude),
                longitude: String(res.data.longitude),
            });
            setGmapsInput("");
            setFeedback({
                type: "info",
                text: "Titik lokasi berhasil diambil dari tautan Google Maps.",
            });
        } catch (err) {
            setFeedback({
                type: "error",
                text:
                    err instanceof HttpError
                        ? err.message
                        : "Gagal membaca tautan Google Maps.",
            });
        } finally {
            setResolvingLink(false);
        }
    };

    const handleUseCurrentGps = () => {
        if (!navigator.geolocation) {
            setFeedback({
                type: "error",
                text: "Browser tidak mendukung fitur GPS lokasi saat ini.",
            });
            return;
        }

        setLocatingGps(true);
        setFeedback(null);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                setLocatingGps(false);
                applyCoordinatesWithReverse(
                    position.coords.latitude,
                    position.coords.longitude,
                    true,
                );
            },
            () => {
                setLocatingGps(false);
                setFeedback({
                    type: "error",
                    text: "Izin lokasi ditolak atau GPS tidak tersedia.",
                });
            },
            { enableHighAccuracy: true, timeout: 10000 },
        );
    };

    const inputClass =
        "min-h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none";

    return (
        <div className="space-y-3.5 rounded-xl border border-border bg-background p-3.5 sm:p-4">
            {/* 1. Tempel Link Google Maps */}
            <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-text">
                    <Link2 className="size-3.5 text-accent" />
                    Tempel Link Google Maps (otomatis ambil pin)
                </label>
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={gmapsInput}
                        onChange={(e) => setGmapsInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault();
                                handleResolveGoogleMaps();
                            }
                        }}
                        placeholder="Paste link maps.app.goo.gl/... atau google.com/maps/..."
                        className={inputClass}
                    />
                    <button
                        type="button"
                        disabled={resolvingLink}
                        onClick={handleResolveGoogleMaps}
                        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl bg-accent px-3.5 text-xs font-semibold text-white transition hover:bg-accent-hover active:scale-95 disabled:opacity-60"
                    >
                        {resolvingLink ? (
                            <LoaderCircle className="size-3.5 animate-spin" />
                        ) : (
                            <MapPin className="size-3.5" />
                        )}
                        Ambil Pin
                    </button>
                </div>
            </div>

            {/* 2. Cari Nama Tempat + Tombol GPS Lokasi Saya */}
            <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold text-text">
                    <Search className="size-3.5 text-accent" />
                    Atau Cari Nama Tempat / Klik Langsung di Peta
                </label>
                <div className="flex flex-wrap gap-2">
                    <div className="flex min-w-[14rem] flex-1 gap-2">
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    e.preventDefault();
                                    handleSearchPlace();
                                }
                            }}
                            placeholder="Cari mis. Balai Desa Sukamaju, Alun-Alun Bandung..."
                            className={inputClass}
                        />
                        <button
                            type="button"
                            disabled={searching}
                            onClick={handleSearchPlace}
                            className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 text-xs font-semibold text-text transition hover:border-accent active:scale-95 disabled:opacity-60"
                        >
                            {searching ? (
                                <LoaderCircle className="size-3.5 animate-spin" />
                            ) : (
                                <Search className="size-3.5" />
                            )}
                            Cari
                        </button>
                    </div>
                    <button
                        type="button"
                        disabled={locatingGps}
                        onClick={handleUseCurrentGps}
                        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-semibold text-text transition hover:border-accent active:scale-95 disabled:opacity-60"
                        title="Gunakan lokasi GPS saat ini"
                    >
                        {locatingGps ? (
                            <LoaderCircle className="size-3.5 animate-spin text-accent" />
                        ) : (
                            <Crosshair className="size-3.5 text-accent" />
                        )}
                        Lokasi Saya
                    </button>
                </div>

                {searchResults.length > 0 && (
                    <ul className="m-0 max-h-48 divide-y divide-border overflow-y-auto rounded-xl border border-border bg-surface p-0 list-none">
                        {searchResults.map((item, idx) => (
                            <li key={`${item.latitude}-${item.longitude}-${idx}`}>
                                <button
                                    type="button"
                                    onClick={() => handlePickSearchResult(item)}
                                    className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left text-xs transition hover:bg-elevated"
                                >
                                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-accent" />
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-semibold text-text">
                                            {item.nama_tempat}
                                        </span>
                                        <span className="block truncate text-muted">
                                            {item.alamat}
                                        </span>
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {feedback && (
                <p
                    role="status"
                    className={`m-0 text-xs ${
                        feedback.type === "error"
                            ? "text-red-500"
                            : "text-accent"
                    }`}
                >
                    {feedback.text}
                </p>
            )}

            {/* 3. Peta Interaktif Klik / Geser Pin */}
            <div className="relative overflow-hidden rounded-xl border border-border bg-elevated">
                <div
                    ref={mapContainerRef}
                    className="h-60 w-full z-0"
                    aria-label="Peta interaktif pemilihan titik lokasi"
                />
                {!mapReady && !mapLoadError && (
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-surface/80 text-xs text-muted">
                        <LoaderCircle className="size-4 animate-spin text-accent" />
                        Memuat peta interaktif...
                    </div>
                )}
                {mapLoadError && (
                    <div className="p-4 text-xs text-red-500">
                        {mapLoadError}
                    </div>
                )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                <span>
                    Klik peta atau geser pin oranye untuk menentukan lokasi
                    acara.
                </span>
                <span className="font-mono text-text">
                    {reversing
                        ? "Mengambil alamat..."
                        : hasCoords
                          ? `${parsedLat.toFixed(6)}, ${parsedLng.toFixed(6)}`
                          : "Belum ada titik dipilih"}
                </span>
            </div>

            {/* 4. Nama Tempat & Alamat (otomatis terisi, tetap bisa disunting) */}
            <div className="grid gap-3 pt-1 sm:grid-cols-2">
                <input
                    value={value.nama_tempat}
                    onChange={(e) =>
                        onChange({ ...value, nama_tempat: e.target.value })
                    }
                    placeholder="Nama tempat (mis. Balai Desa Sukamaju) *"
                    className={inputClass}
                    required
                />
                <input
                    value={value.alamat}
                    onChange={(e) =>
                        onChange({ ...value, alamat: e.target.value })
                    }
                    placeholder="Alamat lengkap lokasi *"
                    className={inputClass}
                    required
                />
            </div>

            {/* Opsi lanjutan koordinat manual (tersembunyi rapi) */}
            <details className="text-xs text-muted">
                <summary className="cursor-pointer select-none hover:text-text">
                    Sesuaikan koordinat manual (opsional)
                </summary>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                    <input
                        type="number"
                        step="any"
                        value={value.latitude}
                        onChange={(e) =>
                            onChange({ ...value, latitude: e.target.value })
                        }
                        placeholder="Latitude"
                        className={inputClass}
                    />
                    <input
                        type="number"
                        step="any"
                        value={value.longitude}
                        onChange={(e) =>
                            onChange({ ...value, longitude: e.target.value })
                        }
                        placeholder="Longitude"
                        className={inputClass}
                    />
                </div>
            </details>
        </div>
    );
}
