<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class UserManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_is_redirected_to_login_from_module_pages(): void
    {
        $this->get('/event-villages')->assertRedirect(route('login'));
        $this->get('/admin/users')->assertRedirect(route('login'));
    }

    public function test_registered_user_always_gets_non_admin_role(): void
    {
        $this->post('/register', [
            'nama_awal' => 'Mahasiswa',
            'nama_akhir' => 'Baru',
            'email' => 'mahasiswa@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
            'role' => 'ADMIN_BG',
        ]);

        $user = User::where('email', 'mahasiswa@example.com')->first();
        $this->assertNotNull($user);
        $this->assertFalse($user->isAdmin());
    }

    public function test_user_cannot_open_the_user_management_page(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/admin/users')
            ->assertForbidden();
    }

    public function test_admin_can_see_the_user_list_rendered_by_the_module_page(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->get('/admin/users')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('UserManagement::index', false)
                ->has('users.data', 1));
    }

    public function test_admin_can_create_a_user(): void
    {
        $this->actingAs(User::factory()->admin()->create())
            ->post('/admin/users', [
                'name' => 'User Baru',
                'email' => 'baru@example.com',
                'role' => 'USER',
                'password' => 'password',
                'password_confirmation' => 'password',
            ])
            ->assertRedirect('/admin/users')
            ->assertSessionHas('success');

        $this->assertDatabaseHas('users', [
            'email' => 'baru@example.com',
            'role' => 'USER',
        ]);
    }

    public function test_admin_cannot_demote_or_delete_their_own_account(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->put("/admin/users/{$admin->id}", [
                'name' => $admin->name,
                'email' => $admin->email,
                'role' => 'USER',
            ])
            ->assertSessionHasErrors('role');

        $this->actingAs($admin)
            ->delete("/admin/users/{$admin->id}")
            ->assertSessionHas('error');

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'role' => 'ADMIN_BG',
        ]);
    }
}