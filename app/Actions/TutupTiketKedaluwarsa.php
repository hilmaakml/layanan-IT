<?php

namespace App\Actions;

use App\Enums\CaraDitutup;
use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use Illuminate\Support\Facades\DB;

class TutupTiketKedaluwarsa
{
    /**
     * Menutup tiket Selesai yang sudah melewati batas konfirmasi.
     * Mengembalikan jumlah tiket yang ditutup.
     */
    public function handle(): int
    {
        $jumlah = 0;

        $daftarId = Tiket::query()
            ->where('status', StatusTiket::Selesai)
            ->where('batas_konfirmasi', '<=', now())
            ->orderBy('id')
            ->pluck('id');

        foreach ($daftarId as $id) {
            DB::transaction(function () use ($id, &$jumlah) {
                $tiket = Tiket::whereKey($id)->lockForUpdate()->first();

                if (! $tiket
                    || $tiket->status !== StatusTiket::Selesai
                    || ! $tiket->batas_konfirmasi
                    || $tiket->batas_konfirmasi->isFuture()) {
                    return;
                }

                $tiket->update([
                    'status' => StatusTiket::Ditutup,
                    'cara_ditutup' => CaraDitutup::Otomatis,
                    'waktu_ditutup' => now(),
                ]);

                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::Ditutup,
                    'nilai_lama' => StatusTiket::Selesai->value,
                    'nilai_baru' => CaraDitutup::Otomatis->value,
                    'user_id' => null,
                ]);

                $jumlah++;
            });
        }

        return $jumlah;
    }
}