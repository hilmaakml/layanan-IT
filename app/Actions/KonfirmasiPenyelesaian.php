<?php

namespace App\Actions;

use App\Enums\CaraDitutup;
use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class KonfirmasiPenyelesaian
{
    public function handle(Tiket $tiket, User $user): void
    {
        DB::transaction(function () use ($tiket, $user) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Selesai) {
                throw ValidationException::withMessages([
                    'konfirmasi' => 'Laporan ini sudah tidak menunggu konfirmasi. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            $tiket->update([
                'status' => StatusTiket::Ditutup,
                'cara_ditutup' => CaraDitutup::Dikonfirmasi,
                'waktu_ditutup' => now(),
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Ditutup,
                'nilai_lama' => StatusTiket::Selesai->value,
                'nilai_baru' => CaraDitutup::Dikonfirmasi->value,
                'user_id' => $user->id,
            ]);
        });
    }
}