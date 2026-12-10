<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WalletTransaction extends Model
{
    protected $fillable = ['dompet_id', 'payment_id', 'tipe_transaksi', 'jumlah', 'keterangan'];

    protected function casts(): array
    {
        return ['jumlah' => 'decimal:2'];
    }

    public function dompet(): BelongsTo
    {
        return $this->belongsTo(Dompet::class);
    }

    public function payment(): BelongsTo
    {
        return $this->belongsTo(Payment::class);
    }
}
