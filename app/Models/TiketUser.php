<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TiketUser extends Model
{
    protected $table = 'tiket_user';

    protected $fillable = [
        'user_id',
        'tiket_id',
        'transaksi_id',
        'kode_tiket',
        'qr_code',
        'status_tiket',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function tiket(): BelongsTo
    {
        return $this->belongsTo(Tiket::class);
    }

    public function transaksi(): BelongsTo
    {
        return $this->belongsTo(Transaksi::class);
    }
}
