<?php

namespace Tests\Feature\Api;

use App\Models\PaymentMethod;
use App\Models\Tiket;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserApiTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected string $token;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
        $this->user = User::where('email', 'user@village.test')->firstOrFail();
        $this->token = $this->user->createToken('user-api-test')->plainTextToken;
    }

    public function test_profile_tickets_and_transactions_are_limited_to_the_authenticated_user(): void
    {
        $this->withToken($this->token)
            ->getJson('/api/profile')
            ->assertOk()
            ->assertJsonPath('data.email', $this->user->email);

        $this->withToken($this->token)->getJson('/api/my-tickets')->assertOk();
        $this->withToken($this->token)->getJson('/api/my-transactions')->assertOk();

        $otherUser = User::factory()->create();
        $transaction = Transaksi::create([
            'user_id' => $otherUser->id,
            'tanggal_transaksi' => now(),
            'status_pembayaran' => 'PENDING',
            'total_harga' => 1000,
        ]);

        $this->withToken($this->token)
            ->getJson("/api/my-transactions/{$transaction->id}")
            ->assertForbidden();
    }

    public function test_checkout_decrements_stock_and_creates_transaction_payment_and_tickets(): void
    {
        $ticket = Tiket::firstOrFail();
        $paymentMethod = PaymentMethod::firstOrFail();
        $initialTicketUsers = \App\Models\TiketUser::count();

        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'ticket_id' => $ticket->id,
                'jumlah' => 2,
                'payment_method_id' => $paymentMethod->id,
            ])
            ->assertCreated()
            ->assertJsonPath('data.total_harga', '50000.00');

        $this->assertSame(298, $ticket->fresh()->qty);
        $this->assertDatabaseHas('detail_transaksi', [
            'tiket_id' => $ticket->id,
            'jumlah' => 2,
            'subtotal' => 50000,
        ]);
        $this->assertDatabaseHas('payments', [
            'payment_method_id' => $paymentMethod->id,
            'jumlah_bayar' => 50000,
        ]);
        $this->assertDatabaseCount('tiket_user', $initialTicketUsers + 2);
    }

    public function test_checkout_returns_conflict_when_stock_is_insufficient(): void
    {
        $ticket = Tiket::firstOrFail();
        $ticket->update(['qty' => 1]);
        $transactionCount = Transaksi::count();

        $this->withToken($this->token)
            ->postJson('/api/checkout', [
                'ticket_id' => $ticket->id,
                'jumlah' => 2,
                'payment_method_id' => PaymentMethod::firstOrFail()->id,
            ])
            ->assertConflict();

        $this->assertSame(1, $ticket->fresh()->qty);
        $this->assertSame($transactionCount, Transaksi::count());
    }
}
