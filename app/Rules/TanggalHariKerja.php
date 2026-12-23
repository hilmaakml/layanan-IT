<?php

namespace App\Rules;

use App\Support\HariKerja;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Support\Carbon;

class TanggalHariKerja implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if ($value && ! HariKerja::adalahHariKerja(Carbon::parse($value))) {
            $fail('Tanggal itu bukan hari kerja. Pilih tanggal lain.');
        }
    }
}