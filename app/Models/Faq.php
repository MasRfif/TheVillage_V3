<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Faq extends Model
{
    protected $table = 'faq';

    protected $fillable = ['user_id', 'pertanyaan', 'jawaban'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
