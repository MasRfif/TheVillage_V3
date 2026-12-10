<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\Event;
use App\Models\Faq;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $admin;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
        $this->admin = User::where('email', 'admin@village.test')->firstOrFail();
        $this->token = $this->admin->createToken('admin-api-test')->plainTextToken;
    }

    public function test_admin_read_endpoints_require_and_accept_an_admin_role(): void
    {
        $userToken = User::where('email', 'user@village.test')->firstOrFail()
            ->createToken('user-api-test')->plainTextToken;

        $this->withToken($userToken)->getJson('/api/admin/dashboard-stats')->assertForbidden();
        $this->app['auth']->forgetGuards();

        foreach ([
            '/api/admin/dashboard-stats',
            '/api/admin/events',
            '/api/admin/pending-events',
            '/api/admin/users',
            '/api/admin/transactions',
            '/api/admin/cctv',
            '/api/admin/geo-stats',
            '/api/admin/faq-pending',
        ] as $uri) {
            $this->withToken($this->token)->getJson($uri)->assertOk();
        }
    }

    public function test_admin_can_create_update_and_delete_users(): void
    {
        $created = $this->withToken($this->token)
            ->postJson('/api/admin/users', [
                'name' => 'Admin Managed User',
                'email' => 'managed@example.test',
                'role' => UserRole::User->value,
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertCreated()
            ->json('data');

        $this->withToken($this->token)
            ->putJson("/api/admin/users/{$created['id']}", [
                'name' => 'Updated Managed User',
                'email' => 'managed@example.test',
                'role' => UserRole::Penyelenggara->value,
            ])
            ->assertOk();

        $this->withToken($this->token)
            ->deleteJson("/api/admin/users/{$created['id']}")
            ->assertOk();

        $this->assertDatabaseMissing('users', ['id' => $created['id']]);
    }

    public function test_admin_cannot_demote_or_delete_their_own_account(): void
    {
        $this->withToken($this->token)
            ->putJson("/api/admin/users/{$this->admin->id}", [
                'name' => $this->admin->name,
                'email' => $this->admin->email,
                'role' => UserRole::User->value,
            ])
            ->assertForbidden();

        $this->withToken($this->token)
            ->deleteJson("/api/admin/users/{$this->admin->id}")
            ->assertForbidden();

        $this->assertDatabaseHas('users', [
            'id' => $this->admin->id,
            'role' => UserRole::AdminBg->value,
        ]);
    }

    public function test_admin_can_verify_events_and_answer_pending_faqs(): void
    {
        $event = Event::firstOrFail();
        $event->update(['status_event' => 'PENDING']);
        $faq = Faq::create(['pertanyaan' => 'Pertanyaan baru']);

        $this->withToken($this->token)
            ->postJson('/api/admin/verify-event', [
                'event_id' => $event->id,
                'decision' => 'APPROVE',
            ])
            ->assertOk();

        $this->withToken($this->token)
            ->postJson('/api/admin/faq-answer', [
                'faq_id' => $faq->id,
                'jawaban' => 'Silakan lihat halaman acara.',
            ])
            ->assertOk();

        $this->assertDatabaseHas('events', [
            'id' => $event->id,
            'status_event' => 'AUTO_APPROVED',
        ]);
        $this->assertDatabaseHas('event_verifications', [
            'event_id' => $event->id,
            'user_id' => $this->admin->id,
        ]);
        $this->assertDatabaseHas('faq', [
            'id' => $faq->id,
            'jawaban' => 'Silakan lihat halaman acara.',
        ]);
    }
}
