<?php

namespace App\Http\Requests;

use App\Enums\KondisiAset;
use App\Enums\StatusAset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanAsetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'kode_inventaris' => ['required', 'string', 'max:50', Rule::unique('aset', 'kode_inventaris')->ignore($this->route('aset'))],
            'nama' => ['required', 'string', 'max:100'],
            'kategori' => ['required', 'string', 'max:50'],
            'merek_tipe' => ['nullable', 'string', 'max:100'],
            'nomor_seri' => ['nullable', 'string', 'max:100'],
            'unit_id' => ['nullable', 'integer', Rule::exists('unit', 'id')],
            'lokasi' => ['nullable', 'string', 'max:150'],
            'kondisi' => ['required', Rule::enum(KondisiAset::class)],
            'status' => ['required', Rule::enum(StatusAset::class)],
            'tanggal_perolehan' => ['nullable', 'date', 'before_or_equal:today'],
            'keterangan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'kode_inventaris.unique' => 'Kode inventaris ini sudah dipakai aset lain.',
            'tanggal_perolehan.before_or_equal' => 'Tanggal perolehan tidak boleh di masa depan.',
        ];
    }

    public function attributes(): array
    {
        return [
            'kode_inventaris' => 'kode inventaris',
            'merek_tipe' => 'merek dan tipe',
            'nomor_seri' => 'nomor seri',
            'unit_id' => 'unit',
            'tanggal_perolehan' => 'tanggal perolehan',
        ];
    }
}