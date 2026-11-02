<?php

namespace App\Support;

use App\Models\HariLibur;
use App\Models\Pengaturan;
use Carbon\CarbonInterface;

class HariKerja
{
    public static function adalahHariKerja(CarbonInterface $tanggal): bool
    {
        if ($tanggal->isSunday()) {
            return false;
        }

        if ($tanggal->isSaturday() && ! (bool) Pengaturan::nilai('sabtu_hari_kerja')) {
            return false;
        }

        return ! HariLibur::whereDate('tanggal', $tanggal->toDateString())->exists();
    }

    public static function dalamJamKerja(CarbonInterface $waktu): bool
    {
        if (! static::adalahHariKerja($waktu)) {
            return false;
        }

        $jam = $waktu->format('H:i');

        return $jam >= (string) Pengaturan::nilai('jam_kerja_mulai')
            && $jam < (string) Pengaturan::nilai('jam_kerja_selesai');
    }
}