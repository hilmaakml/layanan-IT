<?php

namespace App\Support;

use BackedEnum;
use Illuminate\Http\Request;

/** Urutan tabel dari URL: `urut` nama kolom, `arah` naik atau turun. */
final class Urutan
{
    private function __construct(
        public readonly string $kolom,
        public readonly string $arah,
    ) {}

    /**
     * Kolom di luar daftar dianggap tidak ada, sehingga halaman memakai urutan bawaannya.
     *
     * @param  list<string>  $kolomSah
     */
    public static function dari(Request $request, array $kolomSah): self
    {
        $kolom = $request->query('urut');

        return new self(
            in_array($kolom, $kolomSah, true) ? $kolom : '',
            $request->query('arah') === 'turun' ? 'turun' : 'naik',
        );
    }

    public function aktif(): bool
    {
        return $this->kolom !== '';
    }

    /** @return 'asc'|'desc' */
    public function sql(): string
    {
        return $this->arah === 'turun' ? 'desc' : 'asc';
    }

    /**
     * Mengurutkan enum menurut urutan yang diberikan, bukan abjad.
     *
     * @param  list<BackedEnum>  $urutan
     */
    public static function menurutEnum(string $kolom, array $urutan): string
    {
        $cabang = collect($urutan)
            ->map(fn (BackedEnum $nilai, int $i) => "WHEN '{$nilai->value}' THEN {$i}")
            ->implode(' ');

        return "CASE {$kolom} {$cabang} ELSE ".count($urutan).' END';
    }
}
