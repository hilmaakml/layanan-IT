<?php

namespace Tests\Feature;

use App\Enums\CaraPenanganan;
use App\Enums\JenisTiket;
use App\Enums\Kanal;
use App\Enums\Peran;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\Aset;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class UrutanDanPencarianTest extends TestCase
{
    use RefreshDatabase;

    private User $petugas;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->petugas = User::factory()->create(['peran' => Peran::Petugas, 'name' => 'Budi']);
    }

    private function tiket(string $nomor, array $isi = []): Tiket
    {
        return Tiket::create(['nomor' => $nomor, 'deskripsi' => 'Rusak.', 'status' => StatusTiket::Baru, ...$isi]);
    }

    /** @return list<mixed> */
    private function kolom(string $url, string $prop, string $kunci, ?User $sebagai = null): array
    {
        $hasil = [];
        $this->actingAs($sebagai ?? $this->petugas)->get($url)->assertOk()
            ->assertInertia(function (Assert $halaman) use (&$hasil, $prop, $kunci) {
                $hasil = collect(data_get($halaman->toArray()['props'], $prop))->pluck($kunci)->all();
            });

        return $hasil;
    }

    /** @return array<string, array{string, list<string>, list<string>}> */
    public static function kolomTiket(): array
    {
        return [
            'nomor' => ['nomor', ['A', 'B', 'C'], ['C', 'B', 'A']],
            'masuk' => ['masuk', ['C', 'A', 'B'], ['B', 'A', 'C']],
            // C tanpa unit, kanal, dan petugas: selalu di akhir.
            'unit' => ['unit', ['B', 'A', 'C'], ['A', 'B', 'C']],
            'keluhan' => ['keluhan', ['C', 'B', 'A'], ['A', 'B', 'C']],
            'prioritas' => ['prioritas', ['B', 'C', 'A'], ['A', 'C', 'B']],
            'kanal' => ['kanal', ['A', 'B', 'C'], ['B', 'A', 'C']],
            'status' => ['status', ['C', 'B', 'A'], ['A', 'B', 'C']],
            'petugas' => ['petugas', ['B', 'A', 'C'], ['A', 'B', 'C']],
        ];
    }

    #[DataProvider('kolomTiket')]
    public function test_setiap_kolom_tiket_bisa_diurutkan_dua_arah(string $kolom, array $naik, array $turun): void
    {
        $citra = User::factory()->create(['peran' => Peran::Petugas, 'name' => 'Citra']);
        $a = $this->tiket('A', [
            'deskripsi' => 'Zoom macet.', 'unit_id' => Unit::create(['nama' => 'Radiologi'])->id, 'prioritas' => Prioritas::Darurat,
            'kanal' => Kanal::Telepon, 'status' => StatusTiket::Selesai, 'penanggung_jawab_id' => $citra->id,
        ]);
        $b = $this->tiket('B', [
            'deskripsi' => 'Monitor mati.', 'unit_id' => Unit::create(['nama' => 'Farmasi'])->id, 'prioritas' => Prioritas::Rendah,
            'kanal' => Kanal::Web, 'status' => StatusTiket::Diproses, 'penanggung_jawab_id' => $this->petugas->id,
        ]);
        $c = $this->tiket('C', ['deskripsi' => 'Aplikasi lambat.', 'prioritas' => Prioritas::Tinggi]);

        foreach ([[$a, 2], [$b, 1], [$c, 3]] as [$tiket, $hari]) {
            $tiket->forceFill(['created_at' => now()->subDays($hari)])->saveQuietly();
        }

        $this->assertSame($naik, $this->kolom("/petugas/tiket?urut={$kolom}&arah=naik", 'tiket.data', 'nomor'));
        $this->assertSame($turun, $this->kolom("/petugas/tiket?urut={$kolom}&arah=turun", 'tiket.data', 'nomor'));
    }

    public function test_urutan_berlaku_ke_seluruh_data_bukan_hanya_satu_halaman(): void
    {
        foreach (range(1, 16) as $i) {
            $this->tiket(sprintf('TK-2026-%04d', $i));
        }

        $this->assertSame('TK-2026-0001', $this->kolom('/petugas/tiket?urut=nomor&arah=naik', 'tiket.data', 'nomor')[0]);
        $this->assertSame(['TK-2026-0016'], $this->kolom('/petugas/tiket?urut=nomor&arah=naik&page=2', 'tiket.data', 'nomor'));
    }

    public function test_kolom_urut_yang_tidak_dikenal_diabaikan(): void
    {
        $this->tiket('A', ['status' => StatusTiket::Diproses]);
        $this->tiket('B');

        $this->assertSame(['B', 'A'], $this->kolom('/petugas/tiket?urut=password&arah=turun', 'tiket.data', 'nomor'));
    }

    public function test_huruf_yang_tidak_bersebelahan_tetap_ditemukan_asal_berurutan(): void
    {
        $farmasi = Unit::create(['nama' => 'Farmasi']);
        $this->tiket('TK-2026-0001', ['unit_id' => $farmasi->id]);
        $this->tiket('TK-2026-0002', ['deskripsi' => 'Fungsi rumit, isi hilang.']);

        $this->assertSame(['TK-2026-0001'], $this->kolom('/petugas/tiket?q=fm', 'tiket.data', 'nomor'));
        $this->assertSame([], $this->kolom('/petugas/tiket?q=mf', 'tiket.data', 'nomor'));
        $this->assertSame([], $this->kolom('/petugas/tiket?q='.urlencode('f_%x'), 'tiket.data', 'nomor'));
    }

    public function test_yang_memuat_kata_cari_utuh_tampil_lebih_dulu(): void
    {
        $this->tiket('TK-2026-0014', ['status' => StatusTiket::Diproses]);
        $this->tiket('TK-2026-0104');

        $this->assertSame(['TK-2026-0014', 'TK-2026-0104'], $this->kolom('/petugas/tiket?q=14', 'tiket.data', 'nomor'));
        $this->assertSame(['TK-2026-0104', 'TK-2026-0014'], $this->kolom('/petugas/tiket?q=14&urut=nomor&arah=turun', 'tiket.data', 'nomor'));
    }

    public function test_inventaris_bisa_diurutkan_dan_dicari_dengan_huruf_terpisah(): void
    {
        $unit = Unit::create(['nama' => 'IGD']);
        Aset::create(['kode_inventaris' => 'A-1', 'nama' => 'Printer', 'kategori' => 'Printer', 'kondisi' => 'rusak_berat', 'status' => 'dipakai', 'merek_tipe' => 'Epson', 'unit_id' => $unit->id]);
        $b = Aset::create(['kode_inventaris' => 'B-1', 'nama' => 'Monitor', 'kategori' => 'Monitor', 'kondisi' => 'baik', 'status' => 'cadangan']);
        $this->tiket('X', ['aset_id' => $b->id]);

        $kode = fn (string $qs) => $this->kolom("/petugas/inventaris?{$qs}", 'aset.data', 'kode');

        foreach (['kode' => ['A-1', 'B-1'], 'nama' => ['B-1', 'A-1'], 'kondisi' => ['B-1', 'A-1'], 'status' => ['A-1', 'B-1'], 'tiket' => ['A-1', 'B-1']] as $kolom => $naik) {
            $this->assertSame($naik, $kode("urut={$kolom}&arah=naik"), $kolom);
            $this->assertSame(array_reverse($naik), $kode("urut={$kolom}&arah=turun"), $kolom);
        }
        foreach (['merek', 'unit'] as $kolom) {
            $this->assertSame(['A-1', 'B-1'], $kode("urut={$kolom}&arah=naik"), $kolom);
            $this->assertSame(['A-1', 'B-1'], $kode("urut={$kolom}&arah=turun"), $kolom);
        }

        $this->assertSame(['A-1'], $kode('q=pn'));
    }

    public function test_riwayat_pemeliharaan_bisa_diurutkan(): void
    {
        $citra = User::factory()->create(['peran' => Peran::Petugas, 'name' => 'Citra']);
        foreach ([['P1', 'Bersihkan roller.', $citra, 'Radiologi', 1], ['P2', 'Cek UPS.', $this->petugas, 'Farmasi', 2]] as [$nomor, $kegiatan, $pj, $unit, $hari]) {
            $this->tiket($nomor, [
                'jenis' => JenisTiket::Pemeliharaan, 'deskripsi' => $kegiatan, 'status' => StatusTiket::Ditutup,
                'penanggung_jawab_id' => $pj->id, 'unit_id' => Unit::create(['nama' => $unit])->id, 'waktu_selesai' => now()->subDays($hari),
                'aset_id' => Aset::create(['kode_inventaris' => "K-{$nomor}", 'nama' => 'Aset', 'kategori' => 'PC'])->id,
            ]);
        }

        foreach (['tanggal' => ['P2', 'P1'], 'aset' => ['P1', 'P2'], 'unit' => ['P2', 'P1'], 'kegiatan' => ['P1', 'P2'], 'petugas' => ['P2', 'P1']] as $kolom => $naik) {
            $url = "/petugas/pemeliharaan?tab=riwayat&urut={$kolom}&arah=";
            $this->assertSame($naik, $this->kolom($url.'naik', 'riwayat.data', 'nomor'), $kolom);
            $this->assertSame(array_reverse($naik), $this->kolom($url.'turun', 'riwayat.data', 'nomor'), $kolom);
        }
    }

    public function test_laporan_unit_bisa_diurutkan(): void
    {
        $unit = Unit::create(['nama' => 'IGD']);
        $akun = User::factory()->create(['peran' => Peran::Unit, 'unit_id' => $unit->id]);
        $this->tiket('A', ['unit_id' => $unit->id, 'deskripsi' => 'Wifi putus.', 'status' => StatusTiket::Diproses]);
        $this->tiket('B', ['unit_id' => $unit->id, 'deskripsi' => 'Mouse rusak.']);
        $this->tiket('C', ['unit_id' => $unit->id, 'deskripsi' => 'Printer macet.', 'status' => StatusTiket::Ditutup]);

        $nomor = fn (string $urut) => $this->kolom("/unit/laporan?urut={$urut}", 'laporan', 'nomor', $akun);

        $this->assertSame(['C', 'B', 'A'], $nomor('terbaru'));
        $this->assertSame(['A', 'B', 'C'], $nomor('terlama'));
        $this->assertSame(['B', 'A', 'C'], $nomor('status'));
        $this->assertSame(['B', 'C', 'A'], $nomor('keluhan'));
    }

    public function test_agenda_memuat_jadwal_hari_ini_dan_yang_terlewat_saja(): void
    {
        $lain = User::factory()->create(['peran' => Peran::Petugas]);
        $dijadwalkan = fn (string $nomor, $tanggal, array $isi = []) => $this->tiket($nomor, [
            'status' => StatusTiket::Diproses, 'cara_penanganan' => CaraPenanganan::HariBerikutnya,
            'tanggal_jadwal' => $tanggal->toDateString(), 'penanggung_jawab_id' => $this->petugas->id, ...$isi,
        ]);

        $dijadwalkan('HARI-INI', today());
        $dijadwalkan('HARI-INI-DARURAT', today(), ['prioritas' => Prioritas::Darurat, 'penanggung_jawab_id' => $lain->id]);
        $dijadwalkan('TERLEWAT', today()->subDay());
        $dijadwalkan('BESOK', today()->addDay());
        $dijadwalkan('SELESAI', today(), ['status' => StatusTiket::Selesai]);
        $this->tiket('LANGSUNG', ['status' => StatusTiket::Diproses, 'cara_penanganan' => CaraPenanganan::Langsung]);

        $this->assertSame(['TERLEWAT', 'HARI-INI-DARURAT', 'HARI-INI'], $this->kolom('/petugas/tiket', 'agenda', 'nomor'));
        $this->assertSame([true, false, true], $this->kolom('/petugas/tiket', 'agenda', 'milikSaya'));

        $terlewat = $this->kolom('/petugas/tiket', 'agenda', 'terlewatDari');
        $this->assertNotNull($terlewat[0]);
        $this->assertNull($terlewat[1]);
    }

    public function test_menerima_tiket_dari_daftar_kembali_ke_daftar_dengan_saringan_yang_sama(): void
    {
        $tiket = $this->tiket('TK-2026-0001');
        $daftar = '/petugas/tiket?tab=baru&urut=unit&arah=naik';

        $this->actingAs($this->petugas)->from($daftar)
            ->post("/petugas/tiket/{$tiket->id}/terima", ['cara_penanganan' => 'langsung', 'prioritas' => 'normal'])
            ->assertRedirect($daftar)
            ->assertSessionHas('sukses');

        $this->assertSame(StatusTiket::Diproses, $tiket->refresh()->status);
        $this->assertSame($this->petugas->id, $tiket->penanggung_jawab_id);
    }
}
