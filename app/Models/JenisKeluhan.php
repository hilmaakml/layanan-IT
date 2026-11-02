<?php

namespace App\Models;

use App\Enums\Prioritas;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class JenisKeluhan extends Model
{
    protected $table = 'jenis_keluhan';

    protected $fillable = ['kategori_id', 'nama', 'prioritas_bawaan', 'saran_pelapor', 'aktif'];

    protected $attributes = ['prioritas_bawaan' => 'normal', 'aktif' => true];

    protected function casts(): array
    {
        return [
            'prioritas_bawaan' => Prioritas::class,
            'aktif' => 'boolean',
        ];
    }

    public function kategori(): BelongsTo
    {
        return $this->belongsTo(Kategori::class);
    }
}
