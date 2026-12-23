<?php

namespace App\Enums;

enum CaraPenanganan: string
{
    case Langsung = 'langsung';
    case HariBerikutnya = 'hari_berikutnya';
    case Remote = 'remote';

    public function label(): string
    {
        return match ($this) {
            self::Langsung => 'Langsung',
            self::HariBerikutnya => 'Hari berikutnya',
            self::Remote => 'Remote',
        };
    }
}
