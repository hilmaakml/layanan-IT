<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Enums\StatusTiket;
use App\Models\Kategori;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TiketSerupaTest extends TestCase
{
    use RefreshDatabase;

    private int $urutan = 0;

    private function tiket(Unit $unit, Kategori $kategori, StatusTiket $status): Tiket
    {
        return Tiket::create([
            'nomor' => 'TK-2026-'.str_pad((string) ++$this->urutan, 4, '0', STR_PAD_LEFT),
            'unit_id' => $unit->id,
            'kategori_id' => $kategori->id,
            'deskripsi' => 'Printer macet.',
            'status' => $status,
        ]);
    }

    public function test_mengembalikan_tiket_terbuka_dari_unit_dan_kategori_yang_sama(): void
    {
        $petugas = User::factory()->create(['peran' => Peran::Petugas]);
        $unit = Unit::create(['nama' => 'Farmasi']);
        $unitLain = Unit::create(['nama' => 'Laboratorium']);
        $kategori = Kategori::create(['nama_petugas' => 'Printer', 'nama_unit' => 'Printer', 'urutan' => 1, 'aktif' => true]);
        $kategoriLain = Kategori::create(['nama_petugas' => 'Jaringan', 'nama_unit' => 'Jaringan', 'urutan' => 2, 'aktif' => true]);

        $baru = $this->tiket($unit, $kategori, StatusTiket::Baru);
        $diproses = $this->tiket($unit, $kategori, StatusTiket::Diproses);
        $this->tiket($unit, $kategori, StatusTiket::Selesai);
        $this->tiket($unit, $kategori, StatusTiket::Ditutup);
        $this->tiket($unitLain, $kategori, StatusTiket::Baru);
        $this->tiket($unit, $kategoriLain, StatusTiket::Baru);

        $this->actingAs($petugas)
            ->getJson(route('petugas.tiket.serupa', ['unit_id' => $unit->id, 'kategori_id' => $kategori->id]))
            ->assertOk()
            ->assertExactJson([
                ['id' => $diproses->id, 'nomor' => $diproses->nomor],
                ['id' => $baru->id, 'nomor' => $baru->nomor],
            ]);
    }

    public function test_unit_tidak_boleh_memakainya(): void
    {
        $unit = User::factory()->create(['peran' => Peran::Unit]);

        $this->actingAs($unit)
            ->getJson(route('petugas.tiket.serupa', ['unit_id' => 1, 'kategori_id' => 1]))
            ->assertForbidden();
    }
}
