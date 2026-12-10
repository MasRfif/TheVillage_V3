<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PaymentMethod extends Model
{
    protected $fillable = ['nama_metode', 'tipe_metode', 'status_metode'];

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
