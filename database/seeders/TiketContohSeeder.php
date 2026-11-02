<?php

namespace Database\Seeders;

use App\Actions\BuatNomorTiket;
use App\Models\JenisKeluhan;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TiketContohSeeder extends Seeder
{
    public function run(BuatNomorTiket $buatNomor): void
    {
        $petugas = User::where('peran', 'petugas')->firstOrFail();

        // [unit, jenis keluhan, deskripsi, status, berapa hari lalu, cara penanganan]
        $contoh = [
            ['Farmasi', 'Kertas sering macet', 'Printer resep sering macet di baki kedua.', 'ditutup', 15, 'langsung'],
            ['Farmasi', 'Tidak bisa masuk email RS', 'Tidak bisa masuk email RS sejak ganti kata sandi.', 'ditutup', 8, 'remote'],
            ['Farmasi', 'Hasil cetak bergaris atau pudar', 'Printer label obat hasilnya pudar.', 'selesai', 3, 'langsung'],
            ['Farmasi', 'Komputer sangat lambat', 'Komputer depo rawat inap lambat saat membuka SIMRS.', 'diproses', 2, 'hari_berikutnya'],
            ['Farmasi', 'Layar tidak tampil', 'Monitor di meja racik berkedip lalu mati.', 'diproses', 1, 'langsung'],
            ['Farmasi', 'Tidak bisa mencetak sama sekali', 'Printer resep di meja depan tidak mau mencetak sejak pagi.', 'baru', 0, null],
            ['IGD', 'Internet putus di satu komputer', 'Komputer triase tidak tersambung internet.', 'diproses', 0, 'langsung'],
            ['IGD', 'SIMRS tidak bisa dibuka', 'SIMRS tidak bisa dibuka di semua komputer IGD.', 'baru', 0, null],
        ];

        foreach ($contoh as [$namaUnit, $namaJenis, $deskripsi, $status, $hariLalu, $cara]) {
            DB::transaction(function () use ($buatNomor, $petugas, $namaUnit, $namaJenis, $deskripsi, $status, $hariLalu, $cara) {
                $jenis = JenisKeluhan::where('nama', $namaJenis)->firstOrFail();
                $waktu = now()->subDays($hariLalu)->setTime(8, 30);
                $sudahSelesai = in_array($status, ['selesai', 'ditutup']);

                $tiket = Tiket::create([
                    'nomor' => $buatNomor->handle(),
                    'jenis' => 'perbaikan',
                    'unit_id' => Unit::where('nama', $namaUnit)->value('id'),
                    'nama_pelapor' => fake()->name(),
                    'kanal' => 'web',
                    'kategori_id' => $jenis->kategori_id,
                    'jenis_keluhan_id' => $jenis->id,
                    'deskripsi' => $deskripsi,
                    'prioritas' => $jenis->prioritas_bawaan,
                    'status' => $status,
                    'penanggung_jawab_id' => $status === 'baru' ? null : $petugas->id,
                    'cara_penanganan' => $cara,
                    'tanggal_jadwal' => $cara === 'hari_berikutnya' ? now()->addDay()->toDateString() : null,
                    'waktu_diterima' => $status === 'baru' ? null : $waktu->copy()->addMinutes(20),
                    'waktu_selesai' => $sudahSelesai ? $waktu->copy()->addHours(2) : null,
                    'batas_konfirmasi' => $status === 'selesai' ? now()->addDays(3) : null,
                    'waktu_ditutup' => $status === 'ditutup' ? $waktu->copy()->addDay() : null,
                    'cara_ditutup' => $status === 'ditutup' ? 'dikonfirmasi' : null,
                ]);

                $tiket->forceFill(['created_at' => $waktu, 'updated_at' => $waktu])->save();

                $tiket->riwayat()->create(['kejadian' => 'dibuat']);

                if ($sudahSelesai) {
                    $tiket->penanganan()->create([
                        'penyebab' => 'Contoh penyebab dari petugas.',
                        'tindakan' => 'Contoh tindakan yang dilakukan petugas.',
                        'cara_penanganan_aktual' => $cara,
                    ]);
                }
            });
        }
    }
}