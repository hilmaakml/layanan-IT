<?php

namespace App\Actions;

use App\Enums\JenisTiket;
use App\Enums\KejadianRiwayat;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\JenisKeluhan;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

class CatatTiketPetugas
{
    public function __construct(
        private BuatNomorTiket $buatNomor,
        private SimpanLampiran $simpanLampiran,
    ) {}

    public function handle(User $petugas, array $data, ?UploadedFile $lampiran = null): Tiket
    {
        $tiket = DB::transaction(function () use ($petugas, $data) {
            $jenis = ! empty($data['jenis_keluhan_id']) ? JenisKeluhan::find($data['jenis_keluhan_id']) : null;
            $bawaan = $jenis?->prioritas_bawaan ?? Prioritas::Normal;
            $prioritas = ! empty($data['prioritas']) ? Prioritas::from($data['prioritas']) : $bawaan;

            $tiket = Tiket::create([
                'nomor' => $this->buatNomor->handle(),
                'jenis' => JenisTiket::Perbaikan,
                'unit_id' => $data['unit_id'],
                'nama_pelapor' => $data['nama_pelapor'] ?? null,
                'dibuat_oleh_id' => $petugas->id,
                'kanal' => $data['kanal'],
                'kategori_id' => $data['kategori_id'],
                'jenis_keluhan_id' => $jenis?->id,
                'deskripsi' => $data['deskripsi'],
                'aset_id' => $data['aset_id'] ?? null,
                'prioritas' => $prioritas,
                'status' => StatusTiket::Baru,
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Dibuat,
                'user_id' => $petugas->id,
            ]);

            if ($prioritas !== $bawaan) {
                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::PrioritasDiubah,
                    'nilai_lama' => $bawaan->value,
                    'nilai_baru' => $prioritas->value,
                    'alasan' => $data['alasan_prioritas'] ?? null,
                    'user_id' => $petugas->id,
                ]);
            }

            return $tiket;
        });

        if ($lampiran) {
            $this->simpanLampiran->handle($tiket, $lampiran, $petugas);
        }

        return $tiket;
    }
}