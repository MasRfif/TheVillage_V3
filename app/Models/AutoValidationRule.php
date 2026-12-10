<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AutoValidationRule extends Model
{
    protected $fillable = [
        'nama_rule',
        'kategori_aman',
        'max_peserta',
        'wajib_lokasi_valid',
        'status_rule',
    ];

    protected function casts(): array
    {
        return [
            'kategori_aman' => 'boolean',
            'max_peserta' => 'integer',
            'wajib_lokasi_valid' => 'boolean',
        ];
    }

    public function verifications(): HasMany
    {
        return $this->hasMany(EventVerification::class, 'rule_id');
    }
}
