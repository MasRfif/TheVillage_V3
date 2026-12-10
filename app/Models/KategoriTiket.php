<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class KategoriTiket extends Model
{
    protected $table = 'kategori_tiket';

    protected $fillable = ['nama_kategori'];

    public function tickets(): HasMany
    {
        return $this->hasMany(Tiket::class, 'kategori_tiket_id');
    }
}
