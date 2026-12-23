<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class JadwalPemeliharaan extends Model
{
    protected $table = 'jadwal_pemeliharaan';

    protected $fillable = ['aset_id', 'kegiatan', 'interval_hari', 'jatuh_tempo_berikutnya', 'aktif'];

    protected $attributes = ['aktif' => true];

    protected function casts(): array
    {
        return [
            'jatuh_tempo_berikutnya' => 'date:Y-m-d',
            'aktif' => 'boolean',
        ];
    }

    public function aset(): BelongsTo
    {
        return $this->belongsTo(Aset::class);
    }

    public function tiket(): HasMany
    {
        return $this->hasMany(Tiket::class);
    }
}
