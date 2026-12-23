<?php

namespace App\Http\Requests;

use App\Enums\StatusAset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CatatPemeliharaanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'aset_id' => ['required', 'integer', Rule::exists('aset', 'id')->whereNot('status', StatusAset::TidakDipakai->value)],
            'kegiatan' => ['required', 'string', 'max:150'],
            'tanggal' => ['required', 'date', 'before_or_equal:today'],
            'tindakan' => ['required', 'string', 'max:2000'],
            'catatan_teknis' => ['nullable', 'string', 'max:2000'],
        ];
    }

    public function messages(): array
    {
        return [
            'aset_id.required' => 'Pilih aset yang dirawat.',
            'tanggal.before_or_equal' => 'Tanggal pemeliharaan tidak boleh di masa depan.',
            'tindakan.required' => 'Tulis apa yang dikerjakan.',
        ];
    }

    public function attributes(): array
    {
        return ['catatan_teknis' => 'catatan teknis'];
    }
}