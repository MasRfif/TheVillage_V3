<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class LokasiPin extends Model
{
    protected $table = 'lokasi_pin';

    protected $fillable = [
        'nama_tempat',
        'latitude',
        'longitude',
        'alamat',
        'icon',
        'map_popup_title',
        'map_popup_desc',
    ];

    public function events(): HasMany
    {
        return $this->hasMany(Event::class, 'lokasi_id');
    }
}
