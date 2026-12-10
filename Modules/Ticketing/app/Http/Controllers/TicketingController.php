<?php

namespace Modules\Ticketing\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Desa;
use App\Models\EventOrganizer;
use App\Models\PaymentMethod;
use App\Models\Tiket;
use App\Models\Transaksi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Ticketing\Actions\CheckoutTicket;
use Modules\Ticketing\Actions\TicketCheckoutConflict;
use Modules\Ticketing\Http\Requests\CheckoutWebRequest;
use Modules\Ticketing\Http\Requests\UpdateProfileRequest;

class TicketingController extends Controller
{
    public function profile(Request $request): Response
    {
        $user = $request->user()->load(['desa', 'phones']);

        return Inertia::render('Ticketing::profile', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role instanceof \BackedEnum ? $user->role->value : (string) $user->role,
                'id_desa' => $user->id_desa,
                'desa' => $user->desa ? [
                    'id' => $user->desa->id,
                    'nama_desa' => $user->desa->nama_desa,
                    'kabupaten' => $user->desa->kabupaten,
                ] : null,
                'alamat' => $user->alamat,
                'rt' => $user->rt,
                'rw' => $user->rw,
                'no_hp' => $user->phones->first()?->no_hp ?? '',
                'avatar_url' => $user->avatar_url,
            ],
            'desas' => Desa::query()
                ->orderBy('nama_desa')
                ->get(['id', 'nama_desa', 'kabupaten']),
            'tab' => $request->query('tab', 'tickets'),
            'tickets' => $user->tiketUsers()
                ->with(['tiket.event.images', 'tiket.event.lokasi', 'transaksi'])
                ->latest()
                ->get(),
            'transactions' => $user->transactions()
                ->with(['details.tiket.event.images', 'details.produk', 'payments.paymentMethod'])
                ->latest()
                ->get(),
            'pendingInvitations' => EventOrganizer::query()
                ->with(['event', 'inviter'])
                ->where('user_id', $user->id)
                ->where('status_member', 'PENDING')
                ->whereNotNull('invitation_token')
                ->latest()
                ->get()
                ->map(fn (EventOrganizer $inv) => [
                    'id' => $inv->id,
                    'token' => $inv->invitation_token,
                    'event_name' => $inv->event?->nama_event ?? 'Acara Desa',
                    'inviter_name' => $inv->inviter?->name ?? 'Penyelenggara',
                    'role_label' => EventOrganizer::roleLabel($inv->role_event),
                    'url' => route('organizer.invitations.show', ['token' => $inv->invitation_token]),
                ]),
        ]);
    }

    public function updateProfile(UpdateProfileRequest $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validated();
        $oldAvatar = $user->avatar;

        $updatePayload = [
            'name' => $data['name'],
            'id_desa' => $data['id_desa'] ?? null,
            'alamat' => $data['alamat'] ?? null,
            'rt' => $data['rt'] ?? null,
            'rw' => $data['rw'] ?? null,
        ];

        // Simpan foto baru terlebih dahulu sebelum menghapus foto lama agar data tetap aman jika upload gagal.
        if ($request->hasFile('avatar')) {
            $newAvatar = $request->file('avatar')->store('avatars', 'public');
            $updatePayload['avatar'] = $newAvatar;
            $user->update($updatePayload);

            if ($oldAvatar && $oldAvatar !== $newAvatar) {
                Storage::disk('public')->delete($oldAvatar);
            }
        } elseif (! empty($data['remove_avatar'])) {
            $updatePayload['avatar'] = null;
            $user->update($updatePayload);

            if ($oldAvatar) {
                Storage::disk('public')->delete($oldAvatar);
            }
        } else {
            $user->update($updatePayload);
        }

        if (array_key_exists('no_hp', $data)) {
            $phone = trim((string) ($data['no_hp'] ?? ''));
            $existingPhone = $user->phones()->first();

            if ($phone !== '') {
                if ($existingPhone) {
                    $existingPhone->update(['no_hp' => $phone]);
                } else {
                    $user->phones()->create(['no_hp' => $phone]);
                }
            } elseif ($existingPhone) {
                $existingPhone->delete();
            }
        }

        return redirect()
            ->route('profile', ['tab' => 'settings'])
            ->with('success', 'Profil berhasil diperbarui.');
    }

    public function checkout(int $ticketId): Response
    {
        $ticket = Tiket::with('event')->findOrFail($ticketId);

        return Inertia::render('Ticketing::checkout', [
            'ticket' => $ticket,
            'methods' => PaymentMethod::query()->where('status_metode', 'AKTIF')->get(),
        ]);
    }

    public function checkoutStore(
        CheckoutWebRequest $request,
        int $ticketId,
        CheckoutTicket $checkoutTicket,
    ): RedirectResponse {
        $data = $request->validated();
        $data['ticket_id'] = $ticketId;

        try {
            $transaction = $checkoutTicket->execute($request->user(), $data);
        } catch (TicketCheckoutConflict $exception) {
            throw ValidationException::withMessages(['jumlah' => $exception->getMessage()]);
        }

        $message = (float) $transaction->total_harga === 0.0
            ? 'Tiket gratis berhasil diterbitkan! Ini adalah bukti tiket resmi Anda.'
            : 'Pendaftaran tersimpan, lanjut ke invoice.';

        return redirect()->route('invoice.show', $transaction->id)
            ->with('success', $message);
    }

    public function invoice(Request $request, int $id): Response
    {
        $transaction = Transaksi::query()
            ->with([
                'user',
                'details.tiket.event.lokasi',
                'details.tiket.event.images',
                'details.tiket.event.category',
                'details.tiket.event.desa',
                'payments.paymentMethod',
                'tiketUsers.tiket',
            ])
            ->findOrFail($id);

        abort_unless($transaction->user_id === $request->user()->id, 403, 'Transaksi ini bukan milik Anda.');

        return Inertia::render('Ticketing::invoice', [
            'transaction' => $transaction,
            'payment' => $transaction->payments->first(),
        ]);
    }
}
