<?php

namespace App\Actions;

use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Menandai tiket sedang menunggu suku cadang, atau mengakhiri penantian itu.
 * Selama menunggu, waktu tidak dihitung untuk SLA penyelesaian.
 */
class TandaiSukuCadang
{
    public function mulai(Tiket $tiket, User $oleh, string $keterangan): void
    {
        DB::transaction(function () use ($tiket, $oleh, $keterangan) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Diproses) {
                throw ValidationException::withMessages([
                    'keterangan' => 'Tiket ini sudah tidak berstatus Diproses. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            if ($tiket->menunggu_suku_cadang_sejak) {
                throw ValidationException::withMessages([
                    'keterangan' => 'Tiket ini sudah ditandai menunggu suku cadang.',
                ]);
            }

            $tiket->update(['menunggu_suku_cadang_sejak' => now()]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::MenungguSukuCadang,
                'alasan' => $keterangan,
                'user_id' => $oleh->id,
            ]);
        });
    }

    public function selesai(Tiket $tiket, User $oleh): void
    {
        DB::transaction(function () use ($tiket, $oleh) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if (! $tiket->menunggu_suku_cadang_sejak) {
                throw ValidationException::withMessages([
                    'suku_cadang' => 'Tiket ini tidak sedang menunggu suku cadang. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            static::akhiri($tiket, $oleh);
        });
    }

    /**
     * Dipakai juga saat tiket diselesaikan tanpa menekan "Suku cadang sudah ada" lebih dulu.
     * Pemanggil wajib sudah mengunci baris tiket.
     */
    public static function akhiri(Tiket $tiket, User $oleh, ?string $alasan = null): void
    {
        $sejak = $tiket->menunggu_suku_cadang_sejak;

        $tiket->update(['menunggu_suku_cadang_sejak' => null]);

        $tiket->riwayat()->create([
            'kejadian' => KejadianRiwayat::SukuCadangTersedia,
            'nilai_lama' => $sejak?->toDateTimeString(),
            'alasan' => $alasan,
            'user_id' => $oleh->id,
        ]);
    }
}
