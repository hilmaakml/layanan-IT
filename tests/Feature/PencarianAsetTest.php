<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Models\Aset;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PencarianAsetTest extends TestCase
{
    use RefreshDatabase;

    public function test_pencarian_mencocokkan_nama_unit_dan_lokasi(): void
    {
        $this->withoutVite();
        $petugas = User::factory()->create(['peran' => Peran::Petugas]);
        $farmasi = Unit::create(['nama' => 'Farmasi']);
        $igd = Unit::create(['nama' => 'IGD']);

        Aset::create(['kode_inventaris' => 'PRN-FAR-01', 'nama' => 'Printer resep', 'kategori' => 'Printer', 'unit_id' => $farmasi->id, 'lokasi' => 'Meja resep']);
        Aset::create(['kode_inventaris' => 'PC-IGD-01', 'nama' => 'PC triase', 'kategori' => 'PC', 'unit_id' => $igd->id, 'lokasi' => 'Ruang triase']);
        Aset::create(['kode_inventaris' => 'SW-GDG-01', 'nama' => 'Switch cadangan', 'kategori' => 'Jaringan', 'lokasi' => 'Gudang TI']);

        $kode = function (string $kata) use ($petugas): array {
            $hasil = [];
            $this->actingAs($petugas)
                ->get('/petugas/inventaris?q='.urlencode($kata))
                ->assertOk()
                ->assertInertia(function (Assert $halaman) use (&$hasil) {
                    $hasil = collect($halaman->toArray()['props']['aset']['data'])->pluck('kode')->all();
                });

            return $hasil;
        };

        $this->assertSame(['PRN-FAR-01'], $kode('farmasi'));
        $this->assertSame(['PC-IGD-01'], $kode('triase'));
        $this->assertSame(['SW-GDG-01'], $kode('gudang'));
    }
}
