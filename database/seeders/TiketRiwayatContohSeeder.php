<?php

namespace Database\Seeders;

use App\Actions\BuatNomorTiket;
use App\Models\Aset;
use App\Models\JenisKeluhan;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TiketRiwayatContohSeeder extends Seeder
{
    public function run(BuatNomorTiket $buatNomor): void
    {
        $daftarJenis = JenisKeluhan::where('aktif', true)->get();
        $daftarUnit = Unit::all();
        $daftarPetugas = User::where('peran', 'petugas')->get();
        $asetPerUnit = Aset::whereNotNull('unit_id')->get()->groupBy('unit_id');

        // Telepon paling banyak, web paling sedikit di awal lalu naik, supaya grafik kanal terlihat wajar.
        $kanal = ['telepon', 'telepon', 'telepon', 'whatsapp', 'whatsapp', 'kunjungan', 'web', 'web'];

        for ($i = 0; $i < 80; $i++) {
            DB::transaction(function () use ($buatNomor, $daftarJenis, $daftarUnit, $daftarPetugas, $asetPerUnit, $kanal) {
                $jenis = $daftarJenis->random();
                $unit = $daftarUnit->random();
                $masuk = now()->subDays(fake()->numberBetween(1, 84))->setTime(fake()->numberBetween(7, 13), fake()->numberBetween(0, 59));
                $diterima = $masuk->copy()->addMinutes(fake()->numberBetween(3, 120));
                $selesai = $diterima->copy()->addMinutes(fake()->numberBetween(15, 240));
                $aset = fake()->boolean(40) ? $asetPerUnit->get($unit->id)?->random() : null;

                $tiket = Tiket::create([
                    'nomor' => $buatNomor->handle(),
                    'jenis' => 'perbaikan',
                    'unit_id' => $unit->id,
                    'nama_pelapor' => fake()->name(),
                    'kanal' => fake()->randomElement($kanal),
                    'kategori_id' => $jenis->kategori_id,
                    'jenis_keluhan_id' => fake()->boolean(85) ? $jenis->id : null,
                    'deskripsi' => 'Contoh keluhan untuk data dasbor: '.mb_strtolower($jenis->nama).'.',
                    'aset_id' => $aset?->id,
                    'prioritas' => $jenis->prioritas_bawaan,
                    'status' => 'ditutup',
                    'penanggung_jawab_id' => $daftarPetugas->random()->id,
                    'cara_penanganan' => 'langsung',
                    'waktu_diterima' => $diterima,
                    'waktu_selesai' => $selesai,
                    'waktu_ditutup' => $selesai->copy()->addHours(fake()->numberBetween(1, 30)),
                    'cara_ditutup' => fake()->boolean(80) ? 'dikonfirmasi' : 'otomatis',
                ]);

                $tiket->forceFill(['created_at' => $masuk, 'updated_at' => $masuk])->save();

                $tiket->penanganan()->create([
                    'penyebab' => 'Contoh penyebab.',
                    'tindakan' => 'Contoh tindakan.',
                    'cara_penanganan_aktual' => 'langsung',
                ]);

                $tiket->riwayat()->create(['kejadian' => 'dibuat']);
            });
        }
    }
}