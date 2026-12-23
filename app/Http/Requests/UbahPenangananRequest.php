<?php

namespace App\Http\Requests;

use App\Enums\CaraPenanganan;
use App\Rules\TanggalHariKerja;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UbahPenangananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $dijadwalkan = $this->input('cara_penanganan') === CaraPenanganan::HariBerikutnya->value;

        return [
            'cara_penanganan' => ['required', Rule::enum(CaraPenanganan::class)],
            'tanggal_jadwal' => [
                Rule::excludeIf(! $dijadwalkan),
                'required', 'date', 'after:today', new TanggalHariKerja,
            ],
            'alasan' => ['required', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'tanggal_jadwal.required' => 'Pilih tanggal jadwal.',
            'tanggal_jadwal.after' => 'Tanggal jadwal harus setelah hari ini.',
            'alasan.required' => 'Tulis alasan mengubah penanganan.',
        ];
    }

    public function attributes(): array
    {
        return ['cara_penanganan' => 'cara penanganan', 'tanggal_jadwal' => 'tanggal jadwal'];
    }
}