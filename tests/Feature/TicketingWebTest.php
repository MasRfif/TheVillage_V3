<?php

namespace Tests\Feature;

use App\Models\PaymentMethod;
use App\Models\Tiket;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TicketingWebTest extends TestCase
{
    use RefreshDatabase;

    protected User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
        $this->user = User::factory()->create();
    }

    public function test_profile_lists_only_the_authenticated_users_persisted_tickets_and_transactions(): void
    {
        $ticket = Tiket::firstOrFail();
        $ownedTransaction = $this->createTransaction($this->user, $ticket, 'TV-OWNED');
        $otherUser = User::factory()->create();
        $this->createTransaction($otherUser, $ticket, 'TV-OTHER');

        $this->actingAs($this->user)
            ->get('/profile')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Ticketing::profile', false)
                ->has('tickets', 1)
                ->where('tickets.0.kode_tiket', 'TV-OWNED')
                ->has('transactions', 1)
                ->where('transactions.0.id', $ownedTransaction->id));
    }

    public function test_checkout_persists_transaction_payment_and_issued_tickets(): void
    {
        $ticket = Tiket::firstOrFail();
        $paymentMethod = PaymentMethod::where('status_metode', 'AKTIF')->firstOrFail();
        $initialTicketUsers = \App\Models\TiketUser::count();

        $this->actingAs($this->user)
            ->post("/checkout/{$ticket->id}", [
                'jumlah' => 2,
                'payment_method_id' => $paymentMethod->id,
            ])
            ->assertRedirect();

        $transaction = Transaksi::where('user_id', $this->user->id)->latest('id')->firstOrFail();

        $this->assertSame(298, $ticket->fresh()->qty);
        $this->assertDatabaseHas('detail_transaksi', [
            'transaksi_id' => $transaction->id,
            'tiket_id' => $ticket->id,
            'jumlah' => 2,
            'subtotal' => 50000,
        ]);
        $this->assertDatabaseHas('payments', [
            'transaksi_id' => $transaction->id,
            'payment_method_id' => $paymentMethod->id,
            'status_payment' => 'PENDING',
        ]);
        $this->assertDatabaseCount('tiket_user', $initialTicketUsers + 2);
    }

    public function test_checkout_rejects_quantity_above_current_stock_without_creating_a_transaction(): void
    {
        $ticket = Tiket::firstOrFail();
        $ticket->update(['qty' => 1]);
        $transactionCount = Transaksi::count();

        $this->actingAs($this->user)
            ->from("/checkout/{$ticket->id}")
            ->post("/checkout/{$ticket->id}", [
                'jumlah' => 2,
                'payment_method_id' => PaymentMethod::firstOrFail()->id,
            ])
            ->assertSessionHasErrors('jumlah');

        $this->assertSame(1, $ticket->fresh()->qty);
        $this->assertSame($transactionCount, Transaksi::count());
    }

    public function test_user_cannot_view_another_users_invoice(): void
    {
        $otherTransaction = $this->createTransaction(
            User::factory()->create(),
            Tiket::firstOrFail(),
            'TV-PRIVATE',
        );

        $this->actingAs($this->user)
            ->get("/invoice/{$otherTransaction->id}")
            ->assertForbidden();
    }


    public function test_user_can_update_profile_and_replace_avatar_image(): void
    {
        Storage::fake('public');

        $this->actingAs($this->user)
            ->post('/profile', [
                'name' => 'Warga Baru',
                'no_hp' => '081234500001',
                'alamat' => 'Jl. Merdeka No. 10',
                'rt' => '03',
                'rw' => '05',
                'avatar' => UploadedFile::fake()->image('avatar-1.png'),
            ])
            ->assertRedirect(route('profile', ['tab' => 'settings']));

        $this->user->refresh();
        $firstAvatar = $this->user->avatar;

        $this->assertSame('Warga Baru', $this->user->name);
        $this->assertNotNull($firstAvatar);
        Storage::disk('public')->assertExists($firstAvatar);
        $this->assertDatabaseHas('user_phones', [
            'user_id' => $this->user->id,
            'no_hp' => '081234500001',
        ]);

        $this->actingAs($this->user)
            ->post('/profile', [
                'name' => 'Warga Baru',
                'avatar' => UploadedFile::fake()->image('avatar-2.jpg'),
            ])
            ->assertRedirect(route('profile', ['tab' => 'settings']));

        $secondAvatar = $this->user->fresh()->avatar;
        $this->assertNotSame($firstAvatar, $secondAvatar);
        Storage::disk('public')->assertMissing($firstAvatar);
        Storage::disk('public')->assertExists($secondAvatar);
    }

    public function test_profile_avatar_rejects_non_image_files(): void
    {
        Storage::fake('public');

        $this->actingAs($this->user)
            ->from('/profile')
            ->post('/profile', [
                'name' => $this->user->name,
                'avatar' => UploadedFile::fake()->create('dokumen.pdf', 100, 'application/pdf'),
            ])
            ->assertSessionHasErrors('avatar');
    }

    private function createTransaction(User $user, Tiket $ticket, string $code): Transaksi
    {
        $transaction = $user->transactions()->create([
            'tanggal_transaksi' => now(),
            'status_pembayaran' => 'BERHASIL',
            'diskon' => 0,
            'total_harga' => 25000,
            'is_paid' => true,
        ]);

        $transaction->tiketUsers()->create([
            'user_id' => $user->id,
            'tiket_id' => $ticket->id,
            'kode_tiket' => $code,
            'qr_code' => $code,
            'status_tiket' => 'AKTIF',
        ]);

        return $transaction;
    }
}
