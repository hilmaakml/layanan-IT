<?php

namespace App\Actions;

use App\Models\Lampiran;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use Throwable;

class SimpanLampiran
{
    public function handle(Tiket $tiket, UploadedFile $file, User $user): ?Lampiran
    {
        try {
            $path = $file->store('lampiran/'.now()->format('Y/m'), 'local');

            if (! $path) {
                return null;
            }

            return $tiket->lampiran()->create([
                'nama_file' => Str::limit($file->getClientOriginalName(), 250, ''),
                'path' => $path,
                'tipe' => (string) $file->getMimeType(),
                'ukuran' => (int) $file->getSize(),
                'diunggah_oleh_id' => $user->id,
            ]);
        } catch (Throwable $e) {
            report($e);

            return null;
        }
    }
}