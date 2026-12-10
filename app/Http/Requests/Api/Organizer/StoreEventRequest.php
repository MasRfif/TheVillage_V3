<?php

namespace App\Http\Requests\Api\Organizer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'desa_id' => ['required', 'integer', 'exists:desa,id'],
            'category_id' => ['required', 'integer', 'exists:event_categories,id'],
            'lokasi_id' => ['nullable', 'integer', 'exists:lokasi_pin,id'],
            'nama_event' => ['required', 'string', 'max:255'],
            'deskripsi' => ['required', 'string'],
            'tanggal_mulai' => ['required', 'date'],
            'tanggal_selesai' => ['required', 'date', 'after_or_equal:tanggal_mulai'],
            'jenis_event' => ['required', Rule::in(['GRATIS', 'BERBAYAR'])],
            'visibility_type' => ['required', Rule::in(['PUBLIC', 'DESA_ONLY', 'RT_RW_ONLY'])],
            'target_rt' => ['nullable', 'required_if:visibility_type,RT_RW_ONLY', 'string', 'max:10'],
            'target_rw' => ['nullable', 'required_if:visibility_type,RT_RW_ONLY', 'string', 'max:10'],
            'max_peserta' => ['required', 'integer', 'min:1'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ];
    }
}
