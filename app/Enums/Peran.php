<?php

namespace App\Enums;

enum Peran: string
{
    case Petugas = 'petugas';
    case Unit = 'unit';

    public function label(): string
    {
        return match ($this) {
            self::Petugas => 'Petugas TI',
            self::Unit => 'Unit',
        };
    }
}
