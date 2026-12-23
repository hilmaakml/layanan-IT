<?php

namespace Tests\Feature;

use App\Enums\Peran;
use App\Models\Aset;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SimpanAsetTest extends TestCase
{
    use RefreshDatabase;

    private function data(array $ubah = []): array
    {
        return array_merge([
            'kode_inventaris' => 'PRN-FAR-01',
            'nama' => 'Printer resep',
            'kategori' => 'Printer',
            'kondisi' => 'baik',
            'status' => 'dipakai',
        ], $ubah);
    }

    private function petugas(): User
    {
        return User::factory()->create(['peran' => Peran::Petugas]);
    }

    public function test_simpan_biasa_mengarah_ke_detail_aset(): void
    {
        $this->actingAs($this->petugas())
            ->post(route('petugas.inventaris.store'), $this->data())
            ->assertRedirect(route('petugas.inventaris.show', Aset::firstWhere('kode_inventaris', 'PRN-FAR-01')));

        $this->assertDatabaseCount('aset', 1);
    }

    public function test_simpan_dan_tambah_lagi_kembali_ke_form_dan_aset_tetap_tersimpan(): void
    {
        $this->actingAs($this->petugas())
            ->post(route('petugas.inventaris.store'), $this->data(['tambah_lagi' => true]))
            ->assertRedirect(route('petugas.inventaris.create'))
            ->assertSessionHas('sukses', 'Aset PRN-FAR-01 ditambahkan.');

        $this->assertDatabaseHas('aset', ['kode_inventaris' => 'PRN-FAR-01', 'unit_id' => null]);
    }

    public function test_kode_inventaris_duplikat_ditolak_dengan_pesan_di_field_kode(): void
    {
        $petugas = $this->petugas();
        $this->actingAs($petugas)->post(route('petugas.inventaris.store'), $this->data());

        $this->actingAs($petugas)
            ->from(route('petugas.inventaris.create'))
            ->post(route('petugas.inventaris.store'), $this->data(['nama' => 'Printer lain', 'tambah_lagi' => true]))
            ->assertRedirect(route('petugas.inventaris.create'))
            ->assertSessionHasErrors(['kode_inventaris' => 'Kode inventaris ini sudah dipakai aset lain.']);

        $this->assertDatabaseCount('aset', 1);
    }
}
