<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class EventCategory extends Model
{
    protected $fillable = ['nama_category', 'deskripsi_category'];

    public function events(): HasMany
    {
        return $this->hasMany(Event::class, 'category_id');
    }
}
