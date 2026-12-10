<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class LaporanEvent extends Model
{
    protected $table = 'laporan_event';

    protected $fillable = [
        'event_id',
        'jumlah_peserta',
        'jumlah_tiket_terjual',
        'total_pendapatan',
        'catatan_laporan',
    ];

    protected function casts(): array
    {
        return [
            'jumlah_peserta' => 'integer',
            'jumlah_tiket_terjual' => 'integer',
            'total_pendapatan' => 'decimal:2',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
