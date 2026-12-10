<?php

namespace Modules\Organizer\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOrganizerEventRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'desa_id' => ['required_without:new_desa.nama_desa', 'nullable', 'integer', 'exists:desa,id'],
            'new_desa' => ['nullable', 'array'],
            'new_desa.nama_desa' => ['required_without:desa_id', 'nullable', 'string', 'max:255'],
            'new_desa.kecamatan' => ['nullable', 'string', 'max:255'],
            'new_desa.kabupaten' => ['nullable', 'string', 'max:255'],
            'new_desa.provinsi' => ['nullable', 'string', 'max:255'],
            'new_desa.alamat_desa' => ['nullable', 'string', 'max:500'],

            'category_id' => ['required_without:new_category.nama_category', 'nullable', 'integer', 'exists:event_categories,id'],
            'new_category' => ['nullable', 'array'],
            'new_category.nama_category' => ['required_without:category_id', 'nullable', 'string', 'max:255'],
            'new_category.deskripsi_category' => ['nullable', 'string', 'max:500'],

            'lokasi_id' => ['nullable', 'integer', 'exists:lokasi_pin,id'],
            'new_lokasi' => ['nullable', 'array'],
            'new_lokasi.nama_tempat' => ['nullable', 'string', 'max:255'],
            'new_lokasi.alamat' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'string', 'max:500'],
            'new_lokasi.latitude' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'numeric', 'between:-90,90'],
            'new_lokasi.longitude' => ['required_with:new_lokasi.nama_tempat', 'nullable', 'numeric', 'between:-180,180'],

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

            'tickets' => ['required_if:jenis_event,BERBAYAR', 'nullable', 'array', 'min:1'],
            'tickets.*.nama_tiket' => ['required_if:jenis_event,BERBAYAR', 'string', 'max:120'],
            'tickets.*.jenis_tiket' => ['nullable', Rule::in(['REGULER', 'VIP', 'EARLY_BIRD', 'PELAJAR', 'UMUM'])],
            'tickets.*.harga_tiket' => ['required_if:jenis_event,BERBAYAR', 'numeric', 'min:1000'],
            'tickets.*.qty' => ['required_if:jenis_event,BERBAYAR', 'integer', 'min:1'],
        ];
    }

    public function messages(): array
    {
        return [
            'desa_id.required_without' => 'Pilih desa yang tersedia atau tambahkan nama desa baru.',
            'new_desa.nama_desa.required_without' => 'Nama desa baru wajib diisi jika tidak memilih dari daftar.',
            'category_id.required_without' => 'Pilih kategori yang tersedia atau tambahkan kategori baru.',
            'new_category.nama_category.required_without' => 'Nama kategori baru wajib diisi jika tidak memilih dari daftar.',
            'new_lokasi.alamat.required_with' => 'Alamat lokasi baru wajib diisi.',
            'new_lokasi.latitude.required_with' => 'Titik lokasi pada peta wajib dipilih.',
            'new_lokasi.longitude.required_with' => 'Titik lokasi pada peta wajib dipilih.',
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
