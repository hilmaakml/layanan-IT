<?php

namespace App\Enums;

enum StatusAset: string
{
    case Dipakai = 'dipakai';
    case Cadangan = 'cadangan';
    case DalamPerbaikan = 'dalam_perbaikan';
    case TidakDipakai = 'tidak_dipakai';

    public function label(): string
    {
        return match ($this) {
            self::Dipakai => 'Dipakai',
            self::Cadangan => 'Cadangan',
            self::DalamPerbaikan => 'Dalam perbaikan',
            self::TidakDipakai => 'Tidak dipakai',
        };
    }
}
