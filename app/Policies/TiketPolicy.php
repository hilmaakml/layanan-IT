<?php

namespace App\Policies;

use App\Models\Tiket;
use App\Models\User;

class TiketPolicy
{
    public function lihat(User $user, Tiket $tiket): bool
    {
        if ($user->isPetugas()) {
            return true;
        }

        return $user->unit_id !== null && $user->unit_id === $tiket->unit_id;
    }
}