<?php

namespace App\Support;

use App\Enums\CaraPenanganan;
use App\Enums\Kanal;
use App\Enums\KejadianRiwayat;
use App\Enums\Prioritas;
use App\Models\RiwayatTiket;
use App\Models\Tiket;
use App\Enums\JenisTiket;
use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;

class RiwayatPetugas
{
    /**
     * Riwayat dikelompokkan per tanggal, untuk kartu Riwayat di detail tiket.
     */
    public static function untuk(Tiket $tiket): array
    {
        return $tiket->riwayat
            ->groupBy(fn (RiwayatTiket $r) => $r->created_at->toDateString())
            ->map(fn ($daftar) => [
                'tanggal' => $daftar->first()->created_at->translatedFormat('l, j F Y'),
                'item' => $daftar->map(fn (RiwayatTiket $r) => static::baris($tiket, $r))->values()->all(),
            ])
            ->values()
            ->all();
    }

    private static function baris(Tiket $tiket, RiwayatTiket $r): array
    {
        $oleh = $r->user?->name ?? 'sistem';

        [$judul, $keterangan] = match ($r->kejadian) {
            KejadianRiwayat::Dibuat => match (true) {
                $tiket->jenis === JenisTiket::Pemeliharaan && $r->user_id === null => ['Dibuat sistem', 'dari jadwal pemeliharaan.'],
                $tiket->jenis === JenisTiket::Pemeliharaan => ['Dicatat', 'oleh '.$oleh.' sebagai pemeliharaan di luar jadwal.'],
                $tiket->kanal === Kanal::Web => ['Laporan masuk', 'lewat web dari '.($tiket->nama_pelapor ?? 'unit').', '.($tiket->unit?->nama ?? '-').'.'],
                default => ['Dicatat', 'oleh '.$oleh.' dari '.static::namaKanal($tiket->kanal).'.'],
            },
            KejadianRiwayat::Diterima => ['Diterima', 'oleh '.$oleh.'. Cara penanganan '.static::labelCara($r->nilai_baru).'.'],
            KejadianRiwayat::PrioritasDiubah => ['Prioritas diubah', 'dari '.static::labelPrioritas($r->nilai_lama).' menjadi '.static::labelPrioritas($r->nilai_baru).'.'],
            KejadianRiwayat::PenangananDiubah => ['Cara penanganan diubah', 'dari '.static::labelCara($r->nilai_lama).' menjadi '.static::labelCara($r->nilai_baru).'.'],
            KejadianRiwayat::KategoriDikoreksi => ['Kategori dikoreksi', 'dari '.$r->nilai_lama.' menjadi '.$r->nilai_baru.'.'],
            KejadianRiwayat::Dialihkan => ['Dialihkan', 'dari '.$r->nilai_lama.' ke '.$r->nilai_baru.'.'],
            KejadianRiwayat::MenungguSukuCadang => ['Menunggu suku cadang', 'ditandai '.$oleh.'. Waktu tunggu tidak dihitung untuk SLA.'],
            KejadianRiwayat::SukuCadangTersedia => ['Suku cadang tersedia', 'ditandai '.$oleh.static::lamaMenunggu($r).'. Pengerjaan dilanjutkan.'],
            KejadianRiwayat::Diselesaikan => ['Diselesaikan', 'oleh '.$oleh.'. Menunggu konfirmasi unit.'],
            KejadianRiwayat::Dikembalikan => ['Dikembalikan unit', 'Unit menyatakan masalah belum teratasi.'],
            KejadianRiwayat::Ditutup => match ($r->nilai_baru) {
                'otomatis' => ['Ditutup otomatis', 'karena unit tidak mengonfirmasi dalam batas waktu.'],
                'petugas' => ['Ditutup', 'oleh petugas. Tiket pemeliharaan tidak memerlukan konfirmasi unit.'],
                'mandiri' => ['Selesai mandiri', 'oleh unit dengan saran awal, tanpa bantuan petugas.'],
                default => ['Ditutup', 'setelah dikonfirmasi unit.'],
            },
        };

        return [
            'id' => $r->id,
            'jam' => $r->created_at->format('H.i'),
            'judul' => $judul,
            'keterangan' => $keterangan,
            'alasan' => $r->alasan,
        ];
    }

    private static function lamaMenunggu(RiwayatTiket $r): string
    {
        if (! $r->nilai_lama) {
            return '';
        }

        return ', setelah menunggu '.Carbon::parse($r->nilai_lama)->diffForHumans($r->created_at, CarbonInterface::DIFF_ABSOLUTE);
    }

    private static function namaKanal(?Kanal $kanal): string
    {
        return match ($kanal) {
            Kanal::WhatsApp => 'WhatsApp',
            null => 'kanal lain',
            default => mb_strtolower($kanal->label()),
        };
    }

    private static function labelCara(?string $nilai): string
    {
        [$cara, $tanggal] = array_pad(explode('|', (string) $nilai, 2), 2, null);
        $label = CaraPenanganan::tryFrom((string) $cara)?->label() ?? '-';

        return $tanggal ? $label.' ('.Carbon::parse($tanggal)->translatedFormat('l, j M').')' : $label;
    }

    private static function labelPrioritas(?string $nilai): string
    {
        return Prioritas::tryFrom((string) $nilai)?->label() ?? '-';
    }
}