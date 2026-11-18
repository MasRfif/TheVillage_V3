<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'role',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $attributes = [
        'role' => 'USER',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'role' => UserRole::class,
        ];
    }

    public function isAdmin(): bool
    {
        return in_array($this->role, [UserRole::AdminBg, UserRole::AdminSystem], true);
    }

    public function hasRole(UserRole|string ...$roles): bool
    {
        foreach ($roles as $role) {
            if ($role instanceof UserRole && $this->role === $role) {
                return true;
            }

            if (is_string($role)) {
                $normalized = strtoupper(trim($role));

                // Jika route memanggil role:admin, izinkan ADMIN_BG & ADMIN_SYSTEM
                if ($normalized === 'ADMIN' && $this->isAdmin()) {
                    return true;
                }

                $target = UserRole::tryFrom($normalized);
                if ($target !== null && $this->role === $target) {
                    return true;
                }
            }
        }

        return false;
    }
}