<?php

namespace Tests\Feature\Settings;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ProfilDitutupTest extends TestCase
{
    use RefreshDatabase;

    #[TestWith(['get', '/settings/profile'])]
    #[TestWith(['patch', '/settings/profile'])]
    #[TestWith(['delete', '/settings/profile'])]
    #[TestWith(['get', '/settings/appearance'])]
    public function test_halaman_bawaan_tidak_bisa_dibuka(string $metode, string $alamat): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->{$metode}($alamat, $metode === 'get' ? [] : ['name' => 'Diubah', 'email' => 'diubah@example.com', 'password' => 'password'])
            ->assertNotFound();

        $this->assertDatabaseHas('users', ['id' => $user->id, 'name' => $user->name, 'email' => $user->email]);
    }

    public function test_alamat_settings_menuju_halaman_ganti_kata_sandi(): void
    {
        $this->actingAs(User::factory()->create())
            ->get('/settings')
            ->assertRedirect('/settings/security');
    }

    public function test_alamat_settings_tetap_perlu_masuk(): void
    {
        $this->get('/settings')->assertRedirect(route('login'));
    }
}
