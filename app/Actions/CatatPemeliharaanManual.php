<?php

namespace App\Actions;

use App\Enums\CaraDitutup;
use App\Enums\CaraPenanganan;
use App\Enums\JenisTiket;
use App\Enums\KejadianRiwayat;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\Aset;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class CatatPemeliharaanManual
{
    public function __construct(private BuatNomorTiket $buatNomor) {}

    public function handle(User $petugas, array $data): Tiket
    {
        return DB::transaction(function () use ($petugas, $data) {
            $aset = Aset::findOrFail($data['aset_id']);
            $tanggal = Carbon::parse($data['tanggal']);
            $waktu = $tanggal->isToday() ? now() : $tanggal->setTime(12, 0);

            $tiket = Tiket::create([
                'nomor' => $this->buatNomor->handle(),
                'jenis' => JenisTiket::Pemeliharaan,
                'unit_id' => $aset->unit_id,
                'dibuat_oleh_id' => $petugas->id,
                'aset_id' => $aset->id,
                'deskripsi' => $data['kegiatan'],
                'prioritas' => Prioritas::Normal,
                'status' => StatusTiket::Ditutup,
                'penanggung_jawab_id' => $petugas->id,
                'cara_penanganan' => CaraPenanganan::Langsung,
                'waktu_diterima' => $waktu,
                'waktu_selesai' => $waktu,
                'waktu_ditutup' => $waktu,
                'cara_ditutup' => CaraDitutup::Petugas,
            ]);

            $tiket->forceFill(['created_at' => $waktu])->save();

            $tiket->penanganan()->create([
                'penyebab' => 'Pemeliharaan di luar jadwal.',
                'tindakan' => $data['tindakan'],
                'catatan_teknis' => $data['catatan_teknis'] ?? null,
                'cara_penanganan_aktual' => CaraPenanganan::Langsung,
            ]);

            foreach ([KejadianRiwayat::Dibuat, KejadianRiwayat::Diselesaikan] as $kejadian) {
                $tiket->riwayat()->create(['kejadian' => $kejadian, 'user_id' => $petugas->id]);
            }

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Ditutup,
                'nilai_baru' => CaraDitutup::Petugas->value,
                'user_id' => $petugas->id,
            ]);

            return $tiket;
        });
    }
}