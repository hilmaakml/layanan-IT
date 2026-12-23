<?php

namespace App\Actions;

use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TolakPenyelesaian
{
    public function handle(Tiket $tiket, User $user, string $alasan): void
    {
        DB::transaction(function () use ($tiket, $user, $alasan) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Selesai) {
                throw ValidationException::withMessages([
                    'alasan' => 'Laporan ini sudah tidak menunggu konfirmasi. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            $tiket->update([
                'status' => StatusTiket::Diproses,
                'waktu_selesai' => null,
                'batas_konfirmasi' => null,
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Dikembalikan,
                'nilai_lama' => StatusTiket::Selesai->value,
                'nilai_baru' => StatusTiket::Diproses->value,
                'alasan' => $alasan,
                'user_id' => $user->id,
            ]);
        });
    }
}