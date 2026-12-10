<?php

namespace Modules\EventVillage\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EventVillageRequest extends FormRequest
{
    public function rules(): array
    {
        $eventVillage = $this->route('eventVillage');

        return [
            'nama_event' => ['required', 'string', 'max:255'],
            'kategori' => ['required', 'string', 'max:100'],
            'tanggal_event' => ['required', 'date'],
            'lokasi' => ['required', 'string', 'max:255'],
            'harga_tiket' => ['required', 'string', 'regex:/^[0-9]{1,12}$/'],
            'berkas' => [$eventVillage ? 'nullable' : 'required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:2048'],
        ];
    }

    public function messages(): array
    {
        return [
            'nama_event.required' => 'Nama event wajib diisi.',
            'kategori.required' => 'Kategori event wajib diisi.',
            'tanggal_event.required' => 'Tanggal pelaksanaan wajib diisi.',
            'lokasi.required' => 'Lokasi area di The Village wajib diisi.',
            'harga_tiket.required' => 'Harga tiket wajib diisi.',
            'harga_tiket.regex' => 'Harga tiket hanya boleh berisi angka (isi 0 jika gratis).',
            'berkas.required' => 'Poster / berkas panduan event wajib diunggah.',
            'berkas.mimes' => 'Berkas harus berformat jpg, jpeg, png, atau pdf.',
            'berkas.max' => 'Ukuran berkas maksimal 2 MB.',
        ];
    }

    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }
}