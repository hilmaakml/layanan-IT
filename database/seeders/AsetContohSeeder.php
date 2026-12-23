<?php

namespace Database\Seeders;

use App\Models\Aset;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\JadwalPemeliharaan;
use Illuminate\Database\Seeder;

class AsetContohSeeder extends Seeder
{
    public function run(): void
    {
        // [kode, nama, kategori, merek dan tipe, unit, lokasi, kondisi, status, tanggal perolehan]
        $contoh = [
            ['PC-FAR-01', 'PC meja resep', 'PC', 'Lenovo ThinkCentre M70', 'Farmasi', 'Meja resep rawat jalan', 'baik', 'dipakai', '2023-03-14'],
            ['PRN-FAR-01', 'Printer resep', 'Printer', 'Epson LX-310', 'Farmasi', 'Meja resep rawat jalan', 'rusak_ringan', 'dipakai', '2021-08-02'],
            ['PRN-FAR-02', 'Printer label obat', 'Printer', 'Zebra ZD230', 'Farmasi', 'Depo rawat inap', 'baik', 'dipakai', '2022-01-10'],
            ['SCN-FAR-01', 'Barcode scanner', 'Scanner', 'Honeywell Voyager 1250g', 'Farmasi', 'Meja penyerahan obat', 'baik', 'dipakai', '2022-05-20'],
            ['PC-IGD-01', 'PC triase', 'PC', 'HP ProDesk 400 G7', 'IGD', 'Meja triase', 'baik', 'dipakai', '2023-07-01'],
            ['PRN-IGD-01', 'Printer administrasi IGD', 'Printer', 'Epson L3210', 'IGD', 'Ruang administrasi IGD', 'baik', 'dipakai', '2023-07-01'],
            ['SW-RIM-01', 'Switch 24 port', 'Switch', 'TP-Link TL-SG1024D', 'Rawat Inap Melati', 'Rak jaringan lantai 2', 'baik', 'dipakai', '2020-11-12'],
            ['PC-CAD-01', 'PC cadangan', 'PC', 'Lenovo ThinkCentre M70', null, 'Gudang TI', 'baik', 'cadangan', '2023-03-14'],
            ['PRN-KSR-01', 'Printer kasir lama', 'Printer', 'Epson TM-U220', 'Kasir', 'Gudang TI', 'rusak_berat', 'tidak_dipakai', '2017-02-01'],
        ];

        foreach ($contoh as [$kode, $nama, $kategori, $merek, $namaUnit, $lokasi, $kondisi, $status, $tanggal]) {
            Aset::create([
                'kode_inventaris' => $kode,
                'nama' => $nama,
                'kategori' => $kategori,
                'merek_tipe' => $merek,
                'nomor_seri' => 'SN-'.$kode,
                'unit_id' => $namaUnit ? Unit::where('nama', $namaUnit)->value('id') : null,
                'lokasi' => $lokasi,
                'kondisi' => $kondisi,
                'status' => $status,
                'tanggal_perolehan' => $tanggal,
            ]);
        }

        // Tautkan tiket printer Farmasi ke printer resep, supaya riwayat aset di 9b ada isinya.
        $printerResep = Aset::where('kode_inventaris', 'PRN-FAR-01')->first();

        Tiket::query()
            ->where('unit_id', $printerResep->unit_id)
            ->whereHas('kategori', fn ($q) => $q->where('nama_petugas', 'Printer'))
            ->update(['aset_id' => $printerResep->id]);
            
        // [kode aset, kegiatan, interval hari, jatuh tempo relatif dari hari ini]
        $jadwal = [
            ['PRN-FAR-01', 'Pembersihan head printer', 30, -3],
            ['SW-RIM-01', 'Cek port dan suhu rak jaringan', 90, 4],
            ['PC-IGD-01', 'Pembersihan debu dan cek kesehatan disk', 180, 12],
            ['PRN-IGD-01', 'Pembersihan dan isi ulang tinta', 60, 40],
        ];

        foreach ($jadwal as [$kode, $kegiatan, $interval, $selisihHari]) {
            JadwalPemeliharaan::create([
                'aset_id' => Aset::where('kode_inventaris', $kode)->value('id'),
                'kegiatan' => $kegiatan,
                'interval_hari' => $interval,
                'jatuh_tempo_berikutnya' => today()->addDays($selisihHari),
            ]);
        }
    }
}