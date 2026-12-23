<?php

namespace App\Policies;

use App\Models\Tiket;
use App\Models\User;
use App\Enums\JenisTiket;

class TiketPolicy
{
    public function lihat(User $user, Tiket $tiket): bool
    {
        if ($user->isPetugas()) {
            return true;
        }

        return $user->unit_id !== null
            && $user->unit_id === $tiket->unit_id
            && $tiket->jenis === JenisTiket::Perbaikan;

    }

    public function konfirmasi(User $user, Tiket $tiket): bool
    {
        return ! $user->isPetugas()
            && $user->unit_id !== null
            && $user->unit_id === $tiket->unit_id;
    }
}