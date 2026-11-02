<?php

namespace App\Http\Requests;

use App\Enums\Prioritas;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanJenisKeluhanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $langkah = collect(preg_split('/\R/', (string) $this->input('saran_pelapor')))
            ->map(fn ($baris) => trim($baris))
            ->filter()
            ->values();

        $this->merge([
            'saran_pelapor' => $langkah->isEmpty() ? null : $langkah->implode("\n"),
        ]);
    }

    public function rules(): array
    {
        return [
            'kategori_id' => ['required', 'integer', Rule::exists('kategori', 'id')],
            'nama' => [
                'required', 'string', 'max:100',
                Rule::unique('jenis_keluhan', 'nama')
                    ->where('kategori_id', $this->input('kategori_id'))
                    ->ignore($this->route('jenisKeluhan')),
            ],
            'prioritas_bawaan' => ['required', Rule::enum(Prioritas::class)],
            'saran_pelapor' => ['nullable', 'string', 'max:2000'],
            'aktif' => ['required', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'kategori_id' => 'kategori',
            'nama' => 'nama jenis keluhan',
            'prioritas_bawaan' => 'prioritas bawaan',
            'saran_pelapor' => 'saran awal',
        ];
    }
}