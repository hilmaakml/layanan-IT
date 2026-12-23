<?php

namespace Database\Seeders;

use App\Models\Kategori;
use Illuminate\Database\Seeder;

class DaftarKeluhanSeeder extends Seeder
{
    public function run(): void
    {
        // [nama untuk petugas, nama untuk unit, [[nama jenis, prioritas, [langkah saran], aktif?], ...]]
        $data = [
            ['Printer', 'Printer', [
                ['Tidak bisa mencetak sama sekali', 'tinggi', [
                    'Matikan printer, tunggu 10 detik, lalu nyalakan lagi.',
                    'Pastikan kabel dari printer ke komputer terpasang rapat di kedua ujung.',
                    'Cetak ulang dari SIMRS.',
                ]],
                ['Hasil cetak bergaris atau pudar', 'normal', [
                    'Buka tutup printer dan pastikan pita atau tinta terpasang rapat.',
                    'Cetak satu halaman percobaan.',
                ]],
                ['Kertas sering macet', 'normal', [
                    'Matikan printer, lalu tarik kertas yang tersangkut pelan-pelan searah jalannya kertas.',
                    'Pastikan ukuran kertas sesuai printer.',
                ]],
                ['Printer tidak muncul di komputer', 'tinggi', [
                    'Nyalakan ulang komputer dalam keadaan printer menyala.',
                ]],
                ['Printer berbunyi tapi kertas tidak keluar', 'normal', [], false],
            ]],
            ['Komputer', 'Komputer', [
                ['Komputer tidak mau menyala', 'tinggi', ['Pastikan stopkontak menyala dan kabel listrik terpasang.']],
                ['Komputer sangat lambat', 'normal', ['Tutup aplikasi yang tidak dipakai.', 'Nyalakan ulang komputer.']],
                ['Layar tidak tampil', 'tinggi', ['Pastikan monitor menyala dan kabelnya terpasang.']],
                ['Keyboard atau mouse tidak berfungsi', 'normal', ['Cabut lalu pasang lagi kabel keyboard atau mouse.']],
            ]],
            ['Jaringan', 'Internet atau jaringan', [
                ['Internet putus di satu komputer', 'normal', ['Cabut lalu pasang lagi kabel jaringan di belakang komputer.']],
                ['Internet putus di seluruh ruangan', 'darurat', []],
                ['Wi-Fi tidak bisa tersambung', 'rendah', ['Lupakan jaringan Wi-Fi di perangkat, lalu sambungkan ulang.']],
            ]],
            ['Akun', 'Tidak bisa login', [
                ['Lupa kata sandi SIMRS', 'tinggi', []],
                ['Akun terkunci', 'tinggi', ['Tunggu 15 menit, lalu coba masuk lagi.']],
                ['Tidak bisa masuk email RS', 'normal', ['Pastikan alamat email ditulis lengkap dan Caps Lock tidak menyala.']],
            ]],
            ['SIMRS', 'SIMRS', [
                ['SIMRS tidak bisa dibuka', 'darurat', ['Tutup peramban, buka lagi, lalu muat ulang halaman SIMRS.']],
                ['Menu atau tombol tidak berfungsi', 'normal', ['Keluar dari SIMRS lalu masuk lagi.']],
                ['Data tidak tersimpan', 'tinggi', []],
            ]],
            ['Aplikasi lain', 'Aplikasi lain', [
                ['Aplikasi BPJS tidak bisa dibuka', 'tinggi', ['Tutup aplikasi lalu buka lagi.']],
                ['Aplikasi meminta pembaruan', 'rendah', []],
            ]],
            ['Permintaan', 'Minta dibuatkan atau diubah', [
                ['Akun untuk pegawai baru', 'rendah', []],
                ['Tambah hak akses menu SIMRS', 'rendah', []],
                ['Pasang aplikasi di komputer', 'rendah', []],
            ]],
            ['Lainnya', 'Lainnya', []],
        ];

        foreach ($data as $i => [$namaPetugas, $namaUnit, $daftarJenis]) {
            $kategori = Kategori::create([
                'nama_petugas' => $namaPetugas,
                'nama_unit' => $namaUnit,
                'urutan' => $i + 1,
            ]);

            foreach ($daftarJenis as $jenis) {
                $kategori->jenisKeluhan()->create([
                    'nama' => $jenis[0],
                    'prioritas_bawaan' => $jenis[1],
                    'saran_pelapor' => $jenis[2] ? implode("\n", $jenis[2]) : null,
                    'aktif' => $jenis[3] ?? true,
                ]);
            }
        }
    }
}