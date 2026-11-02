<?php

namespace App\Models;

use App\Enums\CaraPenanganan;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Penanganan extends Model
{
    protected $table = 'penanganan';

    protected $fillable = ['tiket_id', 'penyebab', 'tindakan', 'catatan_teknis', 'cara_penanganan_aktual'];

    protected function casts(): array
    {
        return [
            'cara_penanganan_aktual' => CaraPenanganan::class,
        ];
    }

    public function tiket(): BelongsTo
    {
        return $this->belongsTo(Tiket::class);
    }
}
