<?php

namespace App\Enums;

enum KondisiAset: string
{
    case Baik = 'baik';
    case RusakRingan = 'rusak_ringan';
    case RusakBerat = 'rusak_berat';

    public function label(): string
    {
        return match ($this) {
            self::Baik => 'Baik',
            self::RusakRingan => 'Rusak ringan',
            self::RusakBerat => 'Rusak berat',
        };
    }
}
