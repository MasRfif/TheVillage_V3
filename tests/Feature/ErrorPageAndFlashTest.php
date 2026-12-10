<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ErrorPageAndFlashTest extends TestCase
{
    use RefreshDatabase;

    public function test_unknown_web_route_renders_themed_inertia_404_page(): void
    {
        $this->get('/halaman-yang-tidak-ada-sama-sekali')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Errors/Error')
                ->where('status', 404));
    }

    public function test_missing_event_detail_renders_themed_inertia_404_page(): void
    {
        $this->get('/events/999999')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Errors/Error')
                ->where('status', 404));
    }

    public function test_unknown_api_route_still_returns_json_404(): void
    {
        $this->getJson('/api/endpoint-tidak-ada')
            ->assertNotFound()
            ->assertHeader('content-type', 'application/json');
    }

    public function test_forbidden_web_page_renders_themed_inertia_403_page(): void
    {
        $user = User::factory()->create(['role' => 'USER']);

        $this->actingAs($user)
            ->get('/admin')
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Errors/Error')
                ->where('status', 403));
    }
}
