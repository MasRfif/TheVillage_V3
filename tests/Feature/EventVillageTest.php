<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Modules\EventVillage\Models\EventVillage;
use Tests\TestCase;

class EventVillageTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->actingAs(User::factory()->admin()->create());
    }

    private function dataEvent(array $overrides = []): array
    {
        return array_merge([
            'nama_event' => 'Festival Budaya Desa Sukamaju',
            'kategori' => 'Festival Desa',
            'tanggal_event' => '2026-12-20',
            'lokasi' => 'Balai Desa Sukamaju',
            'harga_tiket' => '25000',
        ], $overrides);
    }

    public function test_index_renders_the_react_page_of_the_module(): void
    {
        $this->get('/event-villages')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('EventVillage::index', false));
    }

    public function test_non_admin_cannot_write_event_village_records(): void
    {
        $this->actingAs(User::factory()->create())
            ->postJson('/event-villages', $this->dataEvent([
                'berkas' => UploadedFile::fake()->create('poster.png', 100, 'image/png'),
            ]))
            ->assertForbidden();
    }

    public function test_data_endpoint_returns_events_as_json(): void
    {
        EventVillage::factory()->count(3)->create();

        $this->getJson('/event-villages/data')
            ->assertOk()
            ->assertJsonCount(3);
    }

    public function test_store_returns_422_when_the_form_is_empty(): void
    {
        $this->postJson('/event-villages', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'nama_event',
                'kategori',
                'tanggal_event',
                'lokasi',
                'harga_tiket',
                'berkas',
            ]);
    }

  public function test_store_saves_the_data_and_the_uploaded_file(): void
    {
        $this->postJson('/event-villages', $this->dataEvent([
            'berkas' => UploadedFile::fake()->create('poster_festival.png', 100, 'image/png'),
        ]))
            ->assertOk()
            ->assertJson(['success' => 'Data Event Village berhasil disimpan.']);

        $event = EventVillage::first();
        $this->assertNotNull($event);
        $this->assertSame('poster_festival.png', $event->nama_berkas);
        Storage::disk('public')->assertExists($event->berkas);
    }

    public function test_zip_file_is_rejected(): void
    {
        $this->postJson('/event-villages', $this->dataEvent([
            'berkas' => UploadedFile::fake()->create('berkas.zip', 100, 'application/zip'),
        ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors('berkas');
    }

    public function test_update_replaces_the_old_file(): void
    {
        $this->postJson('/event-villages', $this->dataEvent([
            'berkas' => UploadedFile::fake()->create('poster_lama.png', 100, 'image/png'),
        ]));

        $event = EventVillage::first();
        $oldPath = $event->berkas;

        $this->postJson("/event-villages/{$event->id}", $this->dataEvent([
            '_method' => 'PUT',
            'kategori' => 'Bazar UMKM',
            'berkas' => UploadedFile::fake()->create('proposal_baru.pdf', 100, 'application/pdf'),
        ]))->assertOk();

        Storage::disk('public')->assertMissing($oldPath);
        $this->assertSame('Bazar UMKM', $event->fresh()->kategori);
    }

    public function test_destroy_deletes_the_data_and_its_file_unknown_id_returns_404(): void
    {
        $this->postJson('/event-villages', $this->dataEvent([
            'berkas' => UploadedFile::fake()->create('poster.png', 100, 'image/png'),
        ]));

        $event = EventVillage::first();

        $this->deleteJson("/event-villages/{$event->id}")->assertOk();

        Storage::disk('public')->assertMissing($event->berkas);
        $this->assertDatabaseMissing('event_villages', ['id' => $event->id]);

        $this->deleteJson('/event-villages/999')->assertNotFound();
    }
}