<?php

namespace Modules\Organizer\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateOrganizerEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'desa_id' => ['sometimes', 'nullable', 'integer', 'exists:desa,id'],
            'new_desa' => ['nullable', 'array'],
            'new_desa.nama_desa' => ['nullable', 'string', 'max:255'],
            'new_desa.kecamatan' => ['nullable', 'string', 'max:255'],
            'new_desa.kabupaten' => ['nullable', 'string', 'max:255'],
            'new_desa.provinsi' => ['nullable', 'string', 'max:255'],
            'new_desa.alamat_desa' => ['nullable', 'string', 'max:500'],

            'category_id' => ['sometimes', 'nullable', 'integer', 'exists:event_categories,id'],
            'new_category' => ['nullable', 'array'],
            'new_category.nama_category' => ['nullable', 'string', 'max:255'],
            'new_category.deskripsi_category' => ['nullable', 'string', 'max:500'],

            'lokasi_id' => ['sometimes', 'nullable', 'integer', 'exists:lokasi_pin,id'],
            'new_lokasi' => ['nullable', 'array'],
            'new_lokasi.nama_tempat' => ['nullable', 'string', 'max:255'],
            'new_lokasi.alamat' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'string', 'max:500'],
            'new_lokasi.latitude' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'numeric', 'between:-90,90'],
            'new_lokasi.longitude' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'numeric', 'between:-180,180'],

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

            'tickets' => ['required_if:jenis_event,BERBAYAR', 'nullable', 'array', 'min:1'],
            'tickets.*.id' => ['nullable', 'integer'],
            'tickets.*.nama_tiket' => ['required_if:jenis_event,BERBAYAR', 'string', 'max:120'],
            'tickets.*.jenis_tiket' => ['nullable', Rule::in(['REGULER', 'VIP', 'EARLY_BIRD', 'PELAJAR', 'UMUM'])],
            'tickets.*.harga_tiket' => ['required_if:jenis_event,BERBAYAR', 'numeric', 'min:1000'],
            'tickets.*.qty' => ['required_if:jenis_event,BERBAYAR', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'tickets.required_if' => 'Acara berbayar wajib memiliki minimal 1 jenis tiket.',
            'tickets.min' => 'Tambahkan minimal 1 jenis tiket untuk acara berbayar.',
            'tickets.*.nama_tiket.required_if' => 'Nama tiket wajib diisi.',
            'tickets.*.harga_tiket.required_if' => 'Harga tiket wajib diisi.',
            'tickets.*.harga_tiket.min' => 'Harga tiket berbayar minimal Rp 1.000.',
            'tickets.*.qty.required_if' => 'Jumlah kuota tiket wajib diisi.',
            'tickets.*.qty.min' => 'Jumlah kuota tiket minimal 1.',
        ];
    }
}
