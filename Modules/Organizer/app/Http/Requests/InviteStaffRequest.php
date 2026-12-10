<?php

namespace Modules\Organizer\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InviteStaffRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'event_id' => ['required', 'integer', 'exists:events,id'],
            'email' => ['required_without:user_id', 'nullable', 'email', 'exists:users,email'],
            'user_id' => ['required_without:email', 'nullable', 'integer', 'exists:users,id'],
            'role_event' => ['required', Rule::in([
                'PENYELENGGARA',
                'PAYMENT_ADMIN',
                'TRAFFIC_ADMIN',
                'TICKET_ADMIN',
                'CONTENT_ADMIN',
                'VIEWER',
            ])],
            'status_member' => ['sometimes', Rule::in(['PENDING', 'AKTIF', 'NONAKTIF'])],
        ];
    }

    public function messages(): array
    {
        return [
            'email.required_without' => 'Masukkan alamat email calon staf.',
            'email.email' => 'Format alamat email tidak valid.',
            'email.exists' => 'Email tersebut belum terdaftar sebagai akun The Village.',
        ];
    }
}
