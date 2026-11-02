<?php

namespace App\Http\Controllers\Unit;

use App\Actions\KirimLaporanUnit;
use App\Enums\CaraDitutup;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Http\Requests\KirimLaporanRequest;
use App\Models\Kategori;
use App\Models\Pengaturan;
use App\Models\Tiket;
use App\Support\HariKerja;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{

    public function index(Request $request): Response
    {
        $unitId = $request->user()->unit_id;
        $jumlah = min(max($request->integer('jumlah', 10), 10), 200);

        $dasar = Tiket::query()
            ->where('unit_id', $unitId)
            ->with(['jenisKeluhan:id,nama', 'penanggungJawab:id,name']);

        $perluKonfirmasi = (clone $dasar)
            ->where('status', StatusTiket::Selesai)
            ->latest('waktu_selesai')
            ->get();

        $lainnya = (clone $dasar)
            ->where('status', '!=', StatusTiket::Selesai)
            ->latest()
            ->latest('id')
            ->limit($jumlah + 1)
            ->get();

        return Inertia::render('unit/laporan/index', [
            'perluKonfirmasi' => $perluKonfirmasi->map(fn (Tiket $t) => $this->ringkas($t)),
            'laporan' => $lainnya->take($jumlah)->map(fn (Tiket $t) => $this->ringkas($t))->values(),
            'adaLagi' => $lainnya->count() > $jumlah,
            'jumlah' => $jumlah,
            'jumlahBerjalan' => Tiket::where('unit_id', $unitId)
                ->whereIn('status', [StatusTiket::Baru, StatusTiket::Diproses, StatusTiket::Selesai])
                ->count(),
        ]);
    }

    private function ringkas(Tiket $tiket): array
    {
        return [
            'id' => $tiket->id,
            'nomor' => $tiket->nomor,
            'ringkasan' => $tiket->jenisKeluhan?->nama ?? Str::limit($tiket->deskripsi, 80),
            'tanggal' => $tiket->created_at->translatedFormat('j M Y'),
            'status' => $tiket->statusAwam(),
            'petugas' => $tiket->penanggungJawab?->name,
        ];
    }
    
    public function create(): Response
    {
        $daftarKategori = Kategori::query()
            ->where('aktif', true)
            ->with(['jenisKeluhan' => fn ($q) => $q
                ->where('aktif', true)
                ->orderBy('id')
                ->select('id', 'kategori_id', 'nama', 'prioritas_bawaan', 'saran_pelapor')])
            ->orderBy('urutan')
            ->get(['id', 'nama_unit']);

        return Inertia::render('unit/laporan/kirim', [
            'daftarKategori' => $daftarKategori,
            'perkiraan' => Pengaturan::perkiraan(),
            'diLuarJamKerja' => ! HariKerja::dalamJamKerja(now()),
            'jamMulai' => (string) Pengaturan::nilai('jam_kerja_mulai'),
            'teleponTi' => Pengaturan::nilai('telepon_ti'),
        ]);
    }

    public function store(KirimLaporanRequest $request, KirimLaporanUnit $kirim): RedirectResponse
    {
        $tiket = $kirim->handle(
            $request->user(),
            $request->safe()->except('lampiran'),
            $request->file('lampiran'),
        );

        return redirect()->route('unit.laporan.terkirim', $tiket);
    }

    public function terkirim(Tiket $tiket): Response
    {
        Gate::authorize('lihat', $tiket);

        $tiket->load(['kategori:id,nama_unit', 'jenisKeluhan:id,nama']);

        $perkiraan = HariKerja::dalamJamKerja($tiket->created_at)
            ? (string) Pengaturan::nilai('perkiraan_'.$tiket->prioritas->value)
            : 'Laporan akan ditangani hari kerja berikutnya, mulai pukul '
                .str_replace(':', '.', (string) Pengaturan::nilai('jam_kerja_mulai')).'.';

        return Inertia::render('unit/laporan/terkirim', [
            'tiket' => [
                'nomor' => $tiket->nomor,
                'selesaiMandiri' => $tiket->cara_ditutup === CaraDitutup::Mandiri,
                'dilaporkan' => collect([$tiket->kategori?->nama_unit, $tiket->jenisKeluhan?->nama])->filter()->implode(', '),
                'perkiraan' => $perkiraan,
            ],
            'teleponTi' => Pengaturan::nilai('telepon_ti'),
        ]);
    }
}