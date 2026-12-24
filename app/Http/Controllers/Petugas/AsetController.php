<?php

namespace App\Http\Controllers\Petugas;

use App\Enums\KondisiAset;
use App\Enums\StatusAset;
use App\Enums\JenisTiket;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Http\Requests\SimpanAsetRequest;
use App\Models\Aset;
use App\Models\Unit;
use App\Models\Tiket;
use App\Support\Pencarian;
use App\Support\Urutan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class AsetController extends Controller
{
    private const KATEGORI_UMUM = ['PC', 'Laptop', 'Monitor', 'Printer', 'Scanner', 'Switch', 'Router', 'Access point', 'Server', 'UPS'];

    private const KOLOM_URUT = ['kode', 'nama', 'merek', 'unit', 'kondisi', 'status', 'tiket'];

    private const KOLOM_CARI = ['kode_inventaris', 'nama', 'merek_tipe', 'nomor_seri', 'lokasi', 'unit.nama'];

    public function index(Request $request): Response
    {
        $cari = trim((string) $request->query('q', ''));
        $kategori = trim((string) $request->query('kategori', ''));
        $unitId = $request->integer('unit') ?: null;
        $kondisi = KondisiAset::tryFrom((string) $request->query('kondisi'));
        $status = StatusAset::tryFrom((string) $request->query('status'));
        $urutan = Urutan::dari($request, self::KOLOM_URUT);

        $aset = Aset::query()
            ->with('unit:id,nama')
            ->withCount(['tiket as tiket_enam_bulan' => fn (Builder $q) => $q->where('created_at', '>=', now()->subMonths(6))])
            ->when($cari !== '', fn (Builder $q) => Pencarian::terapkan($q, $cari, self::KOLOM_CARI))
            ->when($kategori !== '', fn (Builder $q) => $q->where('kategori', $kategori))
            ->when($unitId, fn (Builder $q, int $id) => $q->where('unit_id', $id))
            ->when($kondisi, fn (Builder $q, KondisiAset $k) => $q->where('kondisi', $k))
            ->when($status, fn (Builder $q, StatusAset $s) => $q->where('status', $s))
            ->tap(fn (Builder $q) => $this->urutkan($q, $urutan))
            ->when(! $urutan->aktif() && $cari !== '', fn (Builder $q) => Pencarian::dahulukanPersis($q, $cari, self::KOLOM_CARI))
            ->orderBy('kode_inventaris')
            ->paginate(20)
            ->withQueryString()
            ->through(fn (Aset $a) => [
                'id' => $a->id,
                'kode' => $a->kode_inventaris,
                'nama' => $a->nama,
                'merekTipe' => $a->merek_tipe,
                'unit' => $a->unit?->nama,
                'lokasi' => $a->lokasi,
                'kondisi' => $a->kondisi->label(),
                'kondisiNilai' => $a->kondisi->value,
                'status' => $a->status->label(),
                'statusNilai' => $a->status->value,
                'tidakDipakai' => $a->status === StatusAset::TidakDipakai,
                'tiketEnamBulan' => $a->tiket_enam_bulan,
            ]);

        return Inertia::render('petugas/inventaris/index', [
            'aset' => $aset,
            'filter' => [
                'q' => $cari,
                'kategori' => $kategori,
                'unit' => $unitId,
                'kondisi' => $kondisi?->value ?? '',
                'status' => $status?->value ?? '',
                'urut' => $urutan->kolom,
                'arah' => $urutan->arah,
            ],
            'adaAset' => Aset::exists(),
            'jumlahSemua' => Aset::count(),
            ...$this->pilihan(),
        ]);
    }

    /** Aset tanpa merek atau tanpa unit selalu di akhir, ke arah mana pun kolomnya diurutkan. */
    private function urutkan(Builder $query, Urutan $urutan): void
    {
        $arah = $urutan->sql();

        match ($urutan->kolom) {
            'kode' => $query->orderBy('kode_inventaris', $arah),
            'nama' => $query->orderBy('nama', $arah),
            'merek' => $query->orderByRaw('merek_tipe is null')->orderBy('merek_tipe', $arah),
            'unit' => $query->orderByRaw('unit_id is null')
                ->orderBy(Unit::select('nama')->whereColumn('unit.id', 'aset.unit_id'), $arah)
                ->orderBy('lokasi', $arah),
            'kondisi' => $query->orderByRaw(Urutan::menurutEnum('kondisi', KondisiAset::cases())." {$arah}"),
            'status' => $query->orderByRaw(Urutan::menurutEnum('status', StatusAset::cases())." {$arah}"),
            'tiket' => $query->orderBy('tiket_enam_bulan', $arah),
            default => null,
        };
    }

    public function create(): Response
    {
        return Inertia::render('petugas/inventaris/form', [
            'aset' => null,
            ...$this->pilihan(),
        ]);
    }

    public function store(SimpanAsetRequest $request): RedirectResponse
    {
        $aset = Aset::create($request->validated());
        $sukses = "Aset {$aset->kode_inventaris} ditambahkan.";

        // "Simpan dan tambah lagi": kembali ke form supaya serah terima banyak aset tidak bolak-balik.
        if ($request->boolean('tambah_lagi')) {
            return redirect()->route('petugas.inventaris.create')->with('sukses', $sukses);
        }

        return redirect()->route('petugas.inventaris.show', $aset)->with('sukses', $sukses);
    }

    public function show(Aset $aset): Response
    {
        $aset->load([
            'unit:id,nama',
            'jadwalPemeliharaan' => fn ($q) => $q->where('aktif', true)->orderBy('jatuh_tempo_berikutnya'),
        ]);

        $daftarTiket = $aset->tiket()
            ->with(['jenisKeluhan:id,nama', 'penanggungJawab:id,name'])
            ->latest()
            ->latest('id')
            ->limit(50)
            ->get();

        $pemeliharaanTerakhir = $aset->tiket()
            ->where('jenis', JenisTiket::Pemeliharaan)
            ->whereNotNull('waktu_selesai')
            ->max('waktu_selesai');

        $jadwal = $aset->jadwalPemeliharaan->first();

        return Inertia::render('petugas/inventaris/show', [
            'aset' => [
                'id' => $aset->id,
                'kode' => $aset->kode_inventaris,
                'nama' => $aset->nama,
                'kategori' => $aset->kategori,
                'merekTipe' => $aset->merek_tipe,
                'nomorSeri' => $aset->nomor_seri,
                'unit' => $aset->unit?->nama,
                'punyaUnit' => $aset->unit_id !== null,
                'lokasi' => $aset->lokasi,
                'kondisi' => $aset->kondisi->label(),
                'status' => $aset->status->label(),
                'tanggalPerolehan' => $aset->tanggal_perolehan?->translatedFormat('j F Y'),
                'keterangan' => $aset->keterangan,
            ],
            'ringkasan' => [
                'tiketEnamBulan' => $aset->tiket()->where('created_at', '>=', now()->subMonths(6))->count(),
                'tiketTerbuka' => $aset->tiket()->whereIn('status', [StatusTiket::Baru, StatusTiket::Diproses])->count(),
                'pemeliharaanTerakhir' => $pemeliharaanTerakhir
                    ? Carbon::parse($pemeliharaanTerakhir)->translatedFormat('j M Y')
                    : null,
            ],
            'jadwal' => $jadwal ? [
                'kegiatan' => $jadwal->kegiatan,
                'tanggal' => $jadwal->jatuh_tempo_berikutnya->translatedFormat('l, j F Y'),
                'interval' => $jadwal->interval_hari,
                'terlewat' => $jadwal->jatuh_tempo_berikutnya->isBefore(today()),
            ] : null,
            'riwayat' => $daftarTiket->map(fn (Tiket $t) => [
                'id' => $t->id,
                'nomor' => $t->nomor,
                'jenis' => $t->jenis->value,
                'ringkasan' => $t->jenisKeluhan?->nama ?? Str::limit($t->deskripsi, 80),
                'pelapor' => $t->nama_pelapor,
                'petugas' => $t->penanggungJawab?->name,
                'tanggal' => $t->created_at->translatedFormat('j M Y'),
                'status' => $t->status->value,
            ]),
        ]);
    }

    public function edit(Aset $aset): Response
    {
        return Inertia::render('petugas/inventaris/form', [
            'aset' => [
                'id' => $aset->id,
                'kode_inventaris' => $aset->kode_inventaris,
                'nama' => $aset->nama,
                'kategori' => $aset->kategori,
                'merek_tipe' => $aset->merek_tipe ?? '',
                'nomor_seri' => $aset->nomor_seri ?? '',
                'unit_id' => $aset->unit_id,
                'lokasi' => $aset->lokasi ?? '',
                'kondisi' => $aset->kondisi->value,
                'status' => $aset->status->value,
                'tanggal_perolehan' => $aset->tanggal_perolehan?->toDateString() ?? '',
                'keterangan' => $aset->keterangan ?? '',
            ],
            ...$this->pilihan(),
        ]);
    }

    public function update(SimpanAsetRequest $request, Aset $aset): RedirectResponse
    {
        $aset->update($request->validated());

        return redirect()->route('petugas.inventaris.show', $aset)
            ->with('sukses', "Perubahan aset {$aset->kode_inventaris} disimpan.");
    }

    /**
     * Daftar pilihan yang dipakai di halaman daftar dan form.
     */
    private function pilihan(): array
    {
        $kategoriTerpakai = Aset::query()->distinct()->orderBy('kategori')->pluck('kategori');

        return [
            'daftarUnit' => Unit::orderBy('nama')->get(['id', 'nama']),
            'daftarKategori' => $kategoriTerpakai->merge(self::KATEGORI_UMUM)->unique()->sort()->values(),
            'kategoriTerpakai' => $kategoriTerpakai,
            'pilihanKondisi' => collect(KondisiAset::cases())->map(fn (KondisiAset $k) => ['nilai' => $k->value, 'label' => $k->label()]),
            'pilihanStatus' => collect(StatusAset::cases())->map(fn (StatusAset $s) => ['nilai' => $s->value, 'label' => $s->label()]),
        ];
    }
}