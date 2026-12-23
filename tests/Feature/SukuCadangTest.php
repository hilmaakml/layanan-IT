<?php

namespace Tests\Feature;

use App\Enums\CaraPenanganan;
use App\Enums\KejadianRiwayat;
use App\Enums\Peran;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SukuCadangTest extends TestCase
{
    use RefreshDatabase;

    private User $petugas;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->petugas = User::factory()->create(['peran' => Peran::Petugas]);
    }

    private function tiket(StatusTiket $status = StatusTiket::Diproses, array $lain = []): Tiket
    {
        return Tiket::create([
            'nomor' => 'TK-2026-0001',
            'deskripsi' => 'Printer tidak menyala.',
            'status' => $status,
            'penanggung_jawab_id' => $this->petugas->id,
            'cara_penanganan' => CaraPenanganan::Langsung,
            'waktu_diterima' => now(),
            ...$lain,
        ]);
    }

    public function test_petugas_menandai_tiket_menunggu_suku_cadang(): void
    {
        $tiket = $this->tiket();

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => 'Adaptor printer.'])
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $tiket->refresh();
        $this->assertNotNull($tiket->menunggu_suku_cadang_sejak);
        $this->assertSame(StatusTiket::Diproses, $tiket->status);

        $riwayat = $tiket->riwayat->last();
        $this->assertSame(KejadianRiwayat::MenungguSukuCadang, $riwayat->kejadian);
        $this->assertSame('Adaptor printer.', $riwayat->alasan);
        $this->assertSame($this->petugas->id, $riwayat->user_id);
    }

    public function test_keterangan_wajib_diisi(): void
    {
        $tiket = $this->tiket();

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => ''])
            ->assertSessionHasErrors('keterangan');

        $this->assertNull($tiket->refresh()->menunggu_suku_cadang_sejak);
    }

    public function test_hanya_tiket_diproses_yang_bisa_ditandai(): void
    {
        $tiket = $this->tiket(StatusTiket::Baru);

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => 'Adaptor printer.'])
            ->assertSessionHasErrors('keterangan');

        $this->assertNull($tiket->refresh()->menunggu_suku_cadang_sejak);
    }

    public function test_tidak_bisa_ditandai_dua_kali(): void
    {
        $tiket = $this->tiket(lain: ['menunggu_suku_cadang_sejak' => now()->subHour()]);

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => 'Adaptor printer.'])
            ->assertSessionHasErrors('keterangan');

        $this->assertCount(0, $tiket->riwayat);
    }

    public function test_suku_cadang_tersedia_mengakhiri_penantian_dan_mencatat_awalnya(): void
    {
        $sejak = now()->subDays(2)->startOfMinute();
        $tiket = $this->tiket(lain: ['menunggu_suku_cadang_sejak' => $sejak]);

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang/tersedia")
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $tiket->refresh();
        $this->assertNull($tiket->menunggu_suku_cadang_sejak);

        $riwayat = $tiket->riwayat->last();
        $this->assertSame(KejadianRiwayat::SukuCadangTersedia, $riwayat->kejadian);
        $this->assertSame($sejak->toDateTimeString(), $riwayat->nilai_lama);
    }

    public function test_suku_cadang_tersedia_ditolak_bila_tidak_sedang_menunggu(): void
    {
        $tiket = $this->tiket();

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang/tersedia")
            ->assertSessionHasErrors('suku_cadang');
    }

    public function test_menyelesaikan_tiket_mengakhiri_penantian_otomatis(): void
    {
        $tiket = $this->tiket(lain: ['menunggu_suku_cadang_sejak' => now()->subDay()]);

        $this->actingAs($this->petugas)
            ->post("/petugas/tiket/{$tiket->id}/selesaikan", [
                'penyebab' => 'Adaptor rusak.',
                'tindakan' => 'Adaptor diganti.',
                'cara_penanganan_aktual' => CaraPenanganan::Langsung->value,
            ])
            ->assertSessionHasNoErrors();

        $tiket->refresh();
        $this->assertSame(StatusTiket::Selesai, $tiket->status);
        $this->assertNull($tiket->menunggu_suku_cadang_sejak);
        $this->assertTrue($tiket->riwayat->contains('kejadian', KejadianRiwayat::SukuCadangTersedia));
    }

    public function test_unit_tidak_bisa_menandai(): void
    {
        $unit = Unit::create(['nama' => 'Farmasi', 'lokasi' => 'Gedung A']);
        $akunUnit = User::factory()->create(['peran' => Peran::Unit, 'unit_id' => $unit->id]);
        $tiket = $this->tiket(lain: ['unit_id' => $unit->id]);

        $this->actingAs($akunUnit)
            ->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => 'Adaptor printer.'])
            ->assertForbidden();

        $this->assertNull($tiket->refresh()->menunggu_suku_cadang_sejak);
    }

    public function test_detail_petugas_dan_unit_menampilkan_penantian(): void
    {
        $unit = Unit::create(['nama' => 'Farmasi', 'lokasi' => 'Gedung A']);
        $akunUnit = User::factory()->create(['peran' => Peran::Unit, 'unit_id' => $unit->id]);
        $tiket = $this->tiket(lain: ['unit_id' => $unit->id]);

        $this->actingAs($this->petugas)->post("/petugas/tiket/{$tiket->id}/suku-cadang", ['keterangan' => 'Adaptor printer.']);

        $this->actingAs($this->petugas)->get("/petugas/tiket/{$tiket->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $h) => $h->where('tiket.sukuCadang.keterangan', 'Adaptor printer.'));

        $this->actingAs($this->petugas)->get('/petugas/tiket')
            ->assertInertia(fn (Assert $h) => $h->where('tiket.data.0.menungguSukuCadang', true));

        $this->actingAs($akunUnit)->get("/unit/laporan/{$tiket->id}")
            ->assertOk()
            ->assertInertia(fn (Assert $h) => $h->where('tiket.status.label', 'Menunggu suku cadang'));
    }
}
