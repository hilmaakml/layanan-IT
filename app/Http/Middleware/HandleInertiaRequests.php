<?php

namespace App\Http\Middleware;

use App\Enums\StatusTiket;
use App\Models\JadwalPemeliharaan;
use App\Models\Tiket;
use App\Models\Pengaturan;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            'namaUnit' => fn () => $request->user()?->unit?->nama,
            'lencana' => fn () => $request->user()?->isPetugas() ? [
                'tiketBaru' => Tiket::where('status', StatusTiket::Baru)->count(),
                'pemeliharaanTerlewat' => JadwalPemeliharaan::where('aktif', true)
                    ->whereDate('jatuh_tempo_berikutnya', '<', today())
                    ->count(),
            ] : null,
            'sukses' => fn () => $request->session()->get('sukses'),
            'teleponTi' => fn () => Pengaturan::nilai('telepon_ti'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
