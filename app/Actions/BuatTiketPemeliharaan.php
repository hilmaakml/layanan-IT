<?php

namespace App\Actions;

use App\Enums\JenisTiket;
use App\Enums\KejadianRiwayat;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\JadwalPemeliharaan;
use App\Models\Tiket;
use Illuminate\Support\Facades\DB;

class BuatTiketPemeliharaan
{
    public function __construct(private BuatNomorTiket $buatNomor) {}

    /**
     * Membuat tiket untuk jadwal aktif yang sudah jatuh tempo dan belum punya tiket terbuka.
     * Mengembalikan jumlah tiket yang dibuat.
     */
    public function handle(): int
    {
        $jumlah = 0;

        $daftarId = JadwalPemeliharaan::query()
            ->where('aktif', true)
            ->whereDate('jatuh_tempo_berikutnya', '<=', today())
            ->orderBy('jatuh_tempo_berikutnya')
            ->pluck('id');

        foreach ($daftarId as $id) {
            DB::transaction(function () use ($id, &$jumlah) {
                $jadwal = JadwalPemeliharaan::whereKey($id)->lockForUpdate()->with('aset:id,unit_id')->first();

                if (! $jadwal || ! $jadwal->aktif || $jadwal->jatuh_tempo_berikutnya->isAfter(today())) {
                    return;
                }

                if ($jadwal->tiket()->where('status', '!=', StatusTiket::Ditutup)->exists()) {
                    return;
                }

                $tiket = Tiket::create([
                    'nomor' => $this->buatNomor->handle(),
                    'jenis' => JenisTiket::Pemeliharaan,
                    'unit_id' => $jadwal->aset?->unit_id,
                    'aset_id' => $jadwal->aset_id,
                    'jadwal_pemeliharaan_id' => $jadwal->id,
                    'deskripsi' => $jadwal->kegiatan,
                    'prioritas' => Prioritas::Normal,
                    'status' => StatusTiket::Baru,
                ]);

                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::Dibuat,
                    'user_id' => null,
                ]);

                $jumlah++;
            });
        }

        return $jumlah;
    }
}