<?php

namespace App\Actions;

use App\Enums\CaraPenanganan;
use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UbahPenanganan
{
    public function handle(Tiket $tiket, User $oleh, array $data): void
    {
        DB::transaction(function () use ($tiket, $oleh, $data) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Diproses) {
                throw ValidationException::withMessages([
                    'cara_penanganan' => 'Tiket ini sudah tidak berstatus Diproses. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            $cara = CaraPenanganan::from($data['cara_penanganan']);
            $tanggal = $cara === CaraPenanganan::HariBerikutnya ? $data['tanggal_jadwal'] : null;

            $kodeLama = static::kode($tiket->cara_penanganan, $tiket->tanggal_jadwal?->toDateString());
            $kodeBaru = static::kode($cara, $tanggal);

            if ($kodeLama === $kodeBaru) {
                throw ValidationException::withMessages([
                    'cara_penanganan' => 'Cara penanganan dan jadwalnya masih sama dengan sebelumnya.',
                ]);
            }

            $tiket->update([
                'cara_penanganan' => $cara,
                'tanggal_jadwal' => $tanggal,
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::PenangananDiubah,
                'nilai_lama' => $kodeLama,
                'nilai_baru' => $kodeBaru,
                'alasan' => $data['alasan'],
                'user_id' => $oleh->id,
            ]);
        });
    }

    private static function kode(?CaraPenanganan $cara, ?string $tanggal): string
    {
        return ($cara?->value ?? '-').($tanggal ? '|'.$tanggal : '');
    }
}