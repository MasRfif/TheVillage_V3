<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Api\User\CheckoutRequest;
use App\Models\TiketUser;
use App\Models\Transaksi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Modules\Ticketing\Actions\CheckoutTicket;
use Modules\Ticketing\Actions\TicketCheckoutConflict;

class UserController extends ApiController
{
    public function profile(Request $request): JsonResponse
    {
        return response()->json([
            'data' => $request->user()->load(['desa', 'phones', 'organizerProfile', 'dompet']),
        ]);
    }

    public function tickets(Request $request): JsonResponse
    {
        $tickets = TiketUser::query()
            ->with(['tiket.event', 'transaksi'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($tickets);
    }

    public function transactions(Request $request): JsonResponse
    {
        $transactions = $request->user()
            ->transactions()
            ->with(['details.tiket.event', 'details.produk', 'payments.paymentMethod'])
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($transactions);
    }

    public function showTransaction(Request $request, int $id): JsonResponse
    {
        $transaction = Transaksi::query()
            ->with(['details.tiket.event', 'details.produk', 'payments.paymentMethod'])
            ->findOrFail($id);

        abort_unless($transaction->user_id === $request->user()->id, 403, 'Transaksi ini bukan milik Anda.');

        return response()->json(['data' => $transaction]);
    }

    public function checkout(CheckoutRequest $request): JsonResponse
    {
        $data = $request->validated();
        $checkoutTicket = app(CheckoutTicket::class);

        try {
            $transaction = $checkoutTicket->execute($request->user(), $data);
        } catch (TicketCheckoutConflict $exception) {
            return response()->json(['message' => $exception->getMessage()], 409);
        }

        return response()->json([
            'data' => $transaction->load(['details', 'payments', 'tiketUsers']),
        ], 201);
    }
}
