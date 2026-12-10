<?php

namespace Modules\Ticketing\Http\Requests;

use App\Models\Tiket;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CheckoutWebRequest extends FormRequest
{
    public function rules(): array
    {
        $ticket = Tiket::find($this->route('ticketId'));
        $isFree = $ticket !== null && (float) $ticket->harga_tiket <= 0.0;

        return [
            'jumlah' => ['required', 'integer', 'min:1', ...($ticket ? ['max:'.$ticket->qty] : [])],
            'payment_method_id' => $isFree
                ? ['nullable', 'integer', Rule::exists('payment_methods', 'id')->where('status_metode', 'AKTIF')]
                : ['required', 'integer', Rule::exists('payment_methods', 'id')->where('status_metode', 'AKTIF')],
        ];
    }
}
