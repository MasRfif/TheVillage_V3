<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class EventOrganizer extends Model
{
    protected $fillable = [
        'user_id',
        'event_id',
        'role_event',
        'status_member',
        'invitation_token',
        'invited_by',
        'invited_at',
        'accepted_at',
    ];

    protected function casts(): array
    {
        return [
            'invited_at' => 'datetime',
            'accepted_at' => 'datetime',
        ];
    }

    public static function roleLabel(string $role): string
    {
        return match ($role) {
            'PENYELENGGARA' => 'Pemilik Event',
            'PAYMENT_ADMIN' => 'Bagian Keuangan',
            'TRAFFIC_ADMIN' => 'Sekretaris',
            'TICKET_ADMIN' => 'Admin Tiket',
            'CONTENT_ADMIN' => 'Admin Konten',
            'VIEWER' => 'Pengamat',
            default => $role,
        };
    }

    public static function roleDescription(string $role): string
    {
        return match ($role) {
            'PENYELENGGARA' => 'Akses penuh ke seluruh data acara, keuangan, statistik pengunjung, tiket, dan manajemen staf.',
            'PAYMENT_ADMIN' => 'Hanya melihat keuangan masuk, daftar pembayaran, dan statistik pendapatan acara.',
            'TRAFFIC_ADMIN' => 'Melihat jumlah peserta masuk, jumlah kunjungan halaman event, tiket, serta mengatur staf lainnya.',
            'TICKET_ADMIN' => 'Memantau daftar tiket dan jumlah peserta acara.',
            'CONTENT_ADMIN' => 'Membantu memantau informasi dan materi acara.',
            'VIEWER' => 'Melihat ringkasan dasar acara tanpa hak ubah.',
            default => 'Anggota tim acara.',
        };
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }
}
