<?php

namespace App\Actions;

use App\Enums\KejadianRiwayat;
use App\Enums\StatusTiket;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AlihkanTiket
{
    public function handle(Tiket $tiket, User $oleh, User $tujuan, string $alasan): void
    {
        DB::transaction(function () use ($tiket, $oleh, $tujuan, $alasan) {
            $tiket = Tiket::whereKey($tiket->id)->lockForUpdate()->with('penanggungJawab:id,name')->firstOrFail();

            if ($tiket->status !== StatusTiket::Diproses) {
                throw ValidationException::withMessages([
                    'penanggung_jawab_id' => 'Tiket ini sudah tidak berstatus Diproses. Muat ulang halaman untuk melihat statusnya.',
                ]);
            }

            $namaLama = $tiket->penanggungJawab?->name ?? '-';

            $tiket->update(['penanggung_jawab_id' => $tujuan->id]);

            $tiket->riwayat()->create([
                'kejadian' => KejadianRiwayat::Dialihkan,
                'nilai_lama' => Str::limit($namaLama, 100, ''),
                'nilai_baru' => Str::limit($tujuan->name, 100, ''),
                'alasan' => $alasan,
                'user_id' => $oleh->id,
            ]);
        });
    }
}