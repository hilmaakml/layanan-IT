<?php

namespace App\Support;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

final class HalamanKesalahan
{
    private const STATUS = [403, 404, 429, 500, 503];

    public static function untuk(Response $response, Request $request): Response
    {
        $status = $response->getStatusCode();

        if ($request->expectsJson()) {
            return $response;
        }

        if ($status === 419) {
            return self::sesiBerakhir($request);
        }

        // Saat debug, halaman galat Laravel lebih berguna daripada pesan untuk pemakai.
        if (! in_array($status, self::STATUS, true) || ($status === 500 && config('app.debug'))) {
            return $response;
        }

        try {
            return Inertia::render('kesalahan', ['status' => $status])->toResponse($request)->setStatusCode($status);
        } catch (Throwable) {
            return $response;
        }
    }

    /** Kembali ke halaman semula, bukan ke halaman kesalahan, supaya isian formulir tidak hilang. */
    private static function sesiBerakhir(Request $request): Response
    {
        $masuk = $request->user() !== null;

        Inertia::flash('toast', [
            'type' => 'error',
            'message' => $masuk ? 'Halaman terlalu lama dibuka. Coba kirim sekali lagi.' : 'Sesi berakhir. Silakan masuk lagi.',
        ]);

        return $masuk ? back(303) : redirect()->route('login', status: 303);
    }
}
