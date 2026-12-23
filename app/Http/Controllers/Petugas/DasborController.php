<?php

namespace App\Http\Controllers\Petugas;

use App\Enums\JenisTiket;
use App\Enums\Kanal;
use App\Enums\StatusTiket;
use App\Http\Controllers\Controller;
use App\Models\Aset;
use App\Models\JenisKeluhan;
use App\Models\Tiket;
use App\Models\Unit;
use Carbon\CarbonInterface;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DasborController extends Controller
{
    private const PILIHAN_PERIODE = [4, 12, 26];

    public function index(Request $request): Response
    {
        $jumlahMinggu = in_array($request->integer('periode'), self::PILIHAN_PERIODE, true) ? $request->integer('periode') : 12;
        $unitId = $request->integer('unit') ?: null;

        $mulai = now()->startOfWeek(CarbonInterface::MONDAY)->subWeeks($jumlahMinggu - 1);
        $selesai = now();

        // Semua angka hanya menghitung tiket perbaikan, disaring unit bila dipilih.
        $dasar = fn (): Builder => Tiket::query()
            ->where('jenis', JenisTiket::Perbaikan)
            ->when($unitId, fn (Builder $q, int $id) => $q->where('unit_id', $id));

        $dalamPeriode = fn (): Builder => $dasar()->whereBetween('created_at', [$mulai, $selesai]);

        // Periode pembanding: rentang yang sama panjang tepat sebelum periode ini.
        $selesaiSebelum = $mulai->copy()->subSecond();
        $mulaiSebelum = $mulai->copy()->subSeconds((int) $mulai->diffInSeconds($selesai, true));

        $kini = $this->ringkasan($dasar, $mulai, $selesai);
        $sebelum = $this->ringkasan($dasar, $mulaiSebelum, $selesaiSebelum);

        return Inertia::render('petugas/dasbor', [
            'filter' => ['periode' => $jumlahMinggu, 'unit' => $unitId],
            'rentang' => $mulai->translatedFormat('j F').' sampai '.$selesai->translatedFormat('j F Y'),
            'daftarUnit' => Unit::orderBy('nama')->get(['id', 'nama']),
            'angka' => [
                'total' => $kini['total'],
                'ditutup' => $kini['ditutup'],
                'rataDiterima' => $this->formatMenit($kini['rataDiterimaMenit']),
                'rataDiterimaMenit' => $kini['rataDiterimaMenit'],
                'persenWeb' => $kini['persenWeb'],
            ],
            'pembanding' => [
                'label' => "{$jumlahMinggu} minggu sebelumnya",
                'rentang' => $mulaiSebelum->translatedFormat('j F').' sampai '.$selesaiSebelum->translatedFormat('j F Y'),
                'angka' => $sebelum,
            ],
            'perMinggu' => $this->perMinggu($dalamPeriode(), $mulai, $jumlahMinggu),
            'perJenis' => $this->perJenis($dalamPeriode()),
            'perKanal' => $this->perKanal($dalamPeriode()),
            'asetTeratas' => $this->asetTeratas($dalamPeriode()),
        ]);
    }

    /**
     * Empat ukuran ringkas untuk satu rentang waktu.
     *
     * @param  Closure(): Builder  $dasar
     * @return array{total: int, ditutup: int, rataDiterimaMenit: ?int, persenWeb: ?int}
     */
    private function ringkasan(Closure $dasar, CarbonInterface $mulai, CarbonInterface $selesai): array
    {
        $dalamRentang = fn (): Builder => $dasar()->whereBetween('created_at', [$mulai, $selesai]);

        $total = $dalamRentang()->count();
        $lewatWeb = $dalamRentang()->where('kanal', Kanal::Web)->count();

        return [
            'total' => $total,
            'ditutup' => $dasar()
                ->where('status', StatusTiket::Ditutup)
                ->whereBetween('waktu_ditutup', [$mulai, $selesai])
                ->count(),
            'rataDiterimaMenit' => $this->rataMenitSampaiDiterima($dalamRentang()),
            'persenWeb' => $total > 0 ? (int) round($lewatWeb / $total * 100) : null,
        ];
    }

    /** Tiket selesai mandiri tidak punya waktu diterima, jadi tidak ikut dirata-rata. */
    private function rataMenitSampaiDiterima(Builder $query): ?int
    {
        $menit = $query
            ->whereNotNull('waktu_diterima')
            ->get(['created_at', 'waktu_diterima'])
            ->map(fn (Tiket $t) => abs($t->created_at->diffInMinutes($t->waktu_diterima)));

        return $menit->isEmpty() ? null : (int) round($menit->avg());
    }

    private function formatMenit(?int $rata): ?string
    {
        if ($rata === null) {
            return null;
        }

        if ($rata < 60) {
            return "{$rata} menit";
        }

        $jam = intdiv($rata, 60);
        $sisa = $rata % 60;

        return $sisa > 0 ? "{$jam} jam {$sisa} menit" : "{$jam} jam";
    }

    private function perMinggu(Builder $query, CarbonInterface $mulai, int $jumlahMinggu): array
    {
        $hitungan = $query
            ->pluck('created_at')
            ->countBy(fn ($waktu) => $waktu->copy()->startOfWeek(CarbonInterface::MONDAY)->toDateString());

        return collect(range(0, $jumlahMinggu - 1))
            ->map(function (int $i) use ($mulai, $hitungan) {
                $awal = $mulai->copy()->addWeeks($i);

                return [
                    'label' => $awal->translatedFormat('j M'),
                    'jumlah' => (int) ($hitungan[$awal->toDateString()] ?? 0),
                ];
            })
            ->all();
    }

    private function perJenis(Builder $query): array
    {
        $baris = $query->toBase()
            ->selectRaw('jenis_keluhan_id, count(*) as jumlah')
            ->groupBy('jenis_keluhan_id')
            ->orderByDesc('jumlah')
            ->get();

        $nama = JenisKeluhan::whereIn('id', $baris->pluck('jenis_keluhan_id')->filter())->pluck('nama', 'id');

        $semua = $baris->map(fn ($b) => [
            'nama' => $b->jenis_keluhan_id ? ($nama[$b->jenis_keluhan_id] ?? 'Jenis terhapus') : 'Tidak ada di daftar',
            'jumlah' => (int) $b->jumlah,
        ]);

        $teratas = $semua->take(8)->values();
        $sisa = $semua->slice(8);

        if ($sisa->isNotEmpty()) {
            $teratas->push([
                'nama' => "Lainnya ({$sisa->count()} jenis)",
                'jumlah' => $sisa->sum('jumlah'),
                'lainnya' => true,
            ]);
        }

        return $teratas->all();
    }

    private function perKanal(Builder $query): array
    {
        $hitungan = $query->toBase()
            ->selectRaw('kanal, count(*) as jumlah')
            ->groupBy('kanal')
            ->pluck('jumlah', 'kanal');

        return collect(Kanal::cases())
            ->map(fn (Kanal $k) => ['kanal' => $k->value, 'label' => $k->label(), 'jumlah' => (int) ($hitungan[$k->value] ?? 0)])
            ->all();
    }

    private function asetTeratas(Builder $query): array
    {
        $baris = $query->toBase()
            ->whereNotNull('aset_id')
            ->selectRaw('aset_id, count(*) as jumlah')
            ->groupBy('aset_id')
            ->orderByDesc('jumlah')
            ->limit(5)
            ->get();

        $aset = Aset::with('unit:id,nama')->whereIn('id', $baris->pluck('aset_id'))->get()->keyBy('id');

        return $baris->map(fn ($b) => [
            'id' => (int) $b->aset_id,
            'kode' => $aset[$b->aset_id]?->kode_inventaris ?? '-',
            'nama' => $aset[$b->aset_id]?->nama ?? '-',
            'unit' => $aset[$b->aset_id]?->unit?->nama,
            'jumlah' => (int) $b->jumlah,
        ])->all();
    }
}