<?php

namespace App\Actions;

use App\Enums\CaraDitutup;
use App\Enums\JenisTiket;
use App\Enums\KejadianRiwayat;
use App\Enums\Kanal;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\JenisKeluhan;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\UploadedFile;

class KirimLaporanUnit
{
    public function __construct(
        private BuatNomorTiket $buatNomor,
        private SimpanLampiran $simpanLampiran,
    ) {}

    public function handle(User $user, array $data, ?UploadedFile $lampiran = null): Tiket
    {
        $tiket = DB::transaction(function () use ($user, $data) {
            $jenis = isset($data['jenis_keluhan_id']) ? JenisKeluhan::find($data['jenis_keluhan_id']) : null;
            $selesaiMandiri = (bool) ($data['selesai_mandiri'] ?? false);

            $tiket = Tiket::create([
                'nomor' => $this->buatNomor->handle(),
                'jenis' => JenisTiket::Perbaikan,
                'unit_id' => $user->unit_id,
                'nama_pelapor' => $data['nama_pelapor'],
                'dibuat_oleh_id' => $user->id,
                'kanal' => Kanal::Web,
                'kategori_id' => $data['kategori_id'],
                'jenis_keluhan_id' => $jenis?->id,
                'deskripsi' => $data['deskripsi'] ?? $jenis?->nama ?? '-',
                'prioritas' => $jenis?->prioritas_bawaan ?? Prioritas::Normal,
                'status' => $selesaiMandiri ? StatusTiket::Ditutup : StatusTiket::Baru,
                'waktu_ditutup' => $selesaiMandiri ? now() : null,
                'cara_ditutup' => $selesaiMandiri ? CaraDitutup::Mandiri : null,
            ]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Dibuat,
                'user_id' => $user->id,
            ]);

            if ($selesaiMandiri) {
                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::Ditutup,
                    'nilai_baru' => CaraDitutup::Mandiri->value,
                    'user_id' => $user->id,
                ]);
            }

            return $tiket;
        });

        if ($lampiran) {
            $this->simpanLampiran->handle($tiket, $lampiran, $user);
        }

        return $tiket;
    }
}