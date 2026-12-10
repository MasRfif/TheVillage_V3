<?php

namespace App\Http\Requests\Api\Organizer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'desa_id' => ['sometimes', 'required', 'integer', 'exists:desa,id'],
            'category_id' => ['sometimes', 'required', 'integer', 'exists:event_categories,id'],
            'lokasi_id' => ['sometimes', 'nullable', 'integer', 'exists:lokasi_pin,id'],
            'nama_event' => ['sometimes', 'required', 'string', 'max:255'],
            'deskripsi' => ['sometimes', 'required', 'string'],
            'tanggal_mulai' => ['sometimes', 'required', 'date'],
            'tanggal_selesai' => ['sometimes', 'required', 'date', 'after_or_equal:tanggal_mulai'],
            'jenis_event' => ['sometimes', 'required', Rule::in(['GRATIS', 'BERBAYAR'])],
            'visibility_type' => ['sometimes', 'required', Rule::in(['PUBLIC', 'DESA_ONLY', 'RT_RW_ONLY'])],
            'target_rt' => ['sometimes', 'nullable', 'string', 'max:10'],
            'target_rw' => ['sometimes', 'nullable', 'string', 'max:10'],
            'max_peserta' => ['sometimes', 'required', 'integer', 'min:1'],
            'image' => ['sometimes', 'nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
