<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Tiket extends Model
{
    protected $table = 'tiket';

    protected $fillable = [
        'event_id',
        'kategori_tiket_id',
        'nama_tiket',
        'harga_tiket',
        'jenis_tiket',
        'qty',
        'tanggal_exp',
    ];

    protected function casts(): array
    {
        return [
            'harga_tiket' => 'decimal:2',
            'tanggal_exp' => 'datetime',
        ];
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(KategoriTiket::class, 'kategori_tiket_id');
    }

    public function detailTransaksi(): HasMany
    {
        return $this->hasMany(DetailTransaksi::class);
    }

    public function tiketUsers(): HasMany
    {
        return $this->hasMany(TiketUser::class);
    }
}
