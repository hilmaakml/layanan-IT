<?php

namespace App\Http\Requests;

use App\Enums\Peran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AlihkanTiketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'penanggung_jawab_id' => [
                'required', 'integer',
                Rule::exists('users', 'id')
                    ->where('peran', Peran::Petugas->value)
                    ->where('aktif', true),
                Rule::notIn([$this->route('tiket')->penanggung_jawab_id]),
            ],
            'alasan' => ['required', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'penanggung_jawab_id.required' => 'Pilih petugas tujuan.',
            'penanggung_jawab_id.not_in' => 'Pilih petugas selain penanggung jawab saat ini.',
            'alasan.required' => 'Tulis alasan mengalihkan tiket.',
        ];
    }
}