<?php

namespace App\Http\Controllers\Petugas;

use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanUnitRequest;
use App\Models\Unit;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class UnitController extends Controller
{
    public function index(): Response
    {
        $daftarUnit = Unit::query()
            ->with(['users' => fn ($q) => $q->select('id', 'unit_id', 'email')])
            ->orderBy('nama')
            ->get(['id', 'nama', 'lokasi']);

        return Inertia::render('petugas/pengaturan/unit', [
            'daftarUnit' => $daftarUnit,
        ]);
    }

    public function store(SimpanUnitRequest $request): RedirectResponse
    {
        Unit::create($request->validated());

        return back()->with('sukses', 'Unit ditambahkan.');
    }

    public function update(SimpanUnitRequest $request, Unit $unit): RedirectResponse
    {
        $unit->update($request->validated());

        return back()->with('sukses', 'Perubahan unit disimpan.');
    }
}