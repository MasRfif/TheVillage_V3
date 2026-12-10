<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class OrganizerProfile extends Model
{
    protected $fillable = [
        'user_id',
        'nama_bank',
        'no_rekening',
        'nama_pemilik_rekening',
        'status_profile',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
