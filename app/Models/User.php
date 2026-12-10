<?php

namespace App\Models;

use App\Enums\UserRole;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'role',
        'password',
        'id_desa',
        'alamat',
        'rt',
        'rw',
        'avatar',
    ];

    protected $appends = [
        'avatar_url',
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

    protected function avatarUrl(): Attribute
    {
        return Attribute::get(
            fn (): ?string => $this->avatar ? asset('storage/' . ltrim($this->avatar, '/')) : null
        );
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

    public function desa(): BelongsTo
    {
        return $this->belongsTo(Desa::class, 'id_desa');
    }

    public function phones(): HasMany
    {
        return $this->hasMany(UserPhone::class);
    }

    public function organizerProfile(): HasOne
    {
        return $this->hasOne(OrganizerProfile::class);
    }

    public function eventOrganizers(): HasMany
    {
        return $this->hasMany(EventOrganizer::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaksi::class);
    }

    public function tiketUsers(): HasMany
    {
        return $this->hasMany(TiketUser::class);
    }

    public function dompet(): HasOne
    {
        return $this->hasOne(Dompet::class);
    }

    public function faqs(): HasMany
    {
        return $this->hasMany(Faq::class);
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(Feedback::class);
    }

    public function ratings(): HasMany
    {
        return $this->hasMany(Rating::class);
    }
}
