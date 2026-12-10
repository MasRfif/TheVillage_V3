<?php

namespace Tests\Feature;

use App\Mail\StaffInvitationMail;
use App\Models\Event;
use App\Models\EventOrganizer;
use App\Models\Statistik;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class OrganizerWorkflowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_organizer_can_create_event_with_custom_desa_category_and_location(): void
    {
        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();

        $this->actingAs($organizer)
            ->post('/organizer/events', [
                'new_desa' => [
                    'nama_desa' => 'Desa Cikole Baru',
                    'kecamatan' => 'Lembang',
                    'kabupaten' => 'Bandung Barat',
                    'provinsi' => 'Jawa Barat',
                ],
                'new_category' => [
                    'nama_category' => 'Pentas Wayang',
                    'deskripsi_category' => 'Pertunjukan seni wayang golek warga.',
                ],
                'new_lokasi' => [
                    'nama_tempat' => 'Lapangan Cikole',
                    'alamat' => 'Jl. Raya Cikole No. 9',
                    'latitude' => -6.785412,
                    'longitude' => 107.649123,
                ],
                'nama_event' => 'Malam Wayang Desa Cikole',
                'deskripsi' => 'Pertunjukan budaya tradisional bersama warga.',
                'tanggal_mulai' => '2027-06-12 19:00:00',
                'tanggal_selesai' => '2027-06-12 22:30:00',
                'jenis_event' => 'GRATIS',
                'visibility_type' => 'PUBLIC',
                'max_peserta' => 250,
            ])
            ->assertRedirect(route('organizer.events.index'));

        $this->assertDatabaseHas('desa', ['nama_desa' => 'Desa Cikole Baru']);
        $this->assertDatabaseHas('event_categories', ['nama_category' => 'Pentas Wayang']);
        $this->assertDatabaseHas('lokasi_pin', ['nama_tempat' => 'Lapangan Cikole']);
        $this->assertDatabaseHas('events', [
            'nama_event' => 'Malam Wayang Desa Cikole',
            'status_event' => 'PENDING',
        ]);
    }

    public function test_owner_can_invite_staff_by_email_and_staff_can_confirm_with_scoped_permissions(): void
    {
        Mail::fake();

        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();
        $event = Event::firstOrFail();
        $financeUser = User::factory()->create(['email' => 'keuangan@village.test', 'role' => 'USER']);
        $secretaryUser = User::factory()->create(['email' => 'sekretaris@village.test', 'role' => 'USER']);
        $otherUser = User::factory()->create(['email' => 'stafbaru@village.test', 'role' => 'USER']);

        // 1. Pemilik mengundang Bagian Keuangan via email
        $this->actingAs($organizer)
            ->post('/organizer/team', [
                'event_id' => $event->id,
                'email' => $financeUser->email,
                'role_event' => 'PAYMENT_ADMIN',
            ])
            ->assertSessionHas('success');

        Mail::assertSent(StaffInvitationMail::class, fn (StaffInvitationMail $mail) => $mail->hasTo($financeUser->email));

        $financeInvite = EventOrganizer::where('event_id', $event->id)
            ->where('user_id', $financeUser->id)
            ->firstOrFail();
        $this->assertSame('PENDING', $financeInvite->status_member);
        $this->assertNotNull($financeInvite->invitation_token);

        // 2. Sebelum konfirmasi, user biasa masih ditolak masuk /organizer
        $this->actingAs($financeUser)->get('/organizer')->assertForbidden();

        // 3. Setelah konfirmasi undangan, Bagian Keuangan hanya bisa buka dashboard & keuangan
        $this->actingAs($financeUser)
            ->post("/organizer/invitations/{$financeInvite->invitation_token}/accept")
            ->assertRedirect(route('organizer.dashboard'));

        $this->assertSame('AKTIF', $financeInvite->fresh()->status_member);
        $this->actingAs($financeUser)->get('/organizer')->assertOk();
        $this->actingAs($financeUser)->get('/organizer/payments')->assertOk();
        $this->actingAs($financeUser)->get('/organizer/team')->assertForbidden();
        $this->actingAs($financeUser)->get('/organizer/reports')->assertForbidden();
        $this->actingAs($financeUser)->get('/organizer/events/create')->assertForbidden();

        // 4. Pemilik mengundang Sekretaris via email lalu Sekretaris mengonfirmasi
        $this->actingAs($organizer)
            ->post('/organizer/team', [
                'event_id' => $event->id,
                'email' => $secretaryUser->email,
                'role_event' => 'TRAFFIC_ADMIN',
            ])
            ->assertSessionHas('success');

        $secretaryInvite = EventOrganizer::where('event_id', $event->id)
            ->where('user_id', $secretaryUser->id)
            ->firstOrFail();

        $this->actingAs($secretaryUser)
            ->post("/organizer/invitations/{$secretaryInvite->invitation_token}/accept")
            ->assertRedirect(route('organizer.dashboard'));

        // Sekretaris bisa lihat laporan pengunjung, tiket, dan mengatur staf lain, tapi dilarang lihat keuangan atau buat acara
        $this->actingAs($secretaryUser)->get('/organizer')->assertOk();
        $this->actingAs($secretaryUser)->get('/organizer/reports')->assertOk();
        $this->actingAs($secretaryUser)->get('/organizer/tickets')->assertOk();
        $this->actingAs($secretaryUser)->get('/organizer/team')->assertOk();
        $this->actingAs($secretaryUser)->get('/organizer/payments')->assertForbidden();
        $this->actingAs($secretaryUser)->get('/organizer/events/create')->assertForbidden();

        // Sekretaris bisa mengundang staf baru (non-pemilik)
        $this->actingAs($secretaryUser)
            ->post('/organizer/team', [
                'event_id' => $event->id,
                'email' => $otherUser->email,
                'role_event' => 'VIEWER',
            ])
            ->assertSessionHas('success');

        $this->assertDatabaseHas('event_organizers', [
            'event_id' => $event->id,
            'user_id' => $otherUser->id,
            'role_event' => 'VIEWER',
            'status_member' => 'PENDING',
        ]);
    }

    public function test_public_event_page_increments_view_count_and_admin_receives_mockup_relations(): void
    {
        $event = Event::where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->firstOrFail();

        $beforeViews = (int) (Statistik::where('event_id', $event->id)->value('view_count') ?? 0);

        $this->get("/events/{$event->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Events/Show')
                ->has('event.lokasi'));

        $afterViews = (int) Statistik::where('event_id', $event->id)->value('view_count');
        $this->assertSame($beforeViews + 1, $afterViews);

        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin/events')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('AdminPanel::events', false)
                ->has('events.data.0.lokasi')
                ->has('events.data.0.images'));
    }
}
