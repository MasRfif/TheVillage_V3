<?php

namespace Modules\EventVillage\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DeleteEventVillageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    public function rules(): array
    {
        return [];
    }
}
