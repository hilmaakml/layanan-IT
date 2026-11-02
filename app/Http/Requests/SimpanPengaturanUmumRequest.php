<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SimpanPengaturanUmumRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'perkiraan_darurat' => ['required', 'string', 'max:200'],
            'perkiraan_tinggi' => ['required', 'string', 'max:200'],
            'perkiraan_normal' => ['required', 'string', 'max:200'],
            'perkiraan_rendah' => ['required', 'string', 'max:200'],
            'batas_tutup_otomatis' => ['required', 'integer', 'between:1,14'],
            'jam_kerja_mulai' => ['required', 'date_format:H:i'],
            'jam_kerja_selesai' => ['required', 'date_format:H:i', 'after:jam_kerja_mulai'],
            'sabtu_hari_kerja' => ['required', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'perkiraan_darurat' => 'perkiraan Darurat',
            'perkiraan_tinggi' => 'perkiraan Tinggi',
            'perkiraan_normal' => 'perkiraan Normal',
            'perkiraan_rendah' => 'perkiraan Rendah',
            'batas_tutup_otomatis' => 'batas tutup otomatis',
            'jam_kerja_mulai' => 'jam mulai',
            'jam_kerja_selesai' => 'jam selesai',
        ];
    }
}