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
use App\Support\Urutan;
use App\Actions\KonfirmasiPenyelesaian;
use App\Actions\TolakPenyelesaian;
use App\Enums\Kanal;
use App\Enums\KejadianRiwayat;
use App\Enums\JenisTiket;
use App\Http\Requests\TolakPenyelesaianRequest;
use App\Models\RiwayatTiket;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class LaporanController extends Controller
{
    private const PILIHAN_URUT = ['terbaru', 'terlama', 'status', 'keluhan'];

    public function index(Request $request): Response
    {
        $unitId = $request->user()->unit_id;
        $jumlah = min(max($request->integer('jumlah', 10), 10), 200);
        $urut = in_array($request->query('urut'), self::PILIHAN_URUT, true) ? $request->query('urut') : 'terbaru';

        $dasar = Tiket::query()
            ->where('unit_id', $unitId)
            ->where('jenis', JenisTiket::Perbaikan)
            ->with(['jenisKeluhan:id,nama', 'penanggungJawab:id,name']);

        $perluKonfirmasi = (clone $dasar)
            ->where('status', StatusTiket::Selesai)
            ->latest('waktu_selesai')
            ->get();

        $lainnya = (clone $dasar)
            ->where('status', '!=', StatusTiket::Selesai)
            ->tap(fn (Builder $q) => match ($urut) {
                'terlama' => $q->oldest()->oldest('id'),
                'status' => $q->orderByRaw(Urutan::menurutEnum('status', StatusTiket::cases())),
                'keluhan' => $q->orderByRaw(
                    'COALESCE((SELECT nama FROM jenis_keluhan WHERE jenis_keluhan.id = tiket.jenis_keluhan_id), deskripsi)'
                ),
                default => null,
            })
            ->latest()
            ->latest('id')
            ->limit($jumlah + 1)
            ->get();

        return Inertia::render('unit/laporan/index', [
            'perluKonfirmasi' => $perluKonfirmasi->map(fn (Tiket $t) => $this->ringkas($t)),
            'laporan' => $lainnya->take($jumlah)->map(fn (Tiket $t) => $this->ringkas($t))->values(),
            'adaLagi' => $lainnya->count() > $jumlah,
            'jumlah' => $jumlah,
            'urut' => $urut,
            'jumlahBerjalan' => Tiket::where('unit_id', $unitId)
                ->where('jenis', JenisTiket::Perbaikan)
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

    public function create(Request $request): Response
    {
        $awal = null;

        if ($request->filled('dari')) {
            $asal = Tiket::find($request->integer('dari'));

            if ($asal && $request->user()->can('lihat', $asal)) {
                $awal = [
                    'kategori_id' => $asal->kategori_id,
                    'jenis_keluhan_id' => $asal->jenis_keluhan_id,
                    'deskripsi' => $asal->deskripsi,
                ];
            }
        }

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
            'awal' => $awal,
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

    public function show(Tiket $tiket): Response
    {
        Gate::authorize('lihat', $tiket);

        $tiket->load([
            'kategori:id,nama_unit',
            'jenisKeluhan:id,nama',
            'penanggungJawab:id,name,bidang',
            'penanganan',
            'lampiran',
            'riwayat.user:id,name',
        ]);

        $urutanLangkah = [
            StatusTiket::Baru->value => 0,
            StatusTiket::Diproses->value => 1,
            StatusTiket::Selesai->value => 2,
            StatusTiket::Ditutup->value => 3,
        ];

        $kejadianTerakhir = $tiket->riwayat->last()?->kejadian;

        return Inertia::render('unit/laporan/show', [
            'tiket' => [
                'id' => $tiket->id,
                'nomor' => $tiket->nomor,
                'ringkasan' => $tiket->jenisKeluhan?->nama ?? Str::limit($tiket->deskripsi, 80),
                'kategori' => $tiket->kategori?->nama_unit,
                'jenisKeluhan' => $tiket->jenisKeluhan?->nama,
                'deskripsi' => $tiket->deskripsi,
                'namaPelapor' => $tiket->nama_pelapor,
                'dikirim' => $tiket->created_at->translatedFormat('j M Y, H.i'),
                'status' => $tiket->statusAwam(),
                'langkah' => $urutanLangkah[$tiket->status->value],
                'caraDitutup' => $tiket->cara_ditutup?->value,
                'menungguKonfirmasi' => $tiket->status === StatusTiket::Selesai,
                'dikembalikan' => $tiket->status === StatusTiket::Diproses && $kejadianTerakhir === KejadianRiwayat::Dikembalikan,
                'batasKonfirmasi' => $tiket->batas_konfirmasi?->translatedFormat('l, j F Y'),
                'petugas' => $tiket->penanggungJawab
                    ? ['nama' => $tiket->penanggungJawab->name, 'bidang' => $tiket->penanggungJawab->bidang]
                    : null,
                'tindakan' => in_array($tiket->status, [StatusTiket::Selesai, StatusTiket::Ditutup])
                    ? $tiket->penanganan?->tindakan
                    : null,
                'lampiran' => $tiket->lampiran->map(fn ($l) => [
                    'id' => $l->id,
                    'nama' => $l->nama_file,
                    'tipe' => $l->tipe,
                    'ukuran' => $l->ukuran,
                    'url' => route('lampiran.show', $l),
                ]),
                'linimasa' => $this->linimasaUnit($tiket),
            ],
        ]);
    }

    public function konfirmasi(Request $request, Tiket $tiket, KonfirmasiPenyelesaian $aksi): RedirectResponse
    {
        Gate::authorize('konfirmasi', $tiket);

        $aksi->handle($tiket, $request->user());

        return back()->with('sukses', 'Terima kasih. Laporan ditutup sebagai sudah teratasi.');
    }

    public function tolak(TolakPenyelesaianRequest $request, Tiket $tiket, TolakPenyelesaian $aksi): RedirectResponse
    {
        $aksi->handle($tiket, $request->user(), $request->validated('alasan'));

        return back();
    }

    /**
     * Hanya kejadian yang relevan untuk unit. Perubahan prioritas, koreksi kategori,
     * dan pengalihan internal tidak ditampilkan (design_ts.md 5.14).
     */
    private function linimasaUnit(Tiket $tiket): array
    {
        return $tiket->riwayat
            ->map(function (RiwayatTiket $r) use ($tiket) {
                $teks = match ($r->kejadian) {
                    KejadianRiwayat::Dibuat => $tiket->kanal === Kanal::Web
                        ? 'Laporan dikirim oleh '.$tiket->nama_pelapor.'.'
                        : 'Laporan dicatat oleh petugas TI.',
                    KejadianRiwayat::Diterima => trim('Diterima '.$r->user?->name).'.',
                    KejadianRiwayat::MenungguSukuCadang => 'Menunggu suku cadang. Pengerjaan dilanjutkan setelah barang tersedia.',
                    KejadianRiwayat::SukuCadangTersedia => $r->alasan ? null : 'Suku cadang tersedia. Pengerjaan dilanjutkan.',
                    KejadianRiwayat::Diselesaikan => 'Selesai dikerjakan. Menunggu konfirmasi unit.',
                    KejadianRiwayat::Dikembalikan => 'Dikembalikan ke petugas: '.$r->alasan,
                    KejadianRiwayat::Ditutup => match ($r->nilai_baru) {
                        'dikonfirmasi' => 'Dikonfirmasi sudah teratasi.',
                        'otomatis' => 'Ditutup otomatis karena tidak dikonfirmasi.',
                        'mandiri' => 'Teratasi dengan saran awal, tanpa bantuan petugas.',
                        default => 'Laporan ditutup.',
                    },
                    default => null,
                };

                return $teks ? [
                    'id' => $r->id,
                    'waktu' => $r->created_at->translatedFormat('j M, H.i'),
                    'teks' => $teks,
                    'penting' => $r->kejadian === KejadianRiwayat::Dikembalikan,
                ] : null;
            })
            ->filter()
            ->values()
            ->all();
    }    

    }
