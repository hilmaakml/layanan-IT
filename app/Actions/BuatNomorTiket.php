<?php

namespace App\Actions;

use Illuminate\Support\Facades\DB;

class BuatNomorTiket
{
    /**
     * Wajib dipanggil di dalam DB::transaction(), supaya kunci baris bertahan
     * sampai tiket selesai disimpan.
     */
    public function handle(): string
    {
        $tahun = (int) now()->year;

        DB::table('penomoran_tiket')->insertOrIgnore([
            'tahun' => $tahun,
            'nomor_terakhir' => 0,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        $baris = DB::table('penomoran_tiket')
            ->where('tahun', $tahun)
            ->lockForUpdate()
            ->first();

        $nomor = $baris->nomor_terakhir + 1;

        DB::table('penomoran_tiket')
            ->where('tahun', $tahun)
            ->update(['nomor_terakhir' => $nomor, 'updated_at' => now()]);

        return sprintf('TK-%d-%04d', $tahun, $nomor);
    }
}