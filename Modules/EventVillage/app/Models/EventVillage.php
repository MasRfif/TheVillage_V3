<?php

namespace Modules\EventVillage\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\EventVillage\Database\Factories\EventVillageFactory;

class EventVillage extends Model
{
    use HasFactory;

    protected $table = 'event_villages';

    protected $fillable = [
        'nama_event',
        'kategori',
        'tanggal_event',
        'lokasi',
        'harga_tiket',
        'berkas',
        'nama_berkas',
    ];

    protected $appends = [
        'berkas_url',
    ];

    protected function berkasUrl(): Attribute
    {
        return Attribute::get(
            fn (): ?string => $this->berkas ? asset('storage/' . $this->berkas) : null
        );
    }

    protected static function newFactory(): EventVillageFactory
    {
        return EventVillageFactory::new();
    }
}
