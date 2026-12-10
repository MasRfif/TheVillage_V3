<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payment extends Model
{
    protected $fillable = [
        'transaksi_id',
        'payment_method_id',
        'tanggal_payment',
        'jumlah_bayar',
        'status_payment',
        'bukti_bayar',
        'kode_pembayaran',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_payment' => 'datetime',
            'jumlah_bayar' => 'decimal:2',
        ];
    }

    public function transaksi(): BelongsTo
    {
        return $this->belongsTo(Transaksi::class);
    }

    public function paymentMethod(): BelongsTo
    {
        return $this->belongsTo(PaymentMethod::class);
    }

    public function walletTransactions(): HasMany
    {
        return $this->hasMany(WalletTransaction::class);
    }
}
