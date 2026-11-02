<?php

namespace App\Models;

use App\Enums\KondisiAset;
use App\Enums\StatusAset;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Aset extends Model
{
    protected $table = 'aset';

    protected $fillable = [
        'kode_inventaris', 'nama', 'kategori', 'merek_tipe', 'nomor_seri',
        'unit_id', 'lokasi', 'kondisi', 'status', 'tanggal_perolehan', 'keterangan',
    ];

    protected $attributes = ['kondisi' => 'baik', 'status' => 'dipakai'];

    protected function casts(): array
    {
        return [
            'kondisi' => KondisiAset::class,
            'status' => StatusAset::class,
            'tanggal_perolehan' => 'date:Y-m-d',
        ];
    }

    public function unit(): BelongsTo
    {
        return $this->belongsTo(Unit::class);
    }

    public function tiket(): HasMany
    {
        return $this->hasMany(Tiket::class);
    }

    public function jadwalPemeliharaan(): HasMany
    {
        return $this->hasMany(JadwalPemeliharaan::class);
    }
}
