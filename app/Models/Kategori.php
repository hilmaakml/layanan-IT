<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Kategori extends Model
{
    protected $table = 'kategori';

    protected $fillable = ['nama_petugas', 'nama_unit', 'urutan', 'aktif'];

    protected $attributes = ['urutan' => 0, 'aktif' => true];

    protected function casts(): array
    {
        return [
            'aktif' => 'boolean',
        ];
    }

    public function jenisKeluhan(): HasMany
    {
        return $this->hasMany(JenisKeluhan::class);
    }
}
