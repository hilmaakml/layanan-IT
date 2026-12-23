<?php

namespace App\Enums;

enum Prioritas: string
{
    case Darurat = 'darurat';
    case Tinggi = 'tinggi';
    case Normal = 'normal';
    case Rendah = 'rendah';

    public function label(): string
    {
        return match ($this) {
            self::Darurat => 'Darurat',
            self::Tinggi => 'Tinggi',
            self::Normal => 'Normal',
            self::Rendah => 'Rendah',
        };
    }

    public function urutan(): int
    {
        return match ($this) {
            self::Darurat => 1,
            self::Tinggi => 2,
            self::Normal => 3,
            self::Rendah => 4,
        };
    }
}
