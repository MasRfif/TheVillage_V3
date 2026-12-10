<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ProdukEvent extends Model
{
    protected $table = 'produk_event';

    protected $fillable = [
        'event_id',
        'nama_produk',
        'harga_produk',
        'stok',
        'deskripsi',
        'gambar_produk',
    ];

    protected function casts(): array
    {
        return [
            'harga_produk' => 'decimal:2',
            'stok' => 'integer',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function detailTransaksi(): HasMany
    {
        return $this->hasMany(DetailTransaksi::class, 'produk_id');
    }
}
