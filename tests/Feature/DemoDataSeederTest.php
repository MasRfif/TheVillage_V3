<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\EventCategory;
use App\Models\EventImage;
use App\Models\Faq;
use App\Models\Feedback;
use App\Models\LokasiPin;
use App\Models\Rating;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\EventVillage\Models\EventVillage;
use Tests\TestCase;

class DemoDataSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seed_provides_complete_public_content_with_local_posters(): void
    {
        $this->seed();

        $publishedEvents = Event::query()
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->where('tanggal_mulai', '>=', now())
            ->get();

        $this->assertGreaterThanOrEqual(8, $publishedEvents->count());
        $this->assertGreaterThanOrEqual(10, EventCategory::count());
        $this->assertSame(
            [],
            array_diff([
                'Acara 17 Agustus',
                'Bazar UMKM',
                'Festival Desa',
                'Karang Taruna',
                'Kerja Bakti',
                'Lomba Desa',
                'Musyawarah Desa',
                'Pengajian',
                'Posyandu',
                'Rapat RT/RW',
            ], EventCategory::pluck('nama_category')->all()),
        );
        $this->assertGreaterThanOrEqual(5, LokasiPin::count());
        $this->assertGreaterThanOrEqual(1, $publishedEvents->where('jenis_event', 'GRATIS')->count());
        $this->assertGreaterThanOrEqual(1, $publishedEvents->where('jenis_event', 'BERBAYAR')->count());
        $this->assertGreaterThanOrEqual(8, Faq::whereNotNull('jawaban')->count());
        $this->assertGreaterThanOrEqual(5, Rating::count());
        $this->assertGreaterThanOrEqual(5, Feedback::count());
        $this->assertGreaterThanOrEqual(10, EventVillage::count());

        $eventIds = $publishedEvents->modelKeys();
        $posterPaths = EventImage::query()
            ->whereIn('event_id', $eventIds)
            ->distinct()
            ->pluck('image_url');

        $this->assertGreaterThanOrEqual(8, $posterPaths->count());

        foreach ($posterPaths as $path) {
            $this->assertFileExists(public_path(ltrim($path, '/')));
        }
    }

    public function test_demo_seed_can_be_run_repeatedly_without_duplicating_records(): void
    {
        $this->seed();

        $counts = $this->demoDataCounts();
        $this->seed();

        $this->assertSame($counts, $this->demoDataCounts());
    }

    private function demoDataCounts(): array
    {
        return [
            Event::count(),
            EventImage::count(),
            EventVillage::count(),
            Faq::count(),
            Feedback::count(),
            Rating::count(),
        ];
    }
}
