<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TungguSukuCadangRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'keterangan' => ['required', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'keterangan.required' => 'Tulis suku cadang apa yang ditunggu.',
            'keterangan.max' => 'Keterangan paling banyak 500 karakter.',
        ];
    }
}
