<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class FoundationSchemaTest extends TestCase
{
    use RefreshDatabase;

    public function test_domain_schema_replaces_legacy_tables_and_keeps_event_villages(): void
    {
        foreach ([
            'desa',
            'users',
            'user_phones',
            'lokasi_pin',
            'event_categories',
            'events',
            'event_images',
            'auto_validation_rules',
            'event_verifications',
            'cctv',
            'statistik',
            'laporan_event',
            'organizer_profiles',
            'event_organizers',
            'kategori_tiket',
            'tiket',
            'produk_event',
            'transaksi',
            'detail_transaksi',
            'tiket_user',
            'payment_methods',
            'payments',
            'dompet',
            'wallet_transactions',
            'faq',
            'feedback',
            'ratings',
            'event_villages',
            'personal_access_tokens',
        ] as $table) {
            $this->assertTrue(Schema::hasTable($table), "Expected table [{$table}] to exist.");
        }

        $this->assertTrue(Schema::hasColumns('users', ['id_desa', 'role', 'alamat', 'rt', 'rw']));
        $this->assertTrue(Schema::hasColumns('tiket', [
            'event_id',
            'kategori_tiket_id',
            'nama_tiket',
            'harga_tiket',
            'jenis_tiket',
            'qty',
            'tanggal_exp',
        ]));

        foreach (['acara', 'kategori', 'testimoni'] as $table) {
            $this->assertFalse(Schema::hasTable($table), "Legacy table [{$table}] should not exist.");
        }
    }

    public function test_database_seeder_creates_demo_accounts_and_domain_examples(): void
    {
        $this->seed();

        foreach ([
            'user@village.test' => UserRole::User->value,
            'organizer@village.test' => UserRole::Penyelenggara->value,
            'admin@village.test' => UserRole::AdminBg->value,
            'system@village.test' => UserRole::AdminSystem->value,
        ] as $email => $role) {
            $this->assertDatabaseHas('users', compact('email', 'role'));
        }

        foreach ([
            'desa',
            'event_categories',
            'lokasi_pin',
            'events',
            'tiket',
            'payment_methods',
            'auto_validation_rules',
            'cctv',
            'faq',
            'ratings',
        ] as $table) {
            $this->assertGreaterThanOrEqual(
                1,
                \Illuminate\Support\Facades\DB::table($table)->count(),
                "Expected seeded rows in [{$table}].",
            );
        }
    }

    public function test_domain_models_expose_their_expected_relationships(): void
    {
        $modelsAndRelations = [
            \App\Models\Desa::class => ['users', 'events'],
            User::class => ['desa', 'phones', 'organizerProfile', 'eventOrganizers', 'transactions', 'tiketUsers', 'dompet', 'faqs', 'feedback', 'ratings'],
            \App\Models\UserPhone::class => ['user'],
            \App\Models\LokasiPin::class => ['events'],
            \App\Models\EventCategory::class => ['events'],
            \App\Models\Event::class => ['desa', 'category', 'lokasi', 'images', 'verifications', 'cctv', 'statistik', 'laporan', 'organizers', 'tickets', 'produk', 'feedback', 'ratings'],
            \App\Models\EventImage::class => ['event'],
            \App\Models\AutoValidationRule::class => ['verifications'],
            \App\Models\EventVerification::class => ['event', 'user', 'rule'],
            \App\Models\Cctv::class => ['event'],
            \App\Models\Statistik::class => ['event'],
            \App\Models\LaporanEvent::class => ['event'],
            \App\Models\OrganizerProfile::class => ['user'],
            \App\Models\EventOrganizer::class => ['user', 'event'],
            \App\Models\KategoriTiket::class => ['tickets'],
            \App\Models\Tiket::class => ['event', 'kategori', 'detailTransaksi', 'tiketUsers'],
            \App\Models\ProdukEvent::class => ['event', 'detailTransaksi'],
            \App\Models\Transaksi::class => ['user', 'details', 'payments', 'tiketUsers'],
            \App\Models\DetailTransaksi::class => ['transaksi', 'tiket', 'produk'],
            \App\Models\TiketUser::class => ['user', 'tiket', 'transaksi'],
            \App\Models\PaymentMethod::class => ['payments'],
            \App\Models\Payment::class => ['transaksi', 'paymentMethod', 'walletTransactions'],
            \App\Models\Dompet::class => ['user', 'walletTransactions'],
            \App\Models\WalletTransaction::class => ['dompet', 'payment'],
            \App\Models\Faq::class => ['user'],
            \App\Models\Feedback::class => ['user', 'event'],
            \App\Models\Rating::class => ['user', 'event'],
        ];

        foreach ($modelsAndRelations as $modelClass => $relations) {
            $model = new $modelClass;

            foreach ($relations as $relation) {
                $this->assertInstanceOf(
                    Relation::class,
                    $model->{$relation}(),
                    "{$modelClass}::{$relation}() should return an Eloquent relation.",
                );
            }
        }
    }

    public function test_role_denial_for_api_path_returns_json_without_accept_header(): void
    {
        Route::middleware('role:admin')->get(
            '/api/__role-denial-test',
            static fn () => response()->json(['allowed' => true]),
        );

        $this->actingAs(User::factory()->create(['role' => UserRole::User]))
            ->get('/api/__role-denial-test')
            ->assertForbidden()
            ->assertHeader('content-type', 'application/json')
            ->assertJsonPath('message', 'Anda tidak memiliki hak akses ke halaman ini.');
    }

    public function test_sanctum_token_authenticates_the_api_user_route(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('phase-one')->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', $user->email);
    }

    public function test_cors_preflight_allows_the_configured_frontend_origin(): void
    {
        $this->options('/api/user', [], [
            'Origin' => config('cors.allowed_origins.0'),
            'Access-Control-Request-Method' => 'GET',
        ])
            ->assertNoContent()
            ->assertHeader('access-control-allow-origin', config('cors.allowed_origins.0'));
    }
}
