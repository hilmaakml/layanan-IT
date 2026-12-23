<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SimpanKategoriRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'nama_petugas' => ['required', 'string', 'max:50'],
            'nama_unit' => ['required', 'string', 'max:80'],
        ];
    }

    public function attributes(): array
    {
        return [
            'nama_petugas' => 'nama untuk petugas',
            'nama_unit' => 'nama untuk unit',
        ];
    }
}