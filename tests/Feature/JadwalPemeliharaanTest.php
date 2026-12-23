<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Models\Aset;
use App\Models\JadwalPemeliharaan;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class JadwalPemeliharaanTest extends TestCase
{
    use RefreshDatabase;

    private User $petugas;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->travelTo(CarbonImmutable::parse('2026-11-04 10:00:00'));
        $this->petugas = User::factory()->create(['peran' => Peran::Petugas]);
    }

    private function aset(string $kode): Aset
    {
        return Aset::create(['kode_inventaris' => $kode, 'nama' => "Aset {$kode}", 'kategori' => 'Printer']);
    }

    private function jadwal(Aset $aset, string $jatuhTempo): JadwalPemeliharaan
    {
        return JadwalPemeliharaan::create([
            'aset_id' => $aset->id,
            'kegiatan' => 'Pembersihan',
            'interval_hari' => 30,
            'jatuh_tempo_berikutnya' => $jatuhTempo,
        ]);
    }

    public function test_halaman_jadwal_baru_dan_ubah_bisa_dibuka(): void
    {
        $jadwal = $this->jadwal($this->aset('PRN-01'), '2026-11-20');

        $this->actingAs($this->petugas)->get('/petugas/pemeliharaan/jadwal/baru')
            ->assertOk()
            ->assertInertia(fn (Assert $h) => $h->component('petugas/pemeliharaan/jadwal')->where('jadwal', null));

        $this->actingAs($this->petugas)->get("/petugas/pemeliharaan/jadwal/{$jadwal->id}/ubah")
            ->assertOk()
            ->assertInertia(fn (Assert $h) => $h->component('petugas/pemeliharaan/jadwal')->where('jadwal.id', $jadwal->id));
    }

    public function test_simpan_mengarah_ke_daftar_dengan_baris_disorot(): void
    {
        $aset = $this->aset('PRN-01');

        $this->actingAs($this->petugas)->post('/petugas/pemeliharaan/jadwal', [
            'aset_id' => $aset->id,
            'kegiatan' => 'Pembersihan head',
            'interval_hari' => 30,
            'jatuh_tempo_berikutnya' => '2026-11-10',
        ])->assertRedirect(route('petugas.pemeliharaan.index', ['sorot' => JadwalPemeliharaan::first()->id]));
    }

    public function test_aset_jadwal_tidak_bisa_diganti_saat_ubah(): void
    {
        $asetLama = $this->aset('PRN-01');
        $asetLain = $this->aset('PRN-02');
        $jadwal = $this->jadwal($asetLama, '2026-11-20');

        $this->actingAs($this->petugas)->put("/petugas/pemeliharaan/jadwal/{$jadwal->id}", [
            'aset_id' => $asetLain->id,
            'kegiatan' => 'Pembersihan',
            'interval_hari' => 30,
            'jatuh_tempo_berikutnya' => '2026-11-20',
        ])->assertSessionHasErrors('aset_id');

        $this->assertSame($asetLama->id, $jadwal->fresh()->aset_id);
    }

    public function test_jadwal_dikelompokkan_tepat_7_dan_30_hari(): void
    {
        $this->jadwal($this->aset('A-LEWAT'), '2026-10-30');
        $this->jadwal($this->aset('A-HARI-INI'), '2026-11-04');
        $this->jadwal($this->aset('A-HARI-KE-7'), '2026-11-11');
        $this->jadwal($this->aset('A-HARI-KE-30'), '2026-12-04');

        $this->actingAs($this->petugas)->get('/petugas/pemeliharaan')
            ->assertInertia(fn (Assert $h) => $h
                ->where('jadwal.terlewat.0.asetKode', 'A-LEWAT')
                ->where('jadwal.terlewat.0.terlambatHari', 5)
                ->where('jadwal.tujuhHari.0.asetKode', 'A-HARI-INI')
                ->where('jadwal.tigaPuluhHari.0.asetKode', 'A-HARI-KE-7')
                ->where('jadwal.berikutnya.0.asetKode', 'A-HARI-KE-30')
            );
    }

    public function test_tautan_dari_detail_aset_diarahkan_ke_form_yang_sesuai(): void
    {
        $denganJadwal = $this->aset('PRN-01');
        $jadwal = $this->jadwal($denganJadwal, '2026-11-20');
        $tanpaJadwal = $this->aset('PRN-02');

        $this->actingAs($this->petugas)->get("/petugas/pemeliharaan?aset={$denganJadwal->id}")
            ->assertRedirect(route('petugas.pemeliharaan.jadwal.edit', $jadwal));
        $this->actingAs($this->petugas)->get("/petugas/pemeliharaan?aset={$tanpaJadwal->id}")
            ->assertRedirect(route('petugas.pemeliharaan.jadwal.create', ['aset' => $tanpaJadwal->id]));
    }
}
