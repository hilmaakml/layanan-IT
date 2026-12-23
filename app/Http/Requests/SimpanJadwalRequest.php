<?php

namespace App\Http\Requests;

use App\Enums\StatusAset;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanJadwalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $jadwal = $this->route('jadwal');

        return [
            'aset_id' => array_filter([
                'required', 'integer',
                Rule::exists('aset', 'id')->whereNot('status', StatusAset::TidakDipakai->value),
                Rule::unique('jadwal_pemeliharaan', 'aset_id')->where('aktif', true)->ignore($jadwal),
                // Aset jadwal yang sudah ada tidak bisa diganti, hanya dihentikan lalu dibuat baru.
                $jadwal ? Rule::in([$jadwal->aset_id]) : null,
            ]),
            'kegiatan' => ['required', 'string', 'max:150'],
            'interval_hari' => ['required', 'integer', 'between:1,730'],
            'jatuh_tempo_berikutnya' => array_filter([
                'required', 'date',
                $jadwal ? null : 'after_or_equal:today',
            ]),
        ];
    }

    public function messages(): array
    {
        return [
            'aset_id.required' => 'Pilih aset yang dirawat.',
            'aset_id.unique' => 'Aset ini sudah punya jadwal aktif. Ubah jadwal yang ada, atau hentikan dulu.',
            'aset_id.in' => 'Untuk mengganti aset, hentikan jadwal ini lalu buat jadwal baru.',
            'jatuh_tempo_berikutnya.after_or_equal' => 'Tanggal jatuh tempo pertama tidak boleh sebelum hari ini.',
        ];
    }

    public function attributes(): array
    {
        return [
            'interval_hari' => 'interval',
            'jatuh_tempo_berikutnya' => 'tanggal jatuh tempo',
        ];
    }
}