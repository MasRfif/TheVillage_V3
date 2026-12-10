<?php

namespace Tests\Feature\Api;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_ignores_submitted_role_and_creates_a_user_role_account(): void
    {
        $this->postJson('/api/auth/register', [
            'name' => 'Pendaftar Baru',
            'email' => 'new-user@example.test',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => UserRole::AdminSystem->value,
        ])
            ->assertCreated()
            ->assertJsonPath('data.user.role', UserRole::User->value);

        $this->assertDatabaseHas('users', [
            'email' => 'new-user@example.test',
            'role' => UserRole::User->value,
        ]);
    }

    public function test_duplicate_registration_returns_validation_error(): void
    {
        $this->seed();

        $this->postJson('/api/auth/register', [
            'name' => 'User Demo',
            'email' => 'user@village.test',
            'password' => 'password',
            'password_confirmation' => 'password',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_login_me_and_logout_manage_the_current_sanctum_token(): void
    {
        $this->seed();

        $login = $this->postJson('/api/auth/login', [
            'email' => 'user@village.test',
            'password' => 'password',
        ])
            ->assertOk()
            ->assertJsonStructure(['data' => ['access_token', 'token_type', 'user']]);

        $token = $login->json('data.access_token');

        $this->withToken($token)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'user@village.test');

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();
        $this->assertDatabaseMissing('personal_access_tokens', ['tokenable_id' => User::where('email', 'user@village.test')->value('id')]);

        $this->app['auth']->forgetGuards();
        $this->withToken($token)->getJson('/api/auth/me')->assertUnauthorized();
    }
}
