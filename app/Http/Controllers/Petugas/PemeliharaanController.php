<?php

namespace App\Http\Controllers\Petugas;

use App\Enums\JenisTiket;
use App\Enums\StatusAset;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanJadwalRequest;
use App\Http\Requests\CatatPemeliharaanRequest;
use App\Models\Aset;
use App\Models\JadwalPemeliharaan;
use App\Models\Tiket;
use App\Models\Unit;
use App\Models\User;
use App\Support\Urutan;
use App\Actions\CatatPemeliharaanManual;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class PemeliharaanController extends Controller
{
    private const KOLOM_URUT_RIWAYAT = ['tanggal', 'aset', 'unit', 'kegiatan', 'petugas'];

    public function index(Request $request): Response|RedirectResponse
    {
        // Tautan "Atur jadwal" dari detail aset: arahkan ke form yang sesuai.
        if ($asetId = $request->integer('aset')) {
            $jadwalAktif = JadwalPemeliharaan::where('aset_id', $asetId)->where('aktif', true)->value('id');

            return $jadwalAktif
                ? redirect()->route('petugas.pemeliharaan.jadwal.edit', $jadwalAktif)
                : redirect()->route('petugas.pemeliharaan.jadwal.create', ['aset' => $asetId]);
        }

        $tab = $request->query('tab') === 'riwayat' ? 'riwayat' : 'jadwal';
        $unitId = $request->integer('unit') ?: null;
        $kategori = trim((string) $request->query('kategori', ''));
        $dari = $request->date('dari');
        $sampai = $request->date('sampai');
        $urutan = Urutan::dari($request, self::KOLOM_URUT_RIWAYAT);

        return Inertia::render('petugas/pemeliharaan/index', [
            'jadwal' => $this->kelompokJadwal(),
            'riwayat' => $tab === 'riwayat' ? $this->riwayat($dari, $sampai, $unitId, $kategori, $urutan) : null,
            'filter' => [
                'tab' => $tab,
                'dari' => $dari?->toDateString() ?? '',
                'sampai' => $sampai?->toDateString() ?? '',
                'unit' => $unitId,
                'kategori' => $kategori,
                'urut' => $urutan->kolom,
                'arah' => $urutan->arah,
            ],
            'daftarAset' => $this->daftarAset(),
            'daftarUnit' => Unit::orderBy('nama')->get(['id', 'nama']),
            'kategoriAset' => Aset::query()->distinct()->orderBy('kategori')->pluck('kategori'),
            'hariIni' => today()->toDateString(),
            'sorot' => $request->integer('sorot') ?: null,
        ]);
    }

    public function create(Request $request): Response
    {
        return Inertia::render('petugas/pemeliharaan/jadwal', [
            'jadwal' => null,
            'daftarAset' => $this->daftarAset(),
            'asetAwal' => $request->integer('aset') ?: null,
            'hariIni' => today()->toDateString(),
            'konteks' => null,
        ]);
    }

    public function edit(JadwalPemeliharaan $jadwal): Response
    {
        abort_unless($jadwal->aktif, 404);

        $jadwal->load('aset:id,kode_inventaris,nama');
        $tiketTerakhir = $jadwal->tiket()->latest()->latest('id')->first(['id', 'nomor', 'status']);
        $terakhirDikerjakan = $jadwal->tiket()->where('status', StatusTiket::Ditutup)->max('waktu_ditutup');

        return Inertia::render('petugas/pemeliharaan/jadwal', [
            'jadwal' => [
                'id' => $jadwal->id,
                'asetId' => $jadwal->aset_id,
                'asetKode' => $jadwal->aset?->kode_inventaris,
                'asetNama' => $jadwal->aset?->nama,
                'kegiatan' => $jadwal->kegiatan,
                'interval' => $jadwal->interval_hari,
                'jatuhTempo' => $jadwal->jatuh_tempo_berikutnya->toDateString(),
            ],
            'daftarAset' => [],
            'asetAwal' => null,
            'hariIni' => today()->toDateString(),
            'konteks' => [
                'tiketTerakhir' => $tiketTerakhir
                    ? ['id' => $tiketTerakhir->id, 'nomor' => $tiketTerakhir->nomor, 'status' => $tiketTerakhir->status->value]
                    : null,
                'terakhirDikerjakan' => $terakhirDikerjakan ? Carbon::parse($terakhirDikerjakan)->translatedFormat('l, j F Y') : null,
            ],
        ]);
    }

    public function store(SimpanJadwalRequest $request): RedirectResponse
    {
        $jadwal = JadwalPemeliharaan::create([...$request->validated(), 'aktif' => true]);

        return redirect()->route('petugas.pemeliharaan.index', ['sorot' => $jadwal->id])
            ->with('sukses', 'Jadwal pemeliharaan ditambahkan.');
    }

    public function update(SimpanJadwalRequest $request, JadwalPemeliharaan $jadwal): RedirectResponse
    {
        $jadwal->update($request->safe()->except('aset_id'));

        return redirect()->route('petugas.pemeliharaan.index', ['sorot' => $jadwal->id])
            ->with('sukses', 'Jadwal pemeliharaan diperbarui.');
    }

    public function hentikan(JadwalPemeliharaan $jadwal): RedirectResponse
    {
        $jadwal->update(['aktif' => false]);

        return back()->with('sukses', 'Jadwal pemeliharaan dihentikan.');
    }

    public function catat(CatatPemeliharaanRequest $request, CatatPemeliharaanManual $aksi): RedirectResponse
    {
        $tiket = $aksi->handle($request->user(), $request->validated());

        return redirect('/petugas/pemeliharaan?tab=riwayat')
            ->with('sukses', "Pemeliharaan dicatat sebagai {$tiket->nomor}.");
    }

    private function daftarAset()
    {
        return Aset::query()
            ->where('status', '!=', StatusAset::TidakDipakai)
            ->with('unit:id,nama')
            ->withExists(['jadwalPemeliharaan as punya_jadwal' => fn (Builder $q) => $q->where('aktif', true)])
            ->orderBy('kode_inventaris')
            ->get()
            ->map(fn (Aset $a) => [
                'id' => $a->id,
                'kode' => $a->kode_inventaris,
                'nama' => $a->nama,
                'unit' => $a->unit?->nama,
                'punyaJadwal' => (bool) $a->punya_jadwal,
            ]);
    }

    /**
     * Jadwal aktif dikelompokkan: terlewat, 7 hari ke depan (hari ini sampai 6 hari lagi),
     * 30 hari ke depan, berikutnya.
     */
    private function kelompokJadwal(): array
    {
        $hariIni = today();
        $kelompok = ['terlewat' => [], 'tujuhHari' => [], 'tigaPuluhHari' => [], 'berikutnya' => []];

        $daftar = JadwalPemeliharaan::query()
            ->where('aktif', true)
            ->with([
                'aset:id,kode_inventaris,nama,unit_id',
                'aset.unit:id,nama',
                'tiket' => fn ($q) => $q
                    ->where('status', '!=', StatusTiket::Ditutup)
                    ->latest()
                    ->select('id', 'nomor', 'status', 'jadwal_pemeliharaan_id', 'created_at'),
            ])
            ->orderBy('jatuh_tempo_berikutnya')
            ->get();

        foreach ($daftar as $j) {
            $tanggal = $j->jatuh_tempo_berikutnya;

            $kunci = match (true) {
                $tanggal->lt($hariIni) => 'terlewat',
                $tanggal->lt($hariIni->copy()->addDays(7)) => 'tujuhHari',
                $tanggal->lt($hariIni->copy()->addDays(30)) => 'tigaPuluhHari',
                default => 'berikutnya',
            };

            $tiket = $j->tiket->first();

            $kelompok[$kunci][] = [
                'id' => $j->id,
                'asetId' => $j->aset_id,
                'asetKode' => $j->aset?->kode_inventaris,
                'asetNama' => $j->aset?->nama,
                'unit' => $j->aset?->unit?->nama,
                'kegiatan' => $j->kegiatan,
                'jatuhTempo' => $tanggal->translatedFormat('D, j M Y'),
                'jatuhTempoMentah' => $tanggal->toDateString(),
                'terlambatHari' => $kunci === 'terlewat' ? (int) $tanggal->diffInDays($hariIni) : null,
                'interval' => $j->interval_hari,
                'tiket' => $tiket ? ['id' => $tiket->id, 'nomor' => $tiket->nomor, 'status' => $tiket->status->value] : null,
            ];
        }

        return $kelompok;
    }

    private function riwayat($dari, $sampai, ?int $unitId, string $kategori, Urutan $urutan)
    {
        $arah = $urutan->sql();

        return Tiket::query()
            ->where('jenis', JenisTiket::Pemeliharaan)
            ->whereNotNull('waktu_selesai')
            ->with(['aset:id,kode_inventaris,nama', 'unit:id,nama', 'penanggungJawab:id,name'])
            ->when($dari, fn (Builder $q, $d) => $q->whereDate('waktu_selesai', '>=', $d))
            ->when($sampai, fn (Builder $q, $d) => $q->whereDate('waktu_selesai', '<=', $d))
            ->when($unitId, fn (Builder $q, int $id) => $q->where('unit_id', $id))
            ->when($kategori !== '', fn (Builder $q) => $q->whereHas('aset', fn (Builder $a) => $a->where('kategori', $kategori)))
            ->tap(fn (Builder $q) => match ($urutan->kolom) {
                'tanggal' => $q->orderBy('waktu_selesai', $arah),
                'aset' => $q->orderByRaw('aset_id is null')
                    ->orderBy(Aset::select('kode_inventaris')->whereColumn('aset.id', 'tiket.aset_id'), $arah),
                'unit' => $q->orderByRaw('unit_id is null')
                    ->orderBy(Unit::select('nama')->whereColumn('unit.id', 'tiket.unit_id'), $arah),
                'kegiatan' => $q->orderBy('deskripsi', $arah),
                'petugas' => $q->orderByRaw('penanggung_jawab_id is null')
                    ->orderBy(User::select('name')->whereColumn('users.id', 'tiket.penanggung_jawab_id'), $arah),
                default => null,
            })
            ->latest('waktu_selesai')
            ->latest('id')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Tiket $t) => [
                'id' => $t->id,
                'nomor' => $t->nomor,
                'tanggal' => $t->waktu_selesai->translatedFormat('j M Y'),
                'asetId' => $t->aset_id,
                'asetKode' => $t->aset?->kode_inventaris,
                'asetNama' => $t->aset?->nama,
                'unit' => $t->unit?->nama,
                'kegiatan' => $t->deskripsi,
                'petugas' => $t->penanggungJawab?->name,
            ]);
    }
}