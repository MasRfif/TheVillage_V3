<?php

namespace Database\Seeders;

use App\Models\Desa;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\EventOrganizer;
use App\Models\Faq;
use App\Models\KategoriTiket;
use App\Models\LokasiPin;
use App\Models\PaymentMethod;
use App\Models\Statistik;
use App\Models\Tiket;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DemoDataSeeder extends Seeder
{
    
    public function run(): void
    {
        $this->call([
        DemoDataSeeder::class,
    ]);
        $password = Hash::make('password');

        // 1. Desa
        $desaSukamaju = Desa::firstOrCreate(
            ['nama_desa' => 'Desa Sukamaju'],
            [
                'kecamatan' => 'Cimenyan',
                'kabupaten' => 'Bandung',
                'provinsi' => 'Jawa Barat',
                'alamat_desa' => 'Jl. Raya Cimenyan No. 12, Bandung',
            ]
        );

        $desaCibiru = Desa::firstOrCreate(
            ['nama_desa' => 'Desa Cibiru Wetan'],
            [
                'kecamatan' => 'Cileunyi',
                'kabupaten' => 'Bandung',
                'provinsi' => 'Jawa Barat',
                'alamat_desa' => 'Jl. Raya Cibiru Wetan No. 45, Bandung',
            ]
        );

        // 2. Akun Dummy (semua password: password)
        $admin = User::firstOrCreate(
            ['email' => 'admin@village.test'],
            [
                'name' => 'Admin Desa',
                'password' => $password,
                'role' => 'ADMIN_BG',
                'id_desa' => $desaSukamaju->id,
            ]
        );

        $organizer1 = User::firstOrCreate(
            ['email' => 'organizer@village.test'],
            [
                'name' => 'Rafi Penyelenggara',
                'password' => $password,
                'role' => 'PENYELENGGARA',
                'id_desa' => $desaSukamaju->id,
            ]
        );

        $organizer2 = User::firstOrCreate(
            ['email' => 'karangtaruna@village.test'],
            [
                'name' => 'Karang Taruna Cibiru',
                'password' => $password,
                'role' => 'PENYELENGGARA',
                'id_desa' => $desaCibiru->id,
            ]
        );

        $warga1 = User::firstOrCreate(
            ['email' => 'user@village.test'],
            [
                'name' => 'Budi Santoso',
                'password' => $password,
                'role' => 'USER',
                'id_desa' => $desaSukamaju->id,
            ]
        );

        User::firstOrCreate(
            ['email' => 'siti@village.test'],
            [
                'name' => 'Siti Rahma',
                'password' => $password,
                'role' => 'USER',
                'id_desa' => $desaCibiru->id,
            ]
        );

        // 3. Metode Pembayaran
        foreach ([
            ['nama_metode' => 'QRIS', 'tipe_metode' => 'E-WALLET'],
            ['nama_metode' => 'Transfer Bank BCA', 'tipe_metode' => 'TRANSFER'],
            ['nama_metode' => 'Bayar di Tempat', 'tipe_metode' => 'TUNAI'],
        ] as $method) {
            PaymentMethod::firstOrCreate(
                ['nama_metode' => $method['nama_metode']],
                ['tipe_metode' => $method['tipe_metode'], 'status_metode' => 'AKTIF']
            );
        }

        // 4. Kategori Acara & Kategori Tiket
        $catGotongRoyong = EventCategory::firstOrCreate(
            ['nama_category' => 'Kerja Bakti'],
            ['deskripsi_category' => 'Kegiatan gotong royong dan kebersihan lingkungan desa.']
        );
        $catBudaya = EventCategory::firstOrCreate(
            ['nama_category' => 'Festival Budaya'],
            ['deskripsi_category' => 'Pentas seni, musik rakyat, dan kuliner lokal desa.']
        );
        $catEdukasi = EventCategory::firstOrCreate(
            ['nama_category' => 'Pelatihan & UMKM'],
            ['deskripsi_category' => 'Workshop keterampilan dan pemberdayaan warga.']
        );

        $katGratis = KategoriTiket::firstOrCreate(['nama_kategori' => 'Warga Desa']);
        $katUmum = KategoriTiket::firstOrCreate(['nama_kategori' => 'Umum']);
        $katVip = KategoriTiket::firstOrCreate(['nama_kategori' => 'VIP']);

        // 5. Lokasi Peta
        $locBalai = LokasiPin::firstOrCreate(
            ['nama_tempat' => 'Balai Desa Sukamaju'],
            [
                'alamat' => 'Jl. Raya Cimenyan No. 12, Bandung',
                'latitude' => -6.872200,
                'longitude' => 107.668500,
            ]
        );
        $locLapangan = LokasiPin::firstOrCreate(
            ['nama_tempat' => 'Lapangan Merdeka Cibiru'],
            [
                'alamat' => 'Jl. Cibiru Wetan, Kec. Cileunyi, Bandung',
                'latitude' => -6.925800,
                'longitude' => 107.721400,
            ]
        );
        $locCurug = LokasiPin::firstOrCreate(
            ['nama_tempat' => 'Curug Batu Templek'],
            [
                'alamat' => 'Cikadut, Kec. Cimenyan, Bandung',
                'latitude' => -6.878900,
                'longitude' => 107.678200,
            ]
        );

        // 6. Acara Dummy (2 Gratis + 2 Berbayar)
        $eventsData = [
            [
                'nama_event' => 'Kerja Bakti Bersih Sungai & Curug Desa',
                'desa_id' => $desaSukamaju->id,
                'category_id' => $catGotongRoyong->id,
                'lokasi_id' => $locCurug->id,
                'organizer' => $organizer1,
                'deskripsi' => 'Aksi gotong royong membersihkan aliran sungai dan jalur wisata desa. Konsumsi ringan disediakan panitia.',
                'tanggal_mulai' => now()->addDays(5)->setTime(7, 0),
                'tanggal_selesai' => now()->addDays(5)->setTime(11, 30),
                'jenis_event' => 'GRATIS',
                'max_peserta' => 150,
                'tickets' => [
                    ['kategori_id' => $katGratis->id, 'nama' => 'Tiket Peserta Kerja Bakti', 'harga' => 0, 'jenis' => 'GRATIS', 'qty' => 150],
                ],
            ],
            [
                'nama_event' => 'Workshop Digital Marketing UMKM Desa',
                'desa_id' => $desaSukamaju->id,
                'category_id' => $catEdukasi->id,
                'lokasi_id' => $locBalai->id,
                'organizer' => $organizer1,
                'deskripsi' => 'Pelatihan foto produk dan pemasaran online bagi pelaku UMKM desa agar produk lokal menjangkau pasar lebih luas.',
                'tanggal_mulai' => now()->addDays(10)->setTime(9, 0),
                'tanggal_selesai' => now()->addDays(10)->setTime(15, 0),
                'jenis_event' => 'GRATIS',
                'max_peserta' => 80,
                'tickets' => [
                    ['kategori_id' => $katGratis->id, 'nama' => 'Tiket Gratis Peserta UMKM', 'harga' => 0, 'jenis' => 'GRATIS', 'qty' => 80],
                ],
            ],
            [
                'nama_event' => 'Festival Kuliner & Musik Rakyat Cibiru',
                'desa_id' => $desaCibiru->id,
                'category_id' => $catBudaya->id,
                'lokasi_id' => $locLapangan->id,
                'organizer' => $organizer2,
                'deskripsi' => 'Pesta rakyat tahunan menghadirkan 30 stan kuliner tradisional, pertunjukan angklung, dan panggung musik lokal.',
                'tanggal_mulai' => now()->addDays(14)->setTime(16, 0),
                'tanggal_selesai' => now()->addDays(14)->setTime(22, 0),
                'jenis_event' => 'BERBAYAR',
                'max_peserta' => 300,
                'tickets' => [
                    ['kategori_id' => $katUmum->id, 'nama' => 'Tiket Reguler', 'harga' => 25000, 'jenis' => 'REGULER', 'qty' => 220],
                    ['kategori_id' => $katVip->id, 'nama' => 'Tiket VIP + Voucher Kuliner', 'harga' => 65000, 'jenis' => 'VIP', 'qty' => 80],
                ],
            ],
            [
                'nama_event' => 'Malam Seni & Wayang Golek Sukamaju',
                'desa_id' => $desaSukamaju->id,
                'category_id' => $catBudaya->id,
                'lokasi_id' => $locBalai->id,
                'organizer' => $organizer1,
                'deskripsi' => 'Pagelaran seni tradisional dan wayang golek semalam suntuk dalam rangka syukuran panen raya desa.',
                'tanggal_mulai' => now()->addDays(20)->setTime(19, 30),
                'tanggal_selesai' => now()->addDays(21)->setTime(1, 0),
                'jenis_event' => 'BERBAYAR',
                'max_peserta' => 200,
                'tickets' => [
                    ['kategori_id' => $katUmum->id, 'nama' => 'Tiket Umum', 'harga' => 15000, 'jenis' => 'REGULER', 'qty' => 150],
                    ['kategori_id' => $katVip->id, 'nama' => 'Tiket Kursi Depan (VIP)', 'harga' => 45000, 'jenis' => 'VIP', 'qty' => 50],
                ],
            ],
        ];

        foreach ($eventsData as $item) {
            $event = Event::firstOrCreate(
                ['nama_event' => $item['nama_event']],
                [
                    'desa_id' => $item['desa_id'],
                    'category_id' => $item['category_id'],
                    'lokasi_id' => $item['lokasi_id'],
                    'deskripsi' => $item['deskripsi'],
                    'tanggal_mulai' => $item['tanggal_mulai'],
                    'tanggal_selesai' => $item['tanggal_selesai'],
                    'jenis_event' => $item['jenis_event'],
                    'status_event' => 'PUBLISHED',
                    'visibility_type' => 'PUBLIC',
                    'max_peserta' => $item['max_peserta'],
                ]
            );

            EventOrganizer::firstOrCreate(
                ['user_id' => $item['organizer']->id, 'event_id' => $event->id],
                [
                    'role_event' => 'PENYELENGGARA',
                    'status_member' => 'AKTIF',
                    'accepted_at' => now(),
                ]
            );

            Statistik::firstOrCreate(
                ['event_id' => $event->id],
                ['view_count' => rand(25, 180), 'like_count' => rand(5, 45)]
            );

            if ($event->images()->doesntExist()) {
                $event->images()->create(['image_url' => '/assets/image.png']);
            }

            foreach ($item['tickets'] as $t) {
                Tiket::firstOrCreate(
                    ['event_id' => $event->id, 'nama_tiket' => $t['nama']],
                    [
                        'kategori_tiket_id' => $t['kategori_id'],
                        'harga_tiket' => $t['harga'],
                        'jenis_tiket' => $t['jenis'],
                        'qty' => $t['qty'],
                        'tanggal_exp' => $item['tanggal_selesai'],
                    ]
                );
            }
        }

        // 7. FAQ Dummy
        Faq::firstOrCreate(
            ['pertanyaan' => 'Bagaimana cara mendaftar acara gratis di The Village?'],
            [
                'user_id' => $warga1->id,
                'jawaban' => 'Buka halaman detail acara, pilih jumlah tiket, lalu klik Ambil Tiket Gratis. Bukti tiket dan QR code langsung terbit tanpa pembayaran.',
            ]
        );

        Faq::firstOrCreate(
            ['pertanyaan' => 'Bagaimana cara menjadi penyelenggara acara desa?'],
            [
                'user_id' => $admin->id,
                'jawaban' => 'Daftar akun baru lalu pilih peran Penyelenggara. Setelah masuk, Anda dapat mengajukan acara lewat menu Acara Saya.',
            ]
        );
    }
}