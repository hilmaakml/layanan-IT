<?php

namespace App\Http\Requests;

use App\Enums\Kanal;
use App\Enums\Prioritas;
use App\Models\JenisKeluhan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CatatTiketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    private function prioritasBawaan(): string
    {
        $jenis = $this->filled('jenis_keluhan_id') ? JenisKeluhan::find($this->integer('jenis_keluhan_id')) : null;

        return $jenis?->prioritas_bawaan->value ?? Prioritas::Normal->value;
    }

    public function rules(): array
    {
        $prioritasDiubah = $this->filled('prioritas') && $this->input('prioritas') !== $this->prioritasBawaan();

        return [
            'unit_id' => ['required', 'integer', Rule::exists('unit', 'id')],
            'nama_pelapor' => ['nullable', 'string', 'max:100'],
            'kategori_id' => ['required', 'integer', Rule::exists('kategori', 'id')->where('aktif', true)],
            'jenis_keluhan_id' => [
                'nullable', 'integer',
                Rule::exists('jenis_keluhan', 'id')
                    ->where('kategori_id', $this->input('kategori_id'))
                    ->where('aktif', true),
            ],
            'deskripsi' => ['required', 'string', 'max:2000'],
            'kanal' => ['required', Rule::in([Kanal::Telepon->value, Kanal::WhatsApp->value, Kanal::Kunjungan->value])],
            'aset_id' => ['nullable', 'integer', Rule::exists('aset', 'id')->where('unit_id', $this->input('unit_id'))],
            'prioritas' => ['nullable', Rule::enum(Prioritas::class)],
            'alasan_prioritas' => [Rule::requiredIf($prioritasDiubah), 'nullable', 'string', 'max:500'],
            'lampiran' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:10240'],
        ];
    }

    public function messages(): array
    {
        return [
            'unit_id.required' => 'Pilih unit pelapor.',
            'kategori_id.required' => 'Pilih kategori.',
            'deskripsi.required' => 'Tulis keluhannya seperti yang disampaikan pelapor.',
            'alasan_prioritas.required' => 'Tulis alasan mengubah prioritas.',
        ];
    }

    public function attributes(): array
    {
        return [
            'unit_id' => 'unit',
            'nama_pelapor' => 'nama pelapor',
            'kategori_id' => 'kategori',
            'jenis_keluhan_id' => 'jenis keluhan',
            'aset_id' => 'aset terkait',
            'alasan_prioritas' => 'alasan mengubah prioritas',
            'lampiran' => 'lampiran',
        ];
    }
}