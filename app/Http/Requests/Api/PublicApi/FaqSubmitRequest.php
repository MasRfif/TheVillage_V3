<?php

namespace App\Http\Requests\Api\PublicApi;

use Illuminate\Foundation\Http\FormRequest;

class FaqSubmitRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'pertanyaan' => ['required', 'string', 'max:2000'],
        ];
    }
}
