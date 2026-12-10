<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Event extends Model
{
    protected $fillable = [
        'desa_id',
        'category_id',
        'lokasi_id',
        'nama_event',
        'deskripsi',
        'tanggal_mulai',
        'tanggal_selesai',
        'jenis_event',
        'status_event',
        'visibility_type',
        'target_rt',
        'target_rw',
        'max_peserta',
    ];

    protected function casts(): array
    {
        return [
            'tanggal_mulai' => 'datetime',
            'tanggal_selesai' => 'datetime',
            'max_peserta' => 'integer',
        ];
    }

    public function desa(): BelongsTo
    {
        return $this->belongsTo(Desa::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(EventCategory::class, 'category_id');
    }

    public function lokasi(): BelongsTo
    {
        return $this->belongsTo(LokasiPin::class, 'lokasi_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(EventImage::class);
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(EventVerification::class);
    }

    public function cctv(): HasMany
    {
        return $this->hasMany(Cctv::class);
    }

    public function statistik(): HasOne
    {
        return $this->hasOne(Statistik::class);
    }

    public function laporan(): HasOne
    {
        return $this->hasOne(LaporanEvent::class);
    }

    public function organizers(): HasMany
    {
        return $this->hasMany(EventOrganizer::class);
    }

    public function tickets(): HasMany
    {
        return $this->hasMany(Tiket::class);
    }

    public function produk(): HasMany
    {
        return $this->hasMany(ProdukEvent::class);
    }

    public function feedback(): HasMany
    {
        return $this->hasMany(Feedback::class);
    }

    public function ratings(): HasMany
    {
        return $this->hasMany(Rating::class);
    }
}
