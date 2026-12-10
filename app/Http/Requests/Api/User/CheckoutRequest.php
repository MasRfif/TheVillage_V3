<?php

namespace App\Http\Requests\Api\User;

use Illuminate\Foundation\Http\FormRequest;

class CheckoutRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'ticket_id' => ['required', 'integer', 'min:1'],
            'jumlah' => ['required', 'integer', 'min:1'],
            'payment_method_id' => ['required', 'integer', 'min:1'],
        ];
    }
}
