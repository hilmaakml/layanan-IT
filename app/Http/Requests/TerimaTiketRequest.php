<?php

namespace App\Http\Requests;

use App\Enums\CaraPenanganan;
use App\Enums\Prioritas;
use App\Support\HariKerja;
use Closure;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class TerimaTiketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // route sudah dijaga middleware peran:petugas
    }

    public function rules(): array
    {
        $prioritasAsal = $this->route('tiket')->prioritas->value;
        $prioritasBaru = $this->input('prioritas') ?: $prioritasAsal;
        $dijadwalkan = $this->input('cara_penanganan') === CaraPenanganan::HariBerikutnya->value;

        return [
            'cara_penanganan' => ['required', Rule::enum(CaraPenanganan::class)],
            'tanggal_jadwal' => [
                Rule::requiredIf($dijadwalkan),
                'nullable', 'date', 'after:today',
                function (string $atribut, mixed $nilai, Closure $gagal) use ($dijadwalkan) {
                    if ($dijadwalkan && $nilai && ! HariKerja::adalahHariKerja(Carbon::parse($nilai))) {
                        $gagal('Tanggal itu bukan hari kerja. Pilih tanggal lain.');
                    }
                },
            ],
            'alasan_jadwal' => [
                Rule::requiredIf($dijadwalkan && $prioritasBaru === Prioritas::Darurat->value),
                'nullable', 'string', 'max:500',
            ],
            'prioritas' => ['nullable', Rule::enum(Prioritas::class)],
            'alasan_prioritas' => [
                Rule::requiredIf($prioritasBaru !== $prioritasAsal),
                'nullable', 'string', 'max:500',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'tanggal_jadwal.required' => 'Pilih tanggal jadwal.',
            'tanggal_jadwal.after' => 'Tanggal jadwal harus setelah hari ini.',
            'alasan_jadwal.required' => 'Tulis alasan, karena tiket ini Darurat.',
            'alasan_prioritas.required' => 'Tulis alasan mengubah prioritas.',
        ];
    }

    public function attributes(): array
    {
        return [
            'cara_penanganan' => 'cara penanganan',
            'tanggal_jadwal' => 'tanggal jadwal',
            'alasan_jadwal' => 'alasan menjadwalkan',
            'alasan_prioritas' => 'alasan mengubah prioritas',
        ];
    }
}