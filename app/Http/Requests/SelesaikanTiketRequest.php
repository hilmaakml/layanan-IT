<?php

namespace App\Http\Requests;

use App\Enums\CaraPenanganan;
use App\Enums\JenisTiket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SelesaikanTiketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'cara_penanganan_aktual' => ['required', Rule::enum(CaraPenanganan::class)],
            'penyebab' => [
                Rule::requiredIf($this->route('tiket')->jenis === JenisTiket::Perbaikan),
                'nullable', 'string', 'max:2000',
            ],
            'tindakan' => ['required', 'string', 'max:2000'],
            'catatan_teknis' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function attributes(): array
    {
        return [
            'cara_penanganan_aktual' => 'cara penanganan aktual',
            'catatan_teknis' => 'catatan teknis',
        ];
    }
}