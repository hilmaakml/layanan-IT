<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class KirimLaporanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->unit_id !== null;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(['selesai_mandiri' => $this->boolean('selesai_mandiri')]);
    }

    public function rules(): array
    {
        $selesaiMandiri = $this->boolean('selesai_mandiri');

        return [
            'nama_pelapor' => ['required', 'string', 'max:100'],
            'kategori_id' => ['required', 'integer', Rule::exists('kategori', 'id')->where('aktif', true)],
            'jenis_keluhan_id' => [
                Rule::requiredIf($selesaiMandiri),
                'nullable', 'integer',
                Rule::exists('jenis_keluhan', 'id')
                    ->where('kategori_id', $this->input('kategori_id'))
                    ->where('aktif', true),
            ],
            'deskripsi' => [Rule::requiredIf(! $selesaiMandiri), 'nullable', 'string', 'max:2000'],
            'selesai_mandiri' => ['boolean'],
            'lampiran' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:10240'],
        ];
    }

    public function attributes(): array
    {
        return [
            'nama_pelapor' => 'nama pelapor',
            'kategori_id' => 'bagian masalah',
            'jenis_keluhan_id' => 'jenis keluhan',
            'deskripsi' => 'cerita masalah',
            'lampiran' => 'foto',
        ];
    }
}