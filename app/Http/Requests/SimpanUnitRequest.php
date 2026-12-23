<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanUnitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // akses sudah dijaga middleware peran:petugas di route
    }

    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:100', Rule::unique('unit', 'nama')->ignore($this->route('unit'))],
            'lokasi' => ['nullable', 'string', 'max:150'],
        ];
    }

    public function attributes(): array
    {
        return [
            'nama' => 'nama unit',
            'lokasi' => 'lokasi',
        ];
    }
}