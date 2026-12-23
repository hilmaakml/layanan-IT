<?php

namespace App\Http\Controllers\Petugas;

use App\Enums\Prioritas;
use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanJenisKeluhanRequest;
use App\Http\Requests\SimpanKategoriRequest;
use App\Models\JenisKeluhan;
use App\Models\Kategori;
use App\Models\Pengaturan;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class KeluhanController extends Controller
{
    public function index(): Response
    {
        $daftarKategori = Kategori::query()
            ->with(['jenisKeluhan' => fn ($q) => $q->orderBy('id')])
            ->orderBy('urutan')
            ->orderBy('id')
            ->get();

        $perkiraan = Pengaturan::perkiraan();
        
        return Inertia::render('petugas/pengaturan/keluhan', [
            'daftarKategori' => $daftarKategori,
            'perkiraan' => $perkiraan,
        ]);
    }

    public function store(SimpanJenisKeluhanRequest $request): RedirectResponse
    {
        JenisKeluhan::create($request->validated());

        return back()->with('sukses', 'Jenis keluhan ditambahkan.');
    }

    public function update(SimpanJenisKeluhanRequest $request, JenisKeluhan $jenisKeluhan): RedirectResponse
    {
        $jenisKeluhan->update($request->validated());

        return back()->with('sukses', 'Perubahan jenis keluhan disimpan.');
    }

    public function updateKategori(SimpanKategoriRequest $request, Kategori $kategori): RedirectResponse
    {
        $kategori->update($request->validated());

        return back()->with('sukses', 'Nama kategori disimpan.');
    }
}