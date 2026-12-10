<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\Faq;
use App\Models\LokasiPin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicInertiaTest extends TestCase
{
    use RefreshDatabase;

    public function test_root_renders_a_distinct_welcome_splash(): void
    {
        $this->seed();

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SplashPage'));
    }

    public function test_home_renders_database_backed_discovery_sections(): void
    {
        $this->seed();
        $event = Event::where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->where('tanggal_mulai', '>=', now())
            ->orderBy('tanggal_mulai')
            ->firstOrFail();

        $expectedCount = Event::where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->where('tanggal_mulai', '>=', now())
            ->count();

        $this->assertGreaterThanOrEqual(8, $expectedCount);

        $this->get('/home')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/HomePage')
                ->has('events', $expectedCount)
                ->where('events.0.id', $event->id)
                ->has('categories')
                ->has('schedule')
                ->has('testimonials')
                ->has('averageRating'));
    }

    public function test_event_listing_filters_by_the_category_query_parameter(): void
    {
        $this->seed();
        $event = Event::where('status_event', 'PUBLISHED')->firstOrFail();
        $category = \App\Models\EventCategory::create([
            'nama_category' => 'Kategori Uji Filter',
        ]);
        $otherCategory = \App\Models\EventCategory::create([
            'nama_category' => 'Kategori Lainnya',
        ]);
        $event->update(['category_id' => $category->id]);
        Event::whereKeyNot($event->id)->update(['status_event' => 'DRAFT']);
        Event::create([
            'desa_id' => $event->desa_id,
            'category_id' => $otherCategory->id,
            'lokasi_id' => $event->lokasi_id,
            'nama_event' => 'Acara kategori lainnya',
            'deskripsi' => 'Acara untuk menguji filter kategori.',
            'tanggal_mulai' => $event->tanggal_mulai,
            'tanggal_selesai' => $event->tanggal_selesai,
            'jenis_event' => 'GRATIS',
            'status_event' => 'PUBLISHED',
            'visibility_type' => 'PUBLIC',
            'max_peserta' => 80,
        ]);

        $this->get('/events?category=Kategori%20Uji%20Filter')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Events/Index')
                ->has('events', 1)
                ->where('events.0.id', $event->id));
    }

    public function test_event_listing_uses_real_events_and_search_filters(): void
    {
        $this->seed();
        $event = Event::where('status_event', 'PUBLISHED')->firstOrFail();

        $this->get('/events?q='.urlencode($event->nama_event))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Events/Index')
                ->has('events', 1)
                ->where('events.0.id', $event->id)
                ->where('q', $event->nama_event));
    }

    public function test_event_detail_renders_the_selected_public_event(): void
    {
        $this->seed();
        $event = Event::where('status_event', 'PUBLISHED')->firstOrFail();

        $this->get("/events/{$event->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Events/Show')
                ->where('event.id', $event->id)
                ->where('event.nama_event', $event->nama_event));
    }

    public function test_faq_page_uses_answered_database_entries(): void
    {
        $this->seed();
        $faq = Faq::whereNotNull('jawaban')->orderByDesc('id')->firstOrFail();

        $this->get('/faq')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Faq')
                ->has('faqs', Faq::whereNotNull('jawaban')->count())
                ->where('faqs.0.pertanyaan', $faq->pertanyaan)
                ->where('faqs.0.jawaban', $faq->jawaban));
    }

    public function test_signed_in_user_can_submit_a_faq_for_admin_review(): void
    {
        $this->seed();
        $user = User::where('email', 'user@village.test')->firstOrFail();

        $this->actingAs($user)
            ->post('/faq', ['pertanyaan' => 'Bagaimana cara menuju acara?'])
            ->assertRedirect('/faq');

        $this->assertDatabaseHas('faq', [
            'user_id' => $user->id,
            'pertanyaan' => 'Bagaimana cara menuju acara?',
            'jawaban' => null,
        ]);
    }

    public function test_map_page_uses_saved_location_coordinates(): void
    {
        $this->seed();
        $publicEvents = fn ($query) => $query
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC');
        $location = LokasiPin::whereHas('events', $publicEvents)
            ->orderBy('nama_tempat')
            ->firstOrFail();
        $event = Event::where('lokasi_id', $location->id)
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->orderBy('tanggal_mulai')
            ->firstOrFail();

        $this->get('/map')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/Map')
                ->has('locations')
                ->where('locations.0.nama_tempat', $location->nama_tempat)
                ->where('locations.0.latitude', $location->latitude)
                ->where('locations.0.longitude', $location->longitude)
                ->has('locations.0.events')
                ->where('locations.0.events.0.nama_event', $event->nama_event));
    }

    public function test_role_and_auth_pages_render_as_inertia_pages(): void
    {
        $this->get('/role')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Public/Role'));

        $this->get('/login')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Auth/Login'));

        $this->get('/register?role=PENYELENGGARA')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Auth/Register')
                ->where('role', 'PENYELENGGARA'));
    }

    public function test_user_registration_creates_a_session_and_redirects_to_discovery(): void
    {
        $this->post('/register', [
            'nama_awal' => 'Mira',
            'nama_akhir' => 'Sari',
            'email' => 'mira@example.test',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
            'role' => 'USER',
        ])->assertRedirect(route('home'));

        $this->assertAuthenticatedAs(User::where('email', 'mira@example.test')->firstOrFail());
    }

    public function test_organizer_registration_returns_to_discovery_until_dashboard_exists(): void
    {
        $this->post('/register', [
            'nama_awal' => 'Danu',
            'email' => 'danu@example.test',
            'password' => 'secret1234',
            'password_confirmation' => 'secret1234',
            'role' => 'PENYELENGGARA',
        ])->assertRedirect('/home');

        $this->assertAuthenticatedAs(User::where('email', 'danu@example.test')->firstOrFail());
    }

    public function test_organizer_login_uses_a_session_and_returns_to_discovery(): void
    {
        $this->seed();
        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();

        $this->post('/login', [
            'email' => $organizer->email,
            'password' => 'password',
        ])->assertRedirect('/home');

        $this->assertAuthenticatedAs($organizer);
    }

    public function test_registration_validation_returns_field_errors_without_creating_a_user(): void
    {
        $this->post('/register', [
            'nama_awal' => 'Mira',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'different',
            'role' => 'ADMIN_SYSTEM',
        ])->assertSessionHasErrors(['email', 'password']);

        $this->assertDatabaseMissing('users', ['email' => 'not-an-email']);
    }
}
