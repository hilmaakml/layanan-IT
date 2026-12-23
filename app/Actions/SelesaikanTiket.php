<?php

namespace App\Actions;

use App\Enums\CaraDitutup;
use App\Enums\CaraPenanganan;
use App\Enums\JenisTiket;
use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\JadwalPemeliharaan;
use App\Models\Pengaturan;
use App\Models\Tiket;
use App\Models\User;
use App\Support\HariKerja;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SelesaikanTiket
{
    public function handle(Tiket $tiket, User $petugas, array $data): void
    {
        DB::transaction(function () use ($tiket, $petugas, $data) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->firstOrFail();

            if ($tiket->status !== StatusTiket::Diproses) {
                throw ValidationException::withMessages([
                    'tindakan' => 'Tiket ini sudah tidak berstatus Diproses. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            if ($tiket->menunggu_suku_cadang_sejak) {
                TandaiSukuCadang::akhiri($tiket, $petugas, 'Diakhiri otomatis saat tiket diselesaikan.');
            }

            $aktual = CaraPenanganan::from($data['cara_penanganan_aktual']);
            $pemeliharaan = $tiket->jenis === JenisTiket::Pemeliharaan;

            $tiket->penanganan()->updateOrCreate([], [
                'penyebab' => $data['penyebab'] ?? ($pemeliharaan ? 'Pemeliharaan berkala.' : '-'),
                'tindakan' => $data['tindakan'],
                'catatan_teknis' => $data['catatan_teknis'] ?? null,
                'cara_penanganan_aktual' => $aktual,
            ]);

            if ($tiket->cara_penanganan && $aktual !== $tiket->cara_penanganan) {
                $tiket->riwayat()->create([
                    'kejadian' => KejadianRiwayat::PenangananDiubah,
                    'nilai_lama' => $tiket->cara_penanganan->value,
                    'nilai_baru' => $aktual->value,
                    'alasan' => 'Disesuaikan dengan cara penanganan aktual saat tiket diselesaikan.',
                    'user_id' => $petugas->id,
                ]);
            }

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Diselesaikan,
                'nilai_lama' => StatusTiket::Diproses->value,
                'nilai_baru' => $pemeliharaan ? StatusTiket::Ditutup->value : StatusTiket::Selesai->value,
                'user_id' => $petugas->id,
            ]);

            if ($pemeliharaan) {
                $this->tutupPemeliharaan($tiket, $petugas);

                return;
            }

            $batasHari = max(1, (int) Pengaturan::nilai('batas_tutup_otomatis'));

            $tiket->update([
                'status' => StatusTiket::Selesai,
                'waktu_selesai' => now(),
                'batas_konfirmasi' => HariKerja::tambah(now(), $batasHari),
            ]);
        });
    }

    /**
     * Tiket pemeliharaan tidak menunggu konfirmasi unit: langsung ditutup,
     * lalu jatuh tempo berikutnya dihitung dari hari ini.
     */
    private function tutupPemeliharaan(Tiket $tiket, User $petugas): void
    {
        $tiket->update([
            'status' => StatusTiket::Ditutup,
            'waktu_selesai' => now(),
            'waktu_ditutup' => now(),
            'cara_ditutup' => CaraDitutup::Petugas,
            'batas_konfirmasi' => null,
        ]);

        $tiket->riwayat()->create([
            'kejadian' => KejadianRiwayat::Ditutup,
            'nilai_lama' => StatusTiket::Selesai->value,
            'nilai_baru' => CaraDitutup::Petugas->value,
            'user_id' => $petugas->id,
        ]);

        if (! $tiket->jadwal_pemeliharaan_id) {
            return;
        }

        $jadwal = JadwalPemeliharaan::whereKey($tiket->jadwal_pemeliharaan_id)->lockForUpdate()->first();

        if ($jadwal && $jadwal->aktif) {
            $jadwal->update(['jatuh_tempo_berikutnya' => today()->addDays($jadwal->interval_hari)]);
        }
    }
}