<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TolakPenyelesaianRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('konfirmasi', $this->route('tiket'));
    }

    public function rules(): array
    {
        return [
            'alasan' => ['required', 'string', 'max:500'],
        ];
    }

    public function attributes(): array
    {
        return ['alasan' => 'keterangan'];
    }
}