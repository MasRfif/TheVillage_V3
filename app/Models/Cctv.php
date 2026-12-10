<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Cctv extends Model
{
    protected $table = 'cctv';

    protected $fillable = ['event_id', 'url_stream', 'lokasi_cctv'];

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }
}
