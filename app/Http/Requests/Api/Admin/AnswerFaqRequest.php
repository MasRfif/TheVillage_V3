<?php

namespace App\Http\Requests\Api\Admin;

use Illuminate\Foundation\Http\FormRequest;

class AnswerFaqRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'faq_id' => ['required', 'integer', 'min:1'],
            'jawaban' => ['required', 'string', 'max:4000'],
        ];
    }
}
