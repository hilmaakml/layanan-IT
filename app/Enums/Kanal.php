<?php

namespace App\Enums;

enum Kanal: string
{
    case Telepon = 'telepon';
    case WhatsApp = 'whatsapp';
    case Kunjungan = 'kunjungan';
    case Web = 'web';

    public function label(): string
    {
        return match ($this) {
            self::Telepon => 'Telepon',
            self::WhatsApp => 'WhatsApp',
            self::Kunjungan => 'Kunjungan',
            self::Web => 'Web',
        };
    }
}
