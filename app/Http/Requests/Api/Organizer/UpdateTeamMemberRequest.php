<?php

namespace App\Http\Requests\Api\Organizer;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'role_event' => ['sometimes', 'required', Rule::in([
                'PENYELENGGARA',
                'TICKET_ADMIN',
                'PAYMENT_ADMIN',
                'TRAFFIC_ADMIN',
                'CONTENT_ADMIN',
                'VIEWER',
            ])],
            'status_member' => ['sometimes', 'required', Rule::in(['PENDING', 'AKTIF', 'NONAKTIF'])],
        ];
    }
}
