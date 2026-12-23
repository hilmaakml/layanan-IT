<?php

namespace Database\Seeders;

use App\Models\Unit;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $daftar = [
            ['IGD', 'Gedung A lantai 1'],
            ['Farmasi', 'Gedung A lantai 1'],
            ['Pendaftaran Rawat Jalan', 'Gedung A lantai 1'],
            ['Kasir', 'Gedung A lantai 1'],
            ['Poli Anak', 'Gedung B lantai 1'],
            ['Poli Penyakit Dalam', 'Gedung B lantai 1'],
            ['Radiologi', 'Gedung B lantai 1'],
            ['Laboratorium', 'Gedung B lantai 2'],
            ['Rawat Inap Melati', 'Gedung C lantai 2'],
        ];

        foreach ($daftar as [$nama, $lokasi]) {
            Unit::create(['nama' => $nama, 'lokasi' => $lokasi]);
        }

        $farmasi = Unit::where('nama', 'Farmasi')->first();
        
        User::create([
            'name' => 'Petugas Coba',
            'email' => 'petugas@pku.test',
            'password' => 'password',
            'peran' => 'petugas',
            'bidang' => 'Jaringan',
        ]);

        User::create([
            'name' => 'Petugas Dua',
            'email' => 'petugas2@pku.test',
            'password' => 'password',
            'peran' => 'petugas',
            'bidang' => 'Aplikasi dan SIMRS',
        ]);

        User::create([
            'name' => 'Farmasi',
            'email' => 'farmasi@pku.test',
            'password' => 'password',
            'peran' => 'unit',
            'unit_id' => $farmasi->id,
        ]);

        $this->call(DaftarKeluhanSeeder::class);
        
        if (app()->environment('local')) {
            $this->call(TiketContohSeeder::class);
            $this->call(AsetContohSeeder::class);
            $this->call(TiketRiwayatContohSeeder::class);
        }
    }
}
