<?php

namespace App\Http\Requests\Api\Organizer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AddTeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'event_id' => ['required', 'integer', 'exists:events,id'],
            'user_id' => ['required', 'integer', 'exists:users,id'],
            'role_event' => ['required', Rule::in([
                'PENYELENGGARA',
                'TICKET_ADMIN',
                'PAYMENT_ADMIN',
                'TRAFFIC_ADMIN',
                'CONTENT_ADMIN',
                'VIEWER',
            ])],
            'status_member' => ['sometimes', Rule::in(['PENDING', 'AKTIF', 'NONAKTIF'])],
        ];
    }
}
