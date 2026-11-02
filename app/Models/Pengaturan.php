<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Enums\Prioritas;

class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $fillable = ['kunci', 'nilai'];

    public static function nilai(string $kunci, mixed $bawaan = null): mixed
    {
        return static::where('kunci', $kunci)->value('nilai')
            ?? $bawaan
            ?? config("layanan.pengaturan_bawaan.{$kunci}");
    }

    public static function simpan(array $daftar): void
    {
        foreach ($daftar as $kunci => $isi) {
            static::updateOrCreate(
                ['kunci' => $kunci],
                ['nilai' => is_bool($isi) ? ($isi ? '1' : '0') : (string) $isi],
            );
        }
    }

    public static function perkiraan(): array
    {
        return collect(Prioritas::cases())
            ->mapWithKeys(fn (Prioritas $p) => [$p->value => (string) static::nilai('perkiraan_'.$p->value)])
            ->all();
    }
}
