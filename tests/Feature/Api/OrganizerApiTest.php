<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\Event;
use App\Models\EventImage;
use App\Models\EventCategory;
use App\Models\LokasiPin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class OrganizerApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $organizer;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake('public');
        $this->seed();
        $this->organizer = User::where('email', 'organizer@village.test')->firstOrFail();
        $this->token = $this->organizer->createToken('organizer-api-test')->plainTextToken;
    }

    public function test_organizer_read_endpoints_require_an_organizer_role(): void
    {
        $userToken = User::where('email', 'user@village.test')->firstOrFail()
            ->createToken('user-api-test')->plainTextToken;

        $this->withToken($userToken)->getJson('/api/organizer/dashboard-stats')->assertForbidden();
        $this->app['auth']->forgetGuards();

        foreach ([
            '/api/organizer/dashboard-stats',
            '/api/organizer/events',
            '/api/organizer/payments',
            '/api/organizer/tickets',
            '/api/organizer/reports',
            '/api/organizer/team',
        ] as $uri) {
            $this->withToken($this->token)->getJson($uri)->assertOk();
        }
    }

    public function test_organizer_can_create_update_and_delete_owned_event_images(): void
    {
        $desaId = $this->organizer->id_desa;
        $categoryId = EventCategory::firstOrFail()->id;
        $locationId = LokasiPin::firstOrFail()->id;
        $eventData = [
            'desa_id' => $desaId,
            'category_id' => $categoryId,
            'lokasi_id' => $locationId,
            'nama_event' => 'Acara Baru Penyelenggara',
            'deskripsi' => 'Keterangan acara baru.',
            'tanggal_mulai' => '2027-02-01 09:00:00',
            'tanggal_selesai' => '2027-02-01 17:00:00',
            'jenis_event' => 'GRATIS',
            'visibility_type' => 'PUBLIC',
            'max_peserta' => 100,
        ];

        $created = $this->withToken($this->token)
            ->post('/api/organizer/events', $eventData + [
                'image' => UploadedFile::fake()->image('poster-old.jpg'),
            ])
            ->assertCreated()
            ->json('data');

        $event = Event::findOrFail($created['id']);
        $oldImage = EventImage::where('event_id', $event->id)->firstOrFail()->image_url;
        Storage::disk('public')->assertExists($oldImage);

        $this->withToken($this->token)
            ->post("/api/organizer/events/{$event->id}", array_merge($eventData, [
                '_method' => 'PUT',
                'nama_event' => 'Acara Diperbarui',
                'image' => UploadedFile::fake()->image('poster-new.jpg'),
            ]))
            ->assertOk();

        Storage::disk('public')->assertMissing($oldImage);
        $newImage = EventImage::where('event_id', $event->id)->firstOrFail()->image_url;

        $this->withToken($this->token)
            ->deleteJson("/api/organizer/events/{$event->id}")
            ->assertOk();

        Storage::disk('public')->assertMissing($newImage);
        $this->assertDatabaseMissing('events', ['id' => $event->id]);
    }

    public function test_organizer_cannot_edit_an_event_owned_by_another_organizer(): void
    {
        $event = Event::firstOrFail();
        $otherOrganizer = User::factory()->create(['role' => UserRole::Penyelenggara]);
        $otherToken = $otherOrganizer->createToken('other-organizer')->plainTextToken;

        $this->withToken($otherToken)
            ->putJson("/api/organizer/events/{$event->id}", [
                'nama_event' => 'Perubahan tidak diizinkan',
            ])
            ->assertForbidden();
    }

    public function test_organizer_can_manage_event_team_members(): void
    {
        $event = Event::firstOrFail();
        $member = User::factory()->create();

        $created = $this->withToken($this->token)
            ->postJson('/api/organizer/team', [
                'event_id' => $event->id,
                'user_id' => $member->id,
                'role_event' => 'VIEWER',
                'status_member' => 'AKTIF',
            ])
            ->assertCreated()
            ->json('data');

        $this->withToken($this->token)
            ->putJson("/api/organizer/team/{$created['id']}", [
                'role_event' => 'CONTENT_ADMIN',
                'status_member' => 'AKTIF',
            ])
            ->assertOk();

        $this->withToken($this->token)
            ->deleteJson("/api/organizer/team/{$created['id']}")
            ->assertOk();

        $this->assertDatabaseMissing('event_organizers', ['id' => $created['id']]);
    }
}
