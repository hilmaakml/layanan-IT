<?php

namespace App\Http\Controllers;

use App\Models\Lampiran;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LampiranController extends Controller
{
    public function show(Lampiran $lampiran): StreamedResponse
    {
        Gate::authorize('lihat', $lampiran->tiket);

        abort_unless(Storage::disk('local')->exists($lampiran->path), 404);

        return Storage::disk('local')->response($lampiran->path, $lampiran->nama_file);
    }
}