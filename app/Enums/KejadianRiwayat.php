<?php

namespace App\Enums;

enum KejadianRiwayat: string
{
    case Dibuat = 'dibuat';
    case Diterima = 'diterima';
    case PrioritasDiubah = 'prioritas_diubah';
    case PenangananDiubah = 'penanganan_diubah';
    case KategoriDikoreksi = 'kategori_dikoreksi';
    case Dialihkan = 'dialihkan';
    case MenungguSukuCadang = 'menunggu_suku_cadang';
    case SukuCadangTersedia = 'suku_cadang_tersedia';
    case Diselesaikan = 'diselesaikan';
    case Dikembalikan = 'dikembalikan';
    case Ditutup = 'ditutup';

    public function label(): string
    {
        return match ($this) {
            self::Dibuat => 'Tiket dicatat',
            self::Diterima => 'Diterima',
            self::PrioritasDiubah => 'Prioritas diubah',
            self::PenangananDiubah => 'Cara penanganan diubah',
            self::KategoriDikoreksi => 'Kategori dikoreksi',
            self::Dialihkan => 'Dialihkan',
            self::MenungguSukuCadang => 'Menunggu suku cadang',
            self::SukuCadangTersedia => 'Suku cadang tersedia',
            self::Diselesaikan => 'Diselesaikan',
            self::Dikembalikan => 'Dikembalikan unit',
            self::Ditutup => 'Ditutup',
        };
    }
}
