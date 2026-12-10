<?php

namespace Tests\Feature;

use App\Models\Desa;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\LokasiPin;
use App\Models\Payment;
use App\Models\Tiket;
use App\Models\TiketUser;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventTicketingAuthoringTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed();
    }

    public function test_creating_free_event_auto_creates_ticket_and_allows_instant_claim_without_payment(): void
    {
        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();
        $admin = User::where('email', 'admin@village.test')->firstOrFail();
        $buyer = User::factory()->create(['role' => 'USER']);

        // 1. Penyelenggara membuat acara GRATIS tanpa mengisi daftar tiket
        $this->actingAs($organizer)
            ->post('/organizer/events', [
                'desa_id' => Desa::query()->value('id'),
                'category_id' => EventCategory::query()->value('id'),
                'lokasi_id' => LokasiPin::query()->value('id'),
                'nama_event' => 'Kerja Bakti Curug Desa',
                'deskripsi' => 'Aksi gotong royong bersih sungai desa.',
                'tanggal_mulai' => '2027-07-10 07:00:00',
                'tanggal_selesai' => '2027-07-10 12:00:00',
                'jenis_event' => 'GRATIS',
                'visibility_type' => 'PUBLIC',
                'max_peserta' => 120,
            ])
            ->assertRedirect(route('organizer.events.index'));

        $event = Event::where('nama_event', 'Kerja Bakti Curug Desa')->firstOrFail();
        $freeTicket = Tiket::where('event_id', $event->id)->firstOrFail();

        $this->assertSame('0.00', (string) $freeTicket->harga_tiket);
        $this->assertSame(120, $freeTicket->qty);

        // 2. Admin menyetujui -> status langsung PUBLISHED
        $this->actingAs($admin)
            ->post('/admin/verify-event', [
                'event_id' => $event->id,
                'decision' => 'APPROVE',
            ]);

        $this->assertSame('PUBLISHED', $event->fresh()->status_event);

        // 3. Pengunjung mengambil tiket gratis TANPA payment_method_id -> langsung jadi bukti tiket AKTIF
        $paymentsBefore = Payment::count();

        $this->actingAs($buyer)
            ->post("/checkout/{$freeTicket->id}", ['jumlah' => 2])
            ->assertRedirect();

        $transaction = Transaksi::where('user_id', $buyer->id)->latest('id')->firstOrFail();
        $this->assertSame('BERHASIL', $transaction->status_pembayaran);
        $this->assertTrue((bool) $transaction->is_paid);
        $this->assertSame('0.00', (string) $transaction->total_harga);
        $this->assertSame($paymentsBefore, Payment::count());
        $this->assertSame(118, $freeTicket->fresh()->qty);
        $this->assertSame(
            2,
            TiketUser::where('transaksi_id', $transaction->id)
                ->where('status_tiket', 'AKTIF')
                ->count(),
        );
    }

    public function test_creating_paid_event_requires_tickets_and_saves_multiple_price_tiers(): void
    {
        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();

        $basePayload = [
            'desa_id' => Desa::query()->value('id'),
            'category_id' => EventCategory::query()->value('id'),
            'lokasi_id' => LokasiPin::query()->value('id'),
            'nama_event' => 'Konser Musik Desa',
            'deskripsi' => 'Pertunjukan musik rakyat dengan pilihan tiket Reguler dan VIP.',
            'tanggal_mulai' => '2027-08-05 18:00:00',
            'tanggal_selesai' => '2027-08-05 22:00:00',
            'jenis_event' => 'BERBAYAR',
            'visibility_type' => 'PUBLIC',
            'max_peserta' => 200,
        ];

        // Gagal jika BERBAYAR tanpa daftar tiket
        $this->actingAs($organizer)
            ->post('/organizer/events', $basePayload)
            ->assertSessionHasErrors('tickets');

        // Berhasil dengan beberapa tier harga
        $this->actingAs($organizer)
            ->post('/organizer/events', [
                ...$basePayload,
                'tickets' => [
                    [
                        'nama_tiket' => 'Early Bird',
                        'jenis_tiket' => 'EARLY_BIRD',
                        'harga_tiket' => 25000,
                        'qty' => 50,
                    ],
                    [
                        'nama_tiket' => 'VIP Depan Panggung',
                        'jenis_tiket' => 'VIP',
                        'harga_tiket' => 75000,
                        'qty' => 30,
                    ],
                ],
            ])
            ->assertRedirect(route('organizer.events.index'));

        $event = Event::where('nama_event', 'Konser Musik Desa')->firstOrFail();
        $tickets = $event->tickets()->orderBy('harga_tiket')->get();

        $this->assertCount(2, $tickets);
        $this->assertSame('Early Bird', $tickets[0]->nama_tiket);
        $this->assertSame('25000.00', (string) $tickets[0]->harga_tiket);
        $this->assertSame(50, $tickets[0]->qty);
        $this->assertSame('VIP Depan Panggung', $tickets[1]->nama_tiket);
        $this->assertSame('75000.00', (string) $tickets[1]->harga_tiket);
        $this->assertSame(30, $tickets[1]->qty);
    }

    public function test_admin_bg_cannot_access_organizer_event_creation_routes(): void
    {
        $admin = User::where('email', 'admin@village.test')->firstOrFail();

        $this->actingAs($admin)->get('/organizer')->assertForbidden();
        $this->actingAs($admin)->get('/organizer/events/create')->assertForbidden();
    }
}
