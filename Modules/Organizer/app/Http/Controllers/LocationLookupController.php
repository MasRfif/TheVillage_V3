<?php

namespace Modules\Organizer\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class LocationLookupController extends Controller
{
    private const ALLOWED_GMAPS_HOSTS = [
        'maps.app.goo.gl',
        'goo.gl',
        'g.co',
        'maps.google.com',
        'www.google.com',
        'google.com',
        'maps.google.co.id',
        'www.google.co.id',
        'google.co.id',
    ];

    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:200'],
        ]);

        try {
            $response = Http::timeout(8)
                ->withHeaders($this->nominatimHeaders())
                ->get('https://nominatim.openstreetmap.org/search', [
                    'q' => $validated['q'],
                    'format' => 'jsonv2',
                    'addressdetails' => 1,
                    'countrycodes' => 'id',
                    'limit' => 6,
                ]);

            if (! $response->ok()) {
                return response()->json([
                    'message' => 'Layanan pencarian peta sedang sibuk, coba lagi sebentar.',
                ], 502);
            }

            $results = collect($response->json() ?? [])
                ->filter(fn ($row) => isset($row['lat'], $row['lon']))
                ->map(function (array $row): array {
                    $display = (string) ($row['display_name'] ?? '');
                    $shortName = trim((string) ($row['name'] ?? ''));

                    if ($shortName === '' && $display !== '') {
                        $shortName = trim(explode(',', $display)[0]);
                    }

                    return [
                        'nama_tempat' => $shortName !== '' ? $shortName : 'Lokasi Terpilih',
                        'alamat' => $display,
                        'latitude' => round((float) $row['lat'], 7),
                        'longitude' => round((float) $row['lon'], 7),
                    ];
                })
                ->values();

            return response()->json(['data' => $results]);
        } catch (\Throwable) {
            return response()->json([
                'message' => 'Tidak dapat terhubung ke layanan pencarian lokasi. Periksa koneksi internet Anda.',
            ], 502);
        }
    }

    public function reverse(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'lat' => ['required', 'numeric', 'between:-90,90'],
            'lng' => ['required', 'numeric', 'between:-180,180'],
        ]);

        $lat = round((float) $validated['lat'], 7);
        $lng = round((float) $validated['lng'], 7);

        $resolved = $this->reverseGeocode($lat, $lng);

        return response()->json([
            'data' => [
                'nama_tempat' => $resolved['nama_tempat'],
                'alamat' => $resolved['alamat'],
                'latitude' => $lat,
                'longitude' => $lng,
            ],
        ]);
    }

    public function resolveGoogleMaps(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'url' => ['required', 'string', 'max:2000'],
        ]);

        $input = trim($validated['url']);

        // 1. Cek apakah teks sudah langsung berisi koordinat atau URL Google Maps lengkap
        $extracted = $this->extractCoordinatesAndName($input);

        // 2. Jika berupa tautan pendek Google Maps (mis. maps.app.goo.gl), ikuti redirect secara aman di server
        if ($extracted['latitude'] === null && filter_var($input, FILTER_VALIDATE_URL)) {
            $host = strtolower((string) parse_url($input, PHP_URL_HOST));

            if (! in_array($host, self::ALLOWED_GMAPS_HOSTS, true)) {
                return response()->json([
                    'message' => 'Hanya tautan resmi Google Maps (google.com/maps atau maps.app.goo.gl) yang didukung.',
                ], 422);
            }

            try {
                $response = Http::timeout(8)
                    ->withHeaders([
                        'User-Agent' => 'Mozilla/5.0 (compatible; TheVillageApp/1.0)',
                        'Accept-Language' => 'id-ID,id;q=0.9',
                    ])
                    ->withOptions([
                        'allow_redirects' => [
                            'max' => 8,
                            'track_redirects' => true,
                        ],
                    ])
                    ->get($input);

                $effectiveUri = (string) $response->effectiveUri();
                $extracted = $this->extractCoordinatesAndName($effectiveUri);

                // Fallback: cari pola koordinat pada redirect header atau body HTML Google Maps
                if ($extracted['latitude'] === null) {
                    $history = implode(' ', $response->header('X-Guzzle-Redirect-History') ? [$response->header('X-Guzzle-Redirect-History')] : []);
                    $extracted = $this->extractCoordinatesAndName($history);
                }

                if ($extracted['latitude'] === null) {
                    $bodySample = substr((string) $response->body(), 0, 120000);
                    $extracted = $this->extractCoordinatesAndName($bodySample);
                }
            } catch (\Throwable) {
                return response()->json([
                    'message' => 'Gagal membuka tautan Google Maps. Pastikan koneksi internet aktif atau salin link lengkap dari address bar.',
                ], 422);
            }
        }

        if ($extracted['latitude'] === null || $extracted['longitude'] === null) {
            return response()->json([
                'message' => 'Koordinat tidak ditemukan pada tautan tersebut. Coba salin link dari tombol "Bagikan" di Google Maps atau klik langsung di peta.',
            ], 422);
        }

        $lat = round($extracted['latitude'], 7);
        $lng = round($extracted['longitude'], 7);
        $reverse = $this->reverseGeocode($lat, $lng);

        return response()->json([
            'data' => [
                'nama_tempat' => $extracted['nama_tempat'] ?: $reverse['nama_tempat'],
                'alamat' => $reverse['alamat'] ?: ($extracted['nama_tempat'] ?: "{$lat}, {$lng}"),
                'latitude' => $lat,
                'longitude' => $lng,
            ],
        ]);
    }

    /**
     * @return array{latitude: ?float, longitude: ?float, nama_tempat: ?string}
     */
    private function extractCoordinatesAndName(string $source): array
    {
        $decoded = urldecode($source);
        $name = null;

        if (preg_match('~/maps/place/([^/@?]+)~i', $decoded, $nameMatch)) {
            $candidate = trim(str_replace('+', ' ', $nameMatch[1]));
            if ($candidate !== '' && ! preg_match('/^-?\d+\.\d+,\s*-?\d+\.\d+$/', $candidate)) {
                $name = $candidate;
            }
        }

        $patterns = [
            // Pin aktual pada URL Google Maps (!3dLAT!4dLNG) lebih akurat daripada titik tengah viewport (@LAT,LNG)
            '/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/',
            '/@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/',
            '/[?&](?:q|ll|destination|center)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/',
            '~/maps/search/(-?\d{1,2}\.\d+),\s*\+?(-?\d{1,3}\.\d+)~i',
            '/^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $decoded, $matches)) {
                $lat = (float) $matches[1];
                $lng = (float) $matches[2];

                if (abs($lat) <= 90 && abs($lng) <= 180) {
                    return [
                        'latitude' => $lat,
                        'longitude' => $lng,
                        'nama_tempat' => $name,
                    ];
                }
            }
        }

        return [
            'latitude' => null,
            'longitude' => null,
            'nama_tempat' => $name,
        ];
    }

    /**
     * @return array{nama_tempat: string, alamat: string}
     */
    private function reverseGeocode(float $lat, float $lng): array
    {
        try {
            $response = Http::timeout(6)
                ->withHeaders($this->nominatimHeaders())
                ->get('https://nominatim.openstreetmap.org/reverse', [
                    'lat' => $lat,
                    'lon' => $lng,
                    'format' => 'jsonv2',
                    'addressdetails' => 1,
                ]);

            if ($response->ok()) {
                $payload = $response->json() ?? [];
                $display = trim((string) ($payload['display_name'] ?? ''));
                $name = trim((string) ($payload['name'] ?? ''));

                if ($name === '' && $display !== '') {
                    $name = trim(explode(',', $display)[0]);
                }

                return [
                    'nama_tempat' => $name,
                    'alamat' => $display,
                ];
            }
        } catch (\Throwable) {
            // Abaikan error jaringan agar koordinat tetap dapat digunakan.
        }

        return [
            'nama_tempat' => '',
            'alamat' => '',
        ];
    }

    /**
     * @return array<string, string>
     */
    private function nominatimHeaders(): array
    {
        return [
            'User-Agent' => 'TheVillageApp/1.0 (https://thevillage.sisteminformasikotacerdas.id)',
            'Accept-Language' => 'id-ID,id;q=0.9',
        ];
    }
}
