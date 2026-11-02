<?php

namespace App\Enums;

enum CaraDitutup: string
{
    case Dikonfirmasi = 'dikonfirmasi';
    case Otomatis = 'otomatis';
    case Mandiri = 'mandiri';

    public function label(): string
    {
        return match ($this) {
            self::Dikonfirmasi => 'Dikonfirmasi unit',
            self::Otomatis => 'Ditutup otomatis',
            self::Mandiri => 'Selesai mandiri oleh unit',
        };
    }
}
