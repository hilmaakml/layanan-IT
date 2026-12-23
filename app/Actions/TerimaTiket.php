<?php

namespace App\Actions;

use App\Enums\CaraPenanganan;
use App\Enums\KejadianRiwayat;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class TerimaTiket
{
    public function handle(Tiket $tiket, User $petugas, array $data): void
    {
        DB::transaction(function () use ($tiket, $petugas, $data) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Baru) {
                throw ValidationException::withMessages([
                    'cara_penanganan' => 'Tiket ini sudah diterima petugas lain. Muat ulang halaman untuk melihat penanggung jawabnya.',
                ]);
            }

            $cara = CaraPenanganan::from($data['cara_penanganan']);
            $dijadwalkan = $cara === CaraPenanganan::HariBerikutnya;
            $prioritasLama = $tiket->prioritas;
            $prioritasBaru = ! empty($data['prioritas']) ? Prioritas::from($data['prioritas']) : $prioritasLama;

            $tiket->update([
                'status' => StatusTiket::Diproses,
                'penanggung_jawab_id' => $petugas->id,
                'waktu_diterima' => now(),
                'cara_penanganan' => $cara,
                'tanggal_jadwal' => $dijadwalkan ? $data['tanggal_jadwal'] : null,
                'prioritas' => $prioritasBaru,
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Diterima,
                'nilai_lama' => StatusTiket::Baru->value,
                'nilai_baru' => $cara->value,
                'alasan' => $dijadwalkan ? ($data['alasan_jadwal'] ?? null) : null,
                'user_id' => $petugas->id,
            ]);

            if ($prioritasBaru !== $prioritasLama) {
                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::PrioritasDiubah,
                    'nilai_lama' => $prioritasLama->value,
                    'nilai_baru' => $prioritasBaru->value,
                    'alasan' => $data['alasan_prioritas'] ?? null,
                    'user_id' => $petugas->id,
                ]);
            }
        });
    }
}