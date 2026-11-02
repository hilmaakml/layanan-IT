<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Unit extends Model
{
    protected $table = 'unit';

    protected $fillable = ['nama', 'lokasi'];

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function aset(): HasMany
    {
        return $this->hasMany(Aset::class);
    }

    public function tiket(): HasMany
    {
        return $this->hasMany(Tiket::class);
    }
}
