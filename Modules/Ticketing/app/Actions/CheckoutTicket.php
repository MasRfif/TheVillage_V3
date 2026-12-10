<?php

namespace Modules\Ticketing\Actions;

use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\Tiket;
use App\Models\TiketUser;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CheckoutTicket
{
    public function execute(User $user, array $data): Transaksi
    {
        return DB::transaction(function () use ($data, $user): Transaksi {
            $ticket = Tiket::query()->lockForUpdate()->findOrFail($data['ticket_id']);

            if ($ticket->qty < $data['jumlah']) {
                throw new TicketCheckoutConflict('Stok tiket tidak mencukupi.');
            }

            if ($ticket->tanggal_exp !== null && $ticket->tanggal_exp->isPast()) {
                throw new TicketCheckoutConflict('Masa penjualan tiket telah berakhir.');
            }

            if ($ticket->event()->where('status_event', 'PUBLISHED')->doesntExist()) {
                throw new TicketCheckoutConflict('Acara belum tersedia untuk pembelian.');
            }

            $total = (float) $ticket->harga_tiket * $data['jumlah'];
            $isPaid = $total === 0.0;

            $paymentMethod = null;
            if (! $isPaid) {
                $paymentMethod = PaymentMethod::query()
                    ->where('status_metode', 'AKTIF')
                    ->findOrFail($data['payment_method_id']);
            } elseif (! empty($data['payment_method_id'])) {
                $paymentMethod = PaymentMethod::query()
                    ->where('status_metode', 'AKTIF')
                    ->find($data['payment_method_id']);
            }

            $transaction = Transaksi::create([
                'user_id' => $user->id,
                'tanggal_transaksi' => now(),
                'status_pembayaran' => $isPaid ? 'BERHASIL' : 'PENDING',
                'diskon' => 0,
                'total_harga' => $total,
                'is_paid' => $isPaid,
            ]);

            $transaction->details()->create([
                'tiket_id' => $ticket->id,
                'jumlah' => $data['jumlah'],
                'subtotal' => $total,
            ]);

            // Untuk tiket berbayar (atau bila metode bayar dikirim via API), catat record pembayaran.
            if ($paymentMethod !== null) {
                Payment::create([
                    'transaksi_id' => $transaction->id,
                    'payment_method_id' => $paymentMethod->id,
                    'tanggal_payment' => $isPaid ? now() : null,
                    'jumlah_bayar' => $total,
                    'status_payment' => $isPaid ? 'BERHASIL' : 'PENDING',
                    'kode_pembayaran' => 'PAY-'.Str::upper(Str::random(12)),
                ]);
            }

            $ticket->decrement('qty', $data['jumlah']);

            for ($index = 0; $index < $data['jumlah']; $index++) {
                $code = 'TV-'.Str::upper(Str::random(12));

                TiketUser::create([
                    'user_id' => $user->id,
                    'tiket_id' => $ticket->id,
                    'transaksi_id' => $transaction->id,
                    'kode_tiket' => $code,
                    'qr_code' => $code,
                    'status_tiket' => $isPaid ? 'AKTIF' : 'MENUNGGU_PEMBAYARAN',
                ]);
            }

            return $transaction;
        });
    }
}
