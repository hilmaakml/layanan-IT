<?php

namespace App\Models;

use App\Enums\KejadianRiwayat;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiwayatTiket extends Model
{
    protected $table = 'riwayat_tiket';

    const UPDATED_AT = null;

    protected $fillable = ['tiket_id', 'kejadian', 'nilai_lama', 'nilai_baru', 'alasan', 'user_id'];

    protected function casts(): array
    {
        return [
            'kejadian' => KejadianRiwayat::class,
        ];
    }

    public function tiket(): BelongsTo
    {
        return $this->belongsTo(Tiket::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
