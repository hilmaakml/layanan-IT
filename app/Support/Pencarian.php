<?php

namespace App\Support;

use Closure;
use Illuminate\Database\Eloquent\Builder;

/**
 * Kolom longgar cocok bila hurufnya muncul berurutan: "pn" menemukan "Printer".
 * Teks panjang masuk kolom persis, karena huruf terpisah cocok dengan hampir semua baris.
 */
final class Pencarian
{
    /**
     * @param  list<string>  $longgar  Nama kolom, atau "relasi.kolom".
     * @param  list<string>  $persis
     * @param  (Closure(Builder): mixed)|null  $tambahan  Syarat lain yang juga dihitung cocok.
     */
    public static function terapkan(Builder $query, string $cari, array $longgar, array $persis = [], ?Closure $tambahan = null): void
    {
        $query->where(function (Builder $q) use ($cari, $longgar, $persis, $tambahan) {
            self::cocokPersis($q, $cari, [...$longgar, ...$persis], $tambahan);

            if ($pola = self::polaLonggar($cari)) {
                self::cocok($q, $longgar, $pola);
            }
        });
    }

    /**
     * Baris yang memuat kata cari apa adanya didahulukan dari yang cocok hurufnya saja.
     *
     * @param  list<string>  $kolom
     * @param  (Closure(Builder): mixed)|null  $tambahan
     */
    public static function dahulukanPersis(Builder $query, string $cari, array $kolom, ?Closure $tambahan = null): void
    {
        $model = $query->getModel();
        $persis = $model->newQuery()
            ->select($model->getQualifiedKeyName())
            ->where(fn (Builder $q) => self::cocokPersis($q, $cari, $kolom, $tambahan));

        $query->orderByRaw(
            "CASE WHEN {$model->getQualifiedKeyName()} IN ({$persis->toSql()}) THEN 0 ELSE 1 END",
            $persis->getBindings(),
        );
    }

    private static function cocokPersis(Builder $query, string $cari, array $kolom, ?Closure $tambahan): void
    {
        self::cocok($query, $kolom, "%{$cari}%");

        if ($tambahan) {
            $tambahan($query);
        }
    }

    private static function cocok(Builder $query, array $kolom, string $pola): void
    {
        foreach ($kolom as $k) {
            if (str_contains($k, '.')) {
                [$relasi, $kolomRelasi] = explode('.', $k, 2);
                $query->orWhereHas($relasi, fn (Builder $r) => $r->where($kolomRelasi, 'like', $pola));
            } else {
                $query->orWhere($k, 'like', $pola);
            }
        }
    }

    /** "pn" menjadi "%p%n%". Spasi dan karakter pola LIKE dibuang; null bila tidak ada huruf tersisa. */
    private static function polaLonggar(string $cari): ?string
    {
        $huruf = mb_str_split(preg_replace('/[\s%_\\\\]+/u', '', $cari) ?? '');

        return $huruf === [] ? null : '%'.implode('%', $huruf).'%';
    }
}
