<?php

namespace App\Http\Controllers\Petugas;

use App\Enums\CaraPenanganan;
use App\Enums\Prioritas;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Models\Tiket;
use App\Actions\TerimaTiket;
use App\Http\Requests\TerimaTiketRequest;
use App\Support\HariKerja;
use App\Support\Pencarian;
use App\Support\RiwayatPetugas;
use App\Support\Urutan;
use App\Actions\SelesaikanTiket;
use App\Enums\KejadianRiwayat;
use App\Http\Requests\SelesaikanTiketRequest;
use App\Models\Pengaturan;
use App\Actions\AlihkanTiket;
use App\Actions\TandaiSukuCadang;
use App\Actions\UbahPenanganan;
use App\Http\Requests\TungguSukuCadangRequest;
use App\Enums\Peran;
use App\Http\Requests\AlihkanTiketRequest;
use App\Http\Requests\UbahPenangananRequest;
use App\Models\Unit;
use App\Models\User;
use App\Enums\JenisTiket;
use Carbon\CarbonInterface;
use Illuminate\Http\RedirectResponse;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class TiketController extends Controller
{
    private const DAFTAR_TAB = ['terbuka', 'semua', 'baru', 'diproses', 'selesai', 'saya'];

    private const KOLOM_URUT = ['nomor', 'masuk', 'unit', 'keluhan', 'prioritas', 'kanal', 'status', 'petugas'];

    private const CARI_LONGGAR = ['nomor', 'nama_pelapor', 'unit.nama', 'jenisKeluhan.nama'];

    private const CARI_PERSIS = ['deskripsi'];

    public function index(Request $request): Response
    {
        $user = $request->user();
        $tab = in_array($request->query('tab'), self::DAFTAR_TAB, true) ? $request->query('tab') : 'terbuka';
        $cari = trim((string) $request->query('q', ''));
        $hanyaDarurat = $request->boolean('darurat');
        $statusTerbuka = [StatusTiket::Baru, StatusTiket::Diproses];

        // Nilai saringan yang tidak dikenal atau tanggal yang formatnya salah diabaikan.
        $saringStatus = StatusTiket::tryFrom((string) $request->query('status', ''));
        $saringPrioritas = Prioritas::tryFrom((string) $request->query('prioritas', ''));
        $dari = $this->tanggalSah($request->query('dari'));
        $sampai = $this->tanggalSah($request->query('sampai'));

        // Kata cari yang sama dengan label status atau prioritas ikut mencocokkan kolom itu.
        $kataCari = Str::lower($cari);
        $statusDariCari = StatusTiket::tryFrom($kataCari);
        $prioritasDariCari = Prioritas::tryFrom($kataCari);
        $cocokLabel = fn (Builder $q) => $q
            ->when($statusDariCari, fn (Builder $q, StatusTiket $s) => $q->orWhere('status', $s))
            ->when($prioritasDariCari, fn (Builder $q, Prioritas $p) => $q->orWhere('prioritas', $p));

        $urutan = Urutan::dari($request, self::KOLOM_URUT);

        $tiket = Tiket::query()
            ->with(['unit:id,nama', 'penanggungJawab:id,name', 'jenisKeluhan:id,prioritas_bawaan'])
            ->when($tab === 'terbuka', fn (Builder $q) => $q->whereIn('status', [...$statusTerbuka, StatusTiket::Selesai]))
            ->when($tab === 'baru', fn (Builder $q) => $q->where('status', StatusTiket::Baru))
            ->when($tab === 'diproses', fn (Builder $q) => $q->where('status', StatusTiket::Diproses))
            ->when($tab === 'selesai', fn (Builder $q) => $q->where('status', StatusTiket::Selesai))
            ->when($tab === 'saya', fn (Builder $q) => $q
                ->where('penanggung_jawab_id', $user->id)
                ->where('status', '!=', StatusTiket::Ditutup))
            ->when($hanyaDarurat, fn (Builder $q) => $q
                ->where('prioritas', Prioritas::Darurat)
                ->whereIn('status', $statusTerbuka))
            ->when($cari !== '', fn (Builder $q) => Pencarian::terapkan($q, $cari, self::CARI_LONGGAR, self::CARI_PERSIS, $cocokLabel))
            ->when($saringStatus, fn (Builder $q, StatusTiket $s) => $q->where('status', $s))
            ->when($saringPrioritas, fn (Builder $q, Prioritas $p) => $q->where('prioritas', $p))
            ->when($dari, fn (Builder $q, string $t) => $q->whereDate('created_at', '>=', $t))
            ->when($sampai, fn (Builder $q, string $t) => $q->whereDate('created_at', '<=', $t))
            ->tap(fn (Builder $q) => $this->urutkan($q, $urutan))
            ->when(! $urutan->aktif() && $cari !== '', fn (Builder $q) => Pencarian::dahulukanPersis($q, $cari, [...self::CARI_LONGGAR, ...self::CARI_PERSIS], $cocokLabel))
            ->when(! $urutan->aktif(), fn (Builder $q) => $q
                ->orderByRaw(Urutan::menurutEnum('status', StatusTiket::cases()))
                ->orderByRaw("CASE WHEN prioritas = 'darurat' THEN 0 ELSE 1 END"))
            ->latest()
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Tiket $t) => [
                'id' => $t->id,
                'nomor' => $t->nomor,
                'masuk' => $t->created_at->isToday()
                    ? $t->created_at->format('H.i')
                    : $t->created_at->translatedFormat('j M, H.i'),
                'sejak' => $t->status === StatusTiket::Baru ? $t->created_at->diffForHumans() : null,
                'unit' => $t->unit?->nama ?? '–',
                'keluhan' => Str::limit($t->deskripsi, 100),
                'prioritas' => $t->prioritas->value,
                'prioritasDariJenis' => $t->jenisKeluhan?->prioritas_bawaan === $t->prioritas,
                'kanal' => $t->kanal?->value,
                'status' => $t->status->value,
                'menungguSukuCadang' => $t->menunggu_suku_cadang_sejak !== null,
                'jadwal' => $t->cara_penanganan === CaraPenanganan::HariBerikutnya
                    ? $t->tanggal_jadwal?->translatedFormat('l, j M')
                    : null,
                'petugas' => $t->penanggungJawab?->name,
                'milikSaya' => $t->penanggung_jawab_id === $user->id,
                'pemeliharaan' => $t->jenis === JenisTiket::Pemeliharaan,
            ]);

        $perStatus = DB::table('tiket')
            ->selectRaw('status, count(*) as jumlah')
            ->groupBy('status')
            ->pluck('jumlah', 'status');

        $darurat = Tiket::where('prioritas', Prioritas::Darurat)->whereIn('status', $statusTerbuka);

        return Inertia::render('petugas/tiket/index', [
            'tiket' => $tiket,
            'filter' => [
                'tab' => $tab,
                'q' => $cari,
                'darurat' => $hanyaDarurat,
                'status' => $saringStatus?->value ?? '',
                'prioritas' => $saringPrioritas?->value ?? '',
                'dari' => $dari ?? '',
                'sampai' => $sampai ?? '',
                'urut' => $urutan->kolom,
                'arah' => $urutan->arah,
            ],
            'agenda' => $this->agenda($user),
            'tanggalKerjaBerikutnya' => HariKerja::berikutnya(today())->toDateString(),
            'jumlah' => [
                'terbuka' => (int) (($perStatus['baru'] ?? 0) + ($perStatus['diproses'] ?? 0) + ($perStatus['selesai'] ?? 0)),
                'semua' => (int) $perStatus->sum(),
                'baru' => (int) ($perStatus['baru'] ?? 0),
                'diproses' => (int) ($perStatus['diproses'] ?? 0),
                'selesai' => (int) ($perStatus['selesai'] ?? 0),
                'saya' => Tiket::where('penanggung_jawab_id', $user->id)
                    ->where('status', '!=', StatusTiket::Ditutup)
                    ->count(),
            ],
            'darurat' => [
                'terbuka' => (clone $darurat)->count(),
                'tanpaPetugas' => (clone $darurat)->whereNull('penanggung_jawab_id')->count(),
            ],
        ]);
    }

    /** Baris tanpa unit, kanal, atau petugas selalu di akhir, ke arah mana pun kolomnya diurutkan. */
    private function urutkan(Builder $query, Urutan $urutan): void
    {
        $arah = $urutan->sql();

        match ($urutan->kolom) {
            'nomor' => $query->orderBy('nomor', $arah),
            'masuk' => $query->orderBy('created_at', $arah),
            'unit' => $query->orderByRaw('unit_id is null')
                ->orderBy(Unit::select('nama')->whereColumn('unit.id', 'tiket.unit_id'), $arah),
            'keluhan' => $query->orderBy('deskripsi', $arah),
            'prioritas' => $query->orderByRaw(Urutan::menurutEnum('prioritas', array_reverse(Prioritas::cases()))." {$arah}"),
            'kanal' => $query->orderByRaw('kanal is null')->orderBy('kanal', $arah),
            'status' => $query->orderByRaw(Urutan::menurutEnum('status', StatusTiket::cases())." {$arah}"),
            'petugas' => $query->orderByRaw('penanggung_jawab_id is null')
                ->orderBy(User::select('name')->whereColumn('users.id', 'tiket.penanggung_jawab_id'), $arah),
            default => null,
        };
    }

    /** Jadwal lama yang belum diselesaikan ikut tampil supaya tidak terlupakan. */
    private function agenda(User $user): array
    {
        return Tiket::query()
            ->with(['unit:id,nama', 'jenisKeluhan:id,nama', 'penanggungJawab:id,name'])
            ->where('status', StatusTiket::Diproses)
            ->where('cara_penanganan', CaraPenanganan::HariBerikutnya)
            ->whereDate('tanggal_jadwal', '<=', today())
            ->orderBy('tanggal_jadwal')
            ->orderByRaw(Urutan::menurutEnum('prioritas', Prioritas::cases()))
            ->orderBy('id')
            ->get()
            ->map(fn (Tiket $t) => [
                'id' => $t->id,
                'nomor' => $t->nomor,
                'ringkasan' => $t->jenisKeluhan?->nama ?? Str::limit($t->deskripsi, 80),
                'unit' => $t->unit?->nama,
                'prioritas' => $t->prioritas->value,
                'petugas' => $t->penanggungJawab?->name,
                'milikSaya' => $t->penanggung_jawab_id === $user->id,
                'menungguSukuCadang' => $t->menunggu_suku_cadang_sejak !== null,
                'terlewatDari' => $t->tanggal_jadwal->isBefore(today())
                    ? $t->tanggal_jadwal->translatedFormat('l, j M')
                    : null,
            ])
            ->all();
    }

    /** Tanggal Y-m-d yang benar-benar ada di kalender, selain itu null. */
    private function tanggalSah(mixed $nilai): ?string
    {
        if (! is_string($nilai) || ! preg_match('/^\d{4}-\d{2}-\d{2}$/', $nilai)) {
            return null;
        }

        [$tahun, $bulan, $hari] = array_map('intval', explode('-', $nilai));

        return checkdate($bulan, $hari, $tahun) ? $nilai : null;
    }

    public function show(Request $request, Tiket $tiket): Response
    {
        $tiket->load([
            'unit:id,nama',
            'kategori:id,nama_petugas',
            'jenisKeluhan:id,nama,prioritas_bawaan',
            'aset:id,kode_inventaris,nama',
            'penanggungJawab:id,name,bidang',
            'penanganan',
            'lampiran',
            'riwayat.user:id,name',
        ]);

        $sudahSelesai = in_array($tiket->status, [StatusTiket::Selesai, StatusTiket::Ditutup]);

        $sukuCadang = $tiket->menunggu_suku_cadang_sejak ? [
            'sejak' => $tiket->menunggu_suku_cadang_sejak->translatedFormat('l, j M Y, H.i'),
            'lama' => $tiket->menunggu_suku_cadang_sejak->diffForHumans(now(), CarbonInterface::DIFF_ABSOLUTE),
            'keterangan' => $tiket->riwayat->where('kejadian', KejadianRiwayat::MenungguSukuCadang)->last()?->alasan,
        ] : null;

        return Inertia::render('petugas/tiket/show', [
            'tiket' => [
                'id' => $tiket->id,
                'nomor' => $tiket->nomor,
                'status' => $tiket->status->value,
                'prioritas' => $tiket->prioritas->value,
                'prioritasDariJenis' => $tiket->jenisKeluhan?->prioritas_bawaan === $tiket->prioritas,
                'ringkasan' => $tiket->jenisKeluhan?->nama ?? Str::limit($tiket->deskripsi, 80),
                'unit' => $tiket->unit?->nama,
                'pelapor' => $tiket->nama_pelapor,
                'masuk' => $tiket->created_at->translatedFormat('j M Y, H.i'),
                'kanal' => $tiket->kanal?->value,
                'kategori' => $tiket->kategori?->nama_petugas,
                'jenisKeluhan' => $tiket->jenisKeluhan?->nama,
                'aset' => $tiket->aset
                    ? ['id' => $tiket->aset->id, 'kode' => $tiket->aset->kode_inventaris, 'nama' => $tiket->aset->nama]
                    : null,
                'deskripsi' => $tiket->deskripsi,
                'lampiran' => $tiket->lampiran->map(fn ($l) => [
                    'id' => $l->id,
                    'nama' => $l->nama_file,
                    'tipe' => $l->tipe,
                    'ukuran' => $l->ukuran,
                    'url' => route('lampiran.show', $l),
                ]),
                'penanggungJawab' => $tiket->penanggungJawab ? [
                    'nama' => $tiket->penanggungJawab->name,
                    'bidang' => $tiket->penanggungJawab->bidang,
                    'milikSaya' => $tiket->penanggung_jawab_id === $request->user()->id,
                ] : null,
                'caraPenanganan' => $tiket->cara_penanganan?->value,
                'tanggalJadwal' => $tiket->tanggal_jadwal?->translatedFormat('l, j M Y'),
                'tanggalJadwalMentah' => $tiket->tanggal_jadwal?->toDateString(),
                'sukuCadang' => $sukuCadang,
                'diterima' => $tiket->waktu_diterima?->format('H.i'),
                'diterimaSetelah' => $tiket->waktu_diterima
                    ? $tiket->created_at->diffForHumans($tiket->waktu_diterima, CarbonInterface::DIFF_ABSOLUTE).' setelah masuk'
                    : null,
                'hasil' => $sudahSelesai && $tiket->penanganan ? [
                    'penyebab' => $tiket->penanganan->penyebab,
                    'tindakan' => $tiket->penanganan->tindakan,
                    'catatanTeknis' => $tiket->penanganan->catatan_teknis,
                ] : null,
                'batasKonfirmasi' => $tiket->batas_konfirmasi?->translatedFormat('l, j F Y'),
                'caraDitutup' => $tiket->cara_ditutup?->label(),
                'waktuDitutup' => $tiket->waktu_ditutup?->translatedFormat('l, j F Y, H.i'),
                'riwayat' => RiwayatPetugas::untuk($tiket),
                'pemeliharaan' => $tiket->jenis === JenisTiket::Pemeliharaan,
            ],
            'namaSaya' => $request->user()->name,
            'daftarPetugas' => User::query()
                ->where('peran', Peran::Petugas)
                ->where('aktif', true)
                ->when($tiket->penanggung_jawab_id, fn ($q, $id) => $q->whereKeyNot($id))
                ->orderBy('name')
                ->get(['id', 'name', 'bidang']),
            'tanggalKerjaBerikutnya' => HariKerja::berikutnya(today())->toDateString(),
        ]);
    }

    public function terima(TerimaTiketRequest $request, Tiket $tiket, TerimaTiket $aksi): RedirectResponse
    {
        $aksi->handle($tiket, $request->user(), $request->validated());

        return back()->with('sukses', "Tiket {$tiket->nomor} diterima. Kamu sekarang penanggung jawabnya.");
    }

    public function formSelesaikan(Request $request, Tiket $tiket): Response|RedirectResponse
    {
        if ($tiket->status !== StatusTiket::Diproses) {
            return redirect()->route('petugas.tiket.show', $tiket)
                ->with('sukses', 'Tiket ini tidak sedang diproses, jadi tidak bisa diselesaikan.');
        }

        $tiket->load(['unit:id,nama', 'jenisKeluhan:id,nama', 'penanggungJawab:id,name', 'penanganan', 'riwayat']);

        $pengembalian = $tiket->riwayat
            ->where('kejadian', KejadianRiwayat::Dikembalikan)
            ->last();

        return Inertia::render('petugas/tiket/selesaikan', [
            'tiket' => [
                'id' => $tiket->id,
                'nomor' => $tiket->nomor,
                'status' => $tiket->status->value,
                'prioritas' => $tiket->prioritas->value,
                'ringkasan' => $tiket->jenisKeluhan?->nama ?? Str::limit($tiket->deskripsi, 80),
                'unit' => $tiket->unit?->nama,
                'kanal' => $tiket->kanal?->value,
                'penanggungJawab' => $tiket->penanggungJawab?->name,
                'milikSaya' => $tiket->penanggung_jawab_id === $request->user()->id,
                'diterima' => $tiket->waktu_diterima?->translatedFormat('D j M, H.i'),
                'caraRencana' => $tiket->cara_penanganan?->value,
                'alasanDikembalikan' => $pengembalian?->alasan,
                'pemeliharaan' => $tiket->jenis === JenisTiket::Pemeliharaan,
                ],
            'awal' => $tiket->penanganan ? [
                'penyebab' => $tiket->penanganan->penyebab,
                'tindakan' => $tiket->penanganan->tindakan,
                'catatan_teknis' => $tiket->penanganan->catatan_teknis,
            ] : null,
            'batasHari' => max(1, (int) Pengaturan::nilai('batas_tutup_otomatis')),
        ]);
    }

    public function selesaikan(SelesaikanTiketRequest $request, Tiket $tiket, SelesaikanTiket $aksi): RedirectResponse
    {
        $aksi->handle($tiket, $request->user(), $request->validated());

        return redirect()->route('petugas.tiket.show', $tiket)
            ->with('sukses', 'Tiket diselesaikan. Unit akan diminta mengonfirmasi.');
    }

    public function alihkan(AlihkanTiketRequest $request, Tiket $tiket, AlihkanTiket $aksi): RedirectResponse
    {
        $tujuan = User::findOrFail($request->validated('penanggung_jawab_id'));

        $aksi->handle($tiket, $request->user(), $tujuan, $request->validated('alasan'));

        return back()->with('sukses', "Tiket dialihkan ke {$tujuan->name}.");
    }

    public function tungguSukuCadang(TungguSukuCadangRequest $request, Tiket $tiket, TandaiSukuCadang $aksi): RedirectResponse
    {
        $aksi->mulai($tiket, $request->user(), $request->validated('keterangan'));

        return back()->with('sukses', 'Tiket ditandai menunggu suku cadang. Waktu tunggu tidak dihitung untuk SLA.');
    }

    public function sukuCadangTersedia(Request $request, Tiket $tiket, TandaiSukuCadang $aksi): RedirectResponse
    {
        $aksi->selesai($tiket, $request->user());

        return back()->with('sukses', 'Suku cadang tersedia. Hitungan waktu tiket berjalan lagi.');
    }

    public function ubahPenanganan(UbahPenangananRequest $request, Tiket $tiket, UbahPenanganan $aksi): RedirectResponse
    {
        $aksi->handle($tiket, $request->user(), $request->validated());

        return back()->with('sukses', 'Cara penanganan diperbarui.');
    }
}