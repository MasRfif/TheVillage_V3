<?php

namespace Tests\Feature\Api;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_public_discovery_endpoints_return_data(): void
    {
        $this->getJson('/api/events')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta']);

        foreach ([
            '/api/events/1',
            '/api/categories',
            '/api/cities',
            '/api/locations',
            '/api/testimonials',
            '/api/payment-methods',
            '/api/faq',
        ] as $uri) {
            $this->getJson($uri)->assertOk()->assertJsonStructure(['data']);
        }
    }

    public function test_faq_submission_creates_a_pending_question(): void
    {
        $this->postJson('/api/faq-submit', [
            'pertanyaan' => 'Bagaimana cara mendaftar?',
        ])
            ->assertCreated()
            ->assertJsonPath('data.pertanyaan', 'Bagaimana cara mendaftar?')
            ->assertJsonPath('data.jawaban', null);

        $this->assertDatabaseHas('faq', [
            'pertanyaan' => 'Bagaimana cara mendaftar?',
            'jawaban' => null,
        ]);
    }
}
