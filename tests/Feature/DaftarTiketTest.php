<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DaftarTiketTest extends TestCase
{
    use RefreshDatabase;

    private int $urutan = 0;

    private User $petugas;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
        $this->petugas = User::factory()->create(['peran' => Peran::Petugas]);
    }

    private function tiket(StatusTiket $status, Prioritas $prioritas, string $dibuat = '2026-11-02 08:00', string $deskripsi = 'Printer macet.'): Tiket
    {
        $tiket = Tiket::create([
            'nomor' => 'TK-2026-'.str_pad((string) ++$this->urutan, 4, '0', STR_PAD_LEFT),
            'deskripsi' => $deskripsi,
            'status' => $status,
            'prioritas' => $prioritas,
        ]);
        $tiket->forceFill(['created_at' => CarbonImmutable::parse($dibuat)])->saveQuietly();

        return $tiket;
    }

    /** @return list<string> */
    private function nomorDi(string $url): array
    {
        $nomor = [];
        $this->actingAs($this->petugas)->get($url)->assertOk()
            ->assertInertia(function (Assert $halaman) use (&$nomor) {
                $nomor = collect($halaman->toArray()['props']['tiket']['data'])->pluck('nomor')->sort()->values()->all();
            });

        return $nomor;
    }

    public function test_tab_bawaan_terbuka_tidak_memuat_tiket_ditutup(): void
    {
        $this->tiket(StatusTiket::Baru, Prioritas::Normal);
        $this->tiket(StatusTiket::Diproses, Prioritas::Normal);
        $this->tiket(StatusTiket::Selesai, Prioritas::Normal);
        $this->tiket(StatusTiket::Ditutup, Prioritas::Normal);

        $this->assertSame(['TK-2026-0001', 'TK-2026-0002', 'TK-2026-0003'], $this->nomorDi('/petugas/tiket'));
        $this->assertCount(4, $this->nomorDi('/petugas/tiket?tab=semua'));

        $this->actingAs($this->petugas)->get('/petugas/tiket')
            ->assertInertia(fn (Assert $halaman) => $halaman->where('filter.tab', 'terbuka')->where('jumlah.terbuka', 3));
    }

    public function test_kata_cari_yang_sama_dengan_label_status_atau_prioritas_ikut_mencocokkan_kolomnya(): void
    {
        $this->tiket(StatusTiket::Diproses, Prioritas::Normal, deskripsi: 'Monitor mati.');
        $this->tiket(StatusTiket::Baru, Prioritas::Darurat, deskripsi: 'SIMRS tidak bisa dibuka.');
        $this->tiket(StatusTiket::Baru, Prioritas::Normal, deskripsi: 'Keyboard rusak.');

        $this->assertSame(['TK-2026-0001'], $this->nomorDi('/petugas/tiket?tab=semua&q=Diproses'));
        $this->assertSame(['TK-2026-0002'], $this->nomorDi('/petugas/tiket?tab=semua&q=darurat'));
    }

    public function test_saringan_status_prioritas_dan_tanggal_bisa_digabung(): void
    {
        $this->tiket(StatusTiket::Baru, Prioritas::Tinggi, '2026-10-20 08:00');
        $this->tiket(StatusTiket::Baru, Prioritas::Tinggi, '2026-11-02 08:00');
        $this->tiket(StatusTiket::Baru, Prioritas::Rendah, '2026-11-02 09:00');
        $this->tiket(StatusTiket::Diproses, Prioritas::Tinggi, '2026-11-02 10:00');

        $this->assertSame(
            ['TK-2026-0002'],
            $this->nomorDi('/petugas/tiket?tab=semua&status=baru&prioritas=tinggi&dari=2026-11-01&sampai=2026-11-03'),
        );
    }

    public function test_nilai_saringan_yang_tidak_sah_diabaikan(): void
    {
        $this->tiket(StatusTiket::Baru, Prioritas::Normal);
        $this->tiket(StatusTiket::Diproses, Prioritas::Tinggi);

        $this->assertCount(2, $this->nomorDi('/petugas/tiket?tab=semua&status=hilang&prioritas=sedang&dari=2026-02-30&sampai=kemarin'));

        $this->actingAs($this->petugas)->get('/petugas/tiket?status=hilang&dari=2026-02-30')
            ->assertInertia(fn (Assert $halaman) => $halaman->where('filter.status', '')->where('filter.dari', ''));
    }
}
