<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardWebTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_admin_can_view_the_inertia_admin_dashboard_with_database_metrics(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminPanel::dashboard', false)
                ->where('stats.users', User::count())
                ->where('stats.events', \App\Models\Event::count()));
    }

    public function test_organizer_can_view_their_inertia_dashboard(): void
    {
        $organizer = User::factory()->create(['role' => 'PENYELENGGARA']);

        $this->actingAs($organizer)
            ->get('/organizer')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Organizer::dashboard', false)
                ->has('stats.events'));
    }

    public function test_regular_user_cannot_open_admin_or_organizer_dashboards(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin')
            ->assertForbidden();

        $this->actingAs(User::factory()->create())
            ->get('/organizer')
            ->assertForbidden();
    }

    public function test_dashboard_entry_redirects_to_the_current_roles_home(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get('/dashboard')
            ->assertRedirect('/admin');

        $this->actingAs(User::factory()->create(['role' => 'PENYELENGGARA']))
            ->get('/dashboard')
            ->assertRedirect('/organizer');

        $this->actingAs(User::factory()->create())
            ->get('/dashboard')
            ->assertRedirect('/profile');
    }

    public function test_organizer_cannot_delete_an_event_without_active_membership(): void
    {
        $organizer = User::factory()->create(['role' => 'PENYELENGGARA']);
        $event = \App\Models\Event::firstOrFail();

        $this->actingAs($organizer)
            ->delete("/organizer/events/{$event->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('events', ['id' => $event->id]);
    }

    public function test_pending_event_page_uses_its_pending_status_filter(): void
    {
        \App\Models\Event::query()->firstOrFail()->update(['status_event' => 'PENDING']);
        $pendingCount = \App\Models\Event::where('status_event', 'PENDING')->count();

        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin/pending-events')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminPanel::events', false)
                ->where('status', 'PENDING')
                ->has('events.data', $pendingCount));
    }

    public function test_admin_can_reject_a_pending_event_from_the_web_dashboard(): void
    {
        $admin = User::factory()->admin()->create();
        $event = \App\Models\Event::query()->firstOrFail();
        $event->update(['status_event' => 'PENDING']);

        $this->actingAs($admin)
            ->post('/admin/verify-event', [
                'event_id' => $event->id,
                'decision' => 'REJECT',
                'reason' => 'Informasi lokasi belum lengkap.',
            ]);

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'status_event' => 'REJECTED',
        ]);
        $this->assertDatabaseHas('event_verifications', [
            'event_id' => $event->id,
            'user_id' => $admin->id,
            'status_verif' => 'REJECTED',
            'alasan' => 'Informasi lokasi belum lengkap.',
        ]);
    }

    public function test_admin_can_answer_a_pending_faq_from_the_web_dashboard(): void
    {
        $faq = \App\Models\Faq::create(['pertanyaan' => 'Bagaimana cara membeli tiket?']);

        $this->actingAs(User::factory()->admin()->create())
            ->post('/admin/faq-answer', [
                'faq_id' => $faq->id,
                'jawaban' => 'Pilih acara, lalu lanjutkan ke checkout.',
            ]);

        $this->assertDatabaseHas('faq', [
            'id' => $faq->id,
            'jawaban' => 'Pilih acara, lalu lanjutkan ke checkout.',
        ]);
    }

    public function test_organizer_can_create_an_event_from_the_web_dashboard(): void
    {
        $organizer = User::factory()->create(['role' => 'PENYELENGGARA']);
        $eventData = [
            'desa_id' => \App\Models\Desa::query()->value('id'),
            'category_id' => \App\Models\EventCategory::query()->value('id'),
            'lokasi_id' => \App\Models\LokasiPin::query()->value('id'),
            'nama_event' => 'Kegiatan Komunitas Desa',
            'deskripsi' => 'Kegiatan untuk warga desa.',
            'tanggal_mulai' => '2027-02-01 09:00:00',
            'tanggal_selesai' => '2027-02-01 17:00:00',
            'jenis_event' => 'GRATIS',
            'visibility_type' => 'PUBLIC',
            'max_peserta' => 80,
        ];

        $this->actingAs($organizer)
            ->post('/organizer/events', $eventData)
            ->assertRedirect(route('organizer.events.index'));

        $event = \App\Models\Event::where('nama_event', $eventData['nama_event'])->firstOrFail();
        $this->assertDatabaseHas('event_organizers', [
            'event_id' => $event->id,
            'user_id' => $organizer->id,
            'role_event' => 'PENYELENGGARA',
            'status_member' => 'AKTIF',
        ]);
    }

    public function test_organizer_can_add_a_team_member_to_an_owned_event(): void
    {
        $organizer = User::factory()->create(['role' => 'PENYELENGGARA']);
        $event = \App\Models\Event::query()->firstOrFail();
        $member = User::factory()->create();

        \App\Models\EventOrganizer::create([
            'user_id' => $organizer->id,
            'event_id' => $event->id,
            'role_event' => 'PENYELENGGARA',
            'status_member' => 'AKTIF',
        ]);

        $this->actingAs($organizer)
            ->post('/organizer/team', [
                'event_id' => $event->id,
                'user_id' => $member->id,
                'role_event' => 'VIEWER',
            ]);

        $this->assertDatabaseHas('event_organizers', [
            'event_id' => $event->id,
            'user_id' => $member->id,
            'role_event' => 'VIEWER',
            'status_member' => 'PENDING',
        ]);
    }
}
