<?php

namespace App\Http\Controllers\Petugas;

use App\Actions\CatatTiketPetugas;
use App\Enums\StatusAset;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Http\Requests\CatatTiketRequest;
use App\Models\Aset;
use App\Models\Kategori;
use App\Models\Tiket;
use App\Models\Unit;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CatatTiketController extends Controller
{
    public function create(Request $request): Response
    {

        $awal = null;

        if ($request->filled('aset')) {
            $aset = Aset::find($request->integer('aset'));

            if ($aset && $aset->unit_id) {
                $awal = ['unit_id' => $aset->unit_id, 'aset_id' => $aset->id];
            }
        }

        return Inertia::render('petugas/tiket/catat', [
            'daftarUnit' => Unit::orderBy('nama')->get(['id', 'nama', 'lokasi']),
            'daftarKategori' => Kategori::query()
                ->where('aktif', true)
                ->with(['jenisKeluhan' => fn ($q) => $q
                    ->where('aktif', true)
                    ->orderBy('id')
                    ->select('id', 'kategori_id', 'nama', 'prioritas_bawaan')])
                ->orderBy('urutan')
                ->get(['id', 'nama_petugas']),
            'daftarAset' => Aset::query()
                ->where('status', '!=', StatusAset::TidakDipakai)
                ->orderBy('kode_inventaris')
                ->get(['id', 'kode_inventaris', 'nama', 'unit_id']),
            'tercatat' => $request->session()->get('tercatat'),
            'awal' => $awal,
        ]);
    }

    /**
     * Tiket yang masih terbuka dari unit dan kategori yang sama. Hanya untuk peringatan
     * di form catat tiket, tidak memblokir penyimpanan.
     */
    public function serupa(Request $request): JsonResponse
    {
        $data = $request->validate([
            'unit_id' => ['required', 'integer'],
            'kategori_id' => ['required', 'integer'],
        ]);

        $tiket = Tiket::query()
            ->where('unit_id', $data['unit_id'])
            ->where('kategori_id', $data['kategori_id'])
            ->whereIn('status', [StatusTiket::Baru, StatusTiket::Diproses])
            ->latest('id')
            ->limit(3)
            ->get(['id', 'nomor']);

        return response()->json($tiket);
    }

    public function store(CatatTiketRequest $request, CatatTiketPetugas $aksi): RedirectResponse
    {
        $tiket = $aksi->handle(
            $request->user(),
            $request->safe()->except('lampiran'),
            $request->file('lampiran'),
        );

        return redirect()
            ->route('petugas.tiket.catat')
            ->with('tercatat', ['id' => $tiket->id, 'nomor' => $tiket->nomor]);
    }
}