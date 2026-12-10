<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class LocationLookupTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_regular_user_cannot_access_organizer_location_lookup_endpoints(): void
    {
        $user = User::factory()->create(['role' => 'USER']);

        $this->actingAs($user)
            ->getJson('/organizer/locations/search?q=Bandung')
            ->assertForbidden();

        $this->actingAs($user)
            ->postJson('/organizer/locations/resolve-gmaps', [
                'url' => 'https://www.google.com/maps/@-6.914744,107.609810,16z',
            ])
            ->assertForbidden();
    }

    public function test_organizer_can_search_places_and_reverse_geocode(): void
    {
        Http::fake([
            'nominatim.openstreetmap.org/search*' => Http::response([
                [
                    'name' => 'Balai Desa Sukamaju',
                    'display_name' => 'Balai Desa Sukamaju, Cibiru, Bandung, Jawa Barat',
                    'lat' => '-6.914744',
                    'lon' => '107.609810',
                ],
            ], 200),
            'nominatim.openstreetmap.org/reverse*' => Http::response([
                'name' => 'Alun-Alun Bandung',
                'display_name' => 'Alun-Alun Bandung, Jl. Asia Afrika, Bandung, Jawa Barat',
            ], 200),
        ]);

        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();

        $this->actingAs($organizer)
            ->getJson('/organizer/locations/search?q=Balai+Desa')
            ->assertOk()
            ->assertJsonPath('data.0.nama_tempat', 'Balai Desa Sukamaju')
            ->assertJsonPath('data.0.latitude', -6.914744)
            ->assertJsonPath('data.0.longitude', 107.60981);

        $this->actingAs($organizer)
            ->getJson('/organizer/locations/reverse?lat=-6.92185&lng=107.60705')
            ->assertOk()
            ->assertJsonPath('data.nama_tempat', 'Alun-Alun Bandung');
    }

    public function test_organizer_can_resolve_google_maps_links_and_reject_non_gmaps_hosts(): void
    {
        Http::fake([
            'nominatim.openstreetmap.org/reverse*' => Http::response([
                'name' => 'Gedung Sate',
                'display_name' => 'Gedung Sate, Jl. Diponegoro No. 22, Bandung',
            ], 200),
        ]);

        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();

        $this->actingAs($organizer)
            ->postJson('/organizer/locations/resolve-gmaps', [
                'url' => 'https://www.google.com/maps/place/Gedung+Sate/@-6.9024812,107.6188101,17z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d-6.9024812!4d107.6188101',
            ])
            ->assertOk()
            ->assertJsonPath('data.nama_tempat', 'Gedung Sate')
            ->assertJsonPath('data.latitude', -6.9024812)
            ->assertJsonPath('data.longitude', 107.6188101);

        $this->actingAs($organizer)
            ->postJson('/organizer/locations/resolve-gmaps', [
                'url' => 'https://evil.example.com/redirect',
            ])
            ->assertStatus(422);
    }
}
