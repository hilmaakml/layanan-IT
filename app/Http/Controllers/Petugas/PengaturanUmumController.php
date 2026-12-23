<?php

namespace App\Http\Controllers\Petugas;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanHariLiburRequest;
use App\Http\Requests\SimpanPengaturanUmumRequest;
use App\Models\HariLibur;
use App\Models\Pengaturan;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanUmumController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('petugas/pengaturan/umum', [
            'pengaturan' => [
                'perkiraan_darurat' => (string) Pengaturan::nilai('perkiraan_darurat'),
                'perkiraan_tinggi' => (string) Pengaturan::nilai('perkiraan_tinggi'),
                'perkiraan_normal' => (string) Pengaturan::nilai('perkiraan_normal'),
                'perkiraan_rendah' => (string) Pengaturan::nilai('perkiraan_rendah'),
                'batas_tutup_otomatis' => (int) Pengaturan::nilai('batas_tutup_otomatis'),
                'jam_kerja_mulai' => (string) Pengaturan::nilai('jam_kerja_mulai'),
                'jam_kerja_selesai' => (string) Pengaturan::nilai('jam_kerja_selesai'),
                'sabtu_hari_kerja' => (bool) Pengaturan::nilai('sabtu_hari_kerja'),
            ],
            'hariLibur' => HariLibur::query()
                ->whereYear('tanggal', '>=', now()->year)
                ->orderBy('tanggal')
                ->get(['id', 'tanggal', 'keterangan']),
        ]);
    }

    public function update(SimpanPengaturanUmumRequest $request): RedirectResponse
    {
        Pengaturan::simpan($request->validated());

        return back()->with('sukses', 'Pengaturan disimpan.');
    }

    public function storeHariLibur(SimpanHariLiburRequest $request): RedirectResponse
    {
        HariLibur::create($request->validated());

        return back()->with('sukses', 'Hari libur ditambahkan.');
    }

    public function destroyHariLibur(HariLibur $hariLibur): RedirectResponse
    {
        $hariLibur->delete();

        return back()->with('sukses', 'Hari libur dihapus.');
    }
}