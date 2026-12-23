<?php

namespace Tests\Feature;

use App\Enums\JenisTiket;
use App\Enums\Kanal;
use App\Enums\Peran;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DasborTest extends TestCase
{
    use RefreshDatabase;

    private int $urutan = 0;

    private function tiket(string $dibuat, array $atribut = []): Tiket
    {
        $tiket = Tiket::create([
            'nomor' => 'TK-2026-'.str_pad((string) ++$this->urutan, 4, '0', STR_PAD_LEFT),
            'deskripsi' => 'Contoh keluhan.',
            'kanal' => Kanal::Telepon,
            ...$atribut,
        ]);
        $tiket->forceFill(['created_at' => CarbonImmutable::parse($dibuat)])->saveQuietly();

        return $tiket;
    }

    public function test_ringkasan_dibandingkan_dengan_periode_sebelumnya_yang_sama_panjang(): void
    {
        $this->withoutVite();
        $this->travelTo(CarbonImmutable::parse('2026-11-04 10:00:00'));
        $petugas = User::factory()->create(['peran' => Peran::Petugas]);

        // Periode 4 minggu: 12 Oktober 00.00 sampai sekarang.
        $this->tiket('2026-10-20 08:00', ['kanal' => Kanal::Web, 'waktu_diterima' => '2026-10-20 08:30']);
        $this->tiket('2026-10-27 09:00');
        // Selesai mandiri: ikut dihitung, tapi tidak punya waktu diterima.
        $this->tiket('2026-11-02 07:00', ['kanal' => Kanal::Web, 'status' => StatusTiket::Ditutup, 'waktu_ditutup' => '2026-11-02 07:05']);
        // Tiket pemeliharaan tidak dihitung.
        $this->tiket('2026-10-21 08:00', ['jenis' => JenisTiket::Pemeliharaan, 'kanal' => null]);

        // Periode pembanding: rentang sama panjang tepat sebelum 12 Oktober.
        $this->tiket('2026-10-01 08:00', ['kanal' => Kanal::Web, 'waktu_diterima' => '2026-10-01 09:30']);
        $this->tiket('2026-10-08 08:00');
        // Di luar kedua periode.
        $this->tiket('2026-09-01 08:00');

        $this->actingAs($petugas)
            ->get('/petugas/dasbor?periode=4')
            ->assertOk()
            ->assertInertia(fn (Assert $halaman) => $halaman
                ->component('petugas/dasbor')
                ->where('angka.total', 3)
                ->where('angka.ditutup', 1)
                ->where('angka.rataDiterimaMenit', 30)
                ->where('angka.rataDiterima', '30 menit')
                ->where('angka.persenWeb', 67)
                ->where('pembanding.label', '4 minggu sebelumnya')
                ->where('pembanding.angka.total', 2)
                ->where('pembanding.angka.ditutup', 0)
                ->where('pembanding.angka.rataDiterimaMenit', 90)
                ->where('pembanding.angka.persenWeb', 50)
            );
    }

    public function test_periode_pembanding_tanpa_tiket_menghasilkan_nilai_kosong(): void
    {
        $this->withoutVite();
        $this->travelTo(CarbonImmutable::parse('2026-11-04 10:00:00'));
        $petugas = User::factory()->create(['peran' => Peran::Petugas]);

        $this->tiket('2026-11-03 08:00');

        $this->actingAs($petugas)
            ->get('/petugas/dasbor?periode=4')
            ->assertInertia(fn (Assert $halaman) => $halaman
                ->where('pembanding.angka.total', 0)
                ->where('pembanding.angka.rataDiterimaMenit', null)
                ->where('pembanding.angka.persenWeb', null)
            );
    }
}
