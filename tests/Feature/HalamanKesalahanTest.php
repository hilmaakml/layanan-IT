<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;
use Tests\TestCase;

class HalamanKesalahanTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function petugas(): User
    {
        return User::factory()->create(['peran' => Peran::Petugas]);
    }

    public function test_alamat_yang_tidak_ada_menampilkan_halaman_kesalahan(): void
    {
        $this->get('/tidak-ada')
            ->assertNotFound()
            ->assertInertia(fn (Assert $page) => $page->component('kesalahan')->where('status', 404));
    }

    public function test_akun_unit_ditolak_di_halaman_petugas(): void
    {
        $unit = User::factory()->create(['peran' => Peran::Unit]);

        $this->actingAs($unit)->get('/petugas/tiket')
            ->assertForbidden()
            ->assertInertia(fn (Assert $page) => $page->component('kesalahan')->where('status', 403));
    }

    public function test_galat_server_menampilkan_halaman_kesalahan_hanya_di_luar_debug(): void
    {
        Route::get('/uji-galat', fn () => throw new RuntimeException('rahasia'));

        config(['app.debug' => false]);
        $this->get('/uji-galat')
            ->assertInternalServerError()
            ->assertDontSee('rahasia')
            ->assertInertia(fn (Assert $page) => $page->component('kesalahan')->where('status', 500));

        config(['app.debug' => true]);
        $this->get('/uji-galat')->assertInternalServerError()->assertSee('rahasia');
    }

    public function test_permintaan_json_tetap_dijawab_json(): void
    {
        $this->getJson('/tidak-ada')->assertNotFound()->assertHeader('content-type', 'application/json');
    }

    public function test_sesi_berakhir_mengembalikan_ke_halaman_semula_atau_ke_halaman_masuk(): void
    {
        Route::middleware('web')->post('/uji-sesi', fn () => abort(419));

        $this->from('/login')->post('/uji-sesi')->assertStatus(303)->assertRedirect(route('login'));

        $this->actingAs($this->petugas())->from('/petugas/tiket/catat')->post('/uji-sesi')
            ->assertStatus(303)
            ->assertRedirect('/petugas/tiket/catat');
    }

    public function test_tampilan_terang_dipakai_walau_kuki_lama_berisi_system(): void
    {
        $this->withUnencryptedCookie('appearance', 'system')->get('/login')
            ->assertOk()
            ->assertSee("const appearance = 'light'", false);
    }
}
