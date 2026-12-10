<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Desa extends Model
{
    protected $table = 'desa';

    protected $fillable = ['nama_desa', 'kecamatan', 'kabupaten', 'provinsi', 'alamat_desa'];

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'id_desa');
    }

    public function events(): HasMany
    {
        return $this->hasMany(Event::class);
    }
}
