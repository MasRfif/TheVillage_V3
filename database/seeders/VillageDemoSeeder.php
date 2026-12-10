<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\AutoValidationRule;
use App\Models\Cctv;
use App\Models\Desa;
use App\Models\DetailTransaksi;
use App\Models\Dompet;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\EventImage;
use App\Models\EventOrganizer;
use App\Models\EventVerification;
use App\Models\Faq;
use App\Models\Feedback;
use App\Models\KategoriTiket;
use App\Models\LaporanEvent;
use App\Models\LokasiPin;
use App\Models\OrganizerProfile;
use App\Models\Payment;
use App\Models\PaymentMethod;
use App\Models\ProdukEvent;
use App\Models\Rating;
use App\Models\Statistik;
use App\Models\Tiket;
use App\Models\TiketUser;
use App\Models\Transaksi;
use App\Models\User;
use App\Models\UserPhone;
use App\Models\WalletTransaction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class VillageDemoSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Desa (Sukamaju tetap pertama untuk menjaga kompatibilitas test)
        $desaData = [
            ['nama_desa' => 'Sukamaju', 'kecamatan' => 'Cibiru', 'kabupaten' => 'Bandung', 'provinsi' => 'Jawa Barat', 'alamat_desa' => 'Jl. Raya Sukamaju No. 1'],
            ['nama_desa' => 'Mekarsari', 'kecamatan' => 'Bojongsoang', 'kabupaten' => 'Bandung', 'provinsi' => 'Jawa Barat', 'alamat_desa' => 'Jl. Melati Desa Mekarsari No. 14'],
            ['nama_desa' => 'Citrajaya', 'kecamatan' => 'Setu', 'kabupaten' => 'Bekasi', 'provinsi' => 'Jawa Barat', 'alamat_desa' => 'Jl. Raya Citrajaya No. 8'],
            ['nama_desa' => 'Cibiru Wetan', 'kecamatan' => 'Cileunyi', 'kabupaten' => 'Bandung', 'provinsi' => 'Jawa Barat', 'alamat_desa' => 'Jl. Manisi Desa Cibiru Wetan No. 22'],
            ['nama_desa' => 'Lembang Asri', 'kecamatan' => 'Lembang', 'kabupaten' => 'Bandung Barat', 'provinsi' => 'Jawa Barat', 'alamat_desa' => 'Jl. Panorama Lembang No. 5'],
        ];

        $desas = [];
        foreach ($desaData as $row) {
            $desas[$row['nama_desa']] = Desa::firstOrCreate(
                ['nama_desa' => $row['nama_desa']],
                $row,
            );
        }

        // 2. Akun Demo Tetap + Tambahan Warga untuk Rating/Feedback/Transaksi
        $this->call(UserSeeder::class);

        $user = User::where('email', 'user@village.test')->firstOrFail();
        $organizer = User::where('email', 'organizer@village.test')->firstOrFail();
        $admin = User::where('email', 'admin@village.test')->firstOrFail();

        $extraUsers = [];
        $extraAccounts = [
            ['name' => 'Rina Kartika', 'email' => 'rina@village.test', 'desa' => 'Sukamaju'],
            ['name' => 'Budi Santoso', 'email' => 'budi@village.test', 'desa' => 'Mekarsari'],
            ['name' => 'Siti Aminah', 'email' => 'siti@village.test', 'desa' => 'Citrajaya'],
            ['name' => 'Dedi Kurniawan', 'email' => 'dedi@village.test', 'desa' => 'Cibiru Wetan'],
            ['name' => 'Wulan Permata', 'email' => 'wulan@village.test', 'desa' => 'Lembang Asri'],
            ['name' => 'Agus Pratama', 'email' => 'agus@village.test', 'desa' => 'Sukamaju'],
            ['name' => 'Lestari Dewi', 'email' => 'lestari@village.test', 'desa' => 'Mekarsari'],
            ['name' => 'Hendra Wijaya', 'email' => 'hendra@village.test', 'desa' => 'Citrajaya'],
        ];

        foreach ($extraAccounts as $idx => $acc) {
            $extraUsers[] = User::firstOrCreate(
                ['email' => $acc['email']],
                [
                    'name' => $acc['name'],
                    'password' => Hash::make('password'),
                    'role' => UserRole::User,
                    'id_desa' => $desas[$acc['desa']]->id,
                    'alamat' => 'Jl. Warga No. '.($idx + 10),
                    'rt' => '0'.(($idx % 4) + 1),
                    'rw' => '02',
                ],
            );
        }

        UserPhone::firstOrCreate(
            ['user_id' => $user->id, 'no_hp' => '081234567890'],
        );
        UserPhone::firstOrCreate(
            ['user_id' => $organizer->id, 'no_hp' => '081298765432'],
        );

        // 3. 10 Kategori Acara Wajib
        $categoryData = [
            ['nama_category' => 'Festival Desa', 'deskripsi_category' => 'Kegiatan budaya dan kebersamaan warga desa.'],
            ['nama_category' => 'Acara 17 Agustus', 'deskripsi_category' => 'Peringatan Hari Kemerdekaan dengan perlombaan warga.'],
            ['nama_category' => 'Bazar UMKM', 'deskripsi_category' => 'Pameran produk kuliner, kerajinan, dan usaha mikro desa.'],
            ['nama_category' => 'Karang Taruna', 'deskripsi_category' => 'Kegiatan kepemudaan, olahraga, dan kreativitas remaja desa.'],
            ['nama_category' => 'Kerja Bakti', 'deskripsi_category' => 'Gotong royong kebersihan lingkungan dan fasilitas umum.'],
            ['nama_category' => 'Lomba Desa', 'deskripsi_category' => 'Kompetisi olahraga, seni, dan kreativitas antar RT/RW.'],
            ['nama_category' => 'Musyawarah Desa', 'deskripsi_category' => 'Forum diskusi warga untuk perencanaan pembangunan desa.'],
            ['nama_category' => 'Pengajian', 'deskripsi_category' => 'Kegiatan kajian keagamaan dan silaturahmi warga.'],
            ['nama_category' => 'Posyandu', 'deskripsi_category' => 'Layanan pemeriksaan kesehatan balita, ibu hamil, dan lansia.'],
            ['nama_category' => 'Rapat RT/RW', 'deskripsi_category' => 'Koordinasi rutin pengurus lingkungan RT dan RW.'],
        ];

        $categories = [];
        foreach ($categoryData as $cat) {
            $categories[$cat['nama_category']] = EventCategory::firstOrCreate(
                ['nama_category' => $cat['nama_category']],
                ['deskripsi_category' => $cat['deskripsi_category']],
            );
        }

        // 4. 8 Lokasi Pin (Balai Desa Sukamaju tetap pertama)
        $locationData = [
            [
                'nama_tempat' => 'Balai Desa Sukamaju',
                'latitude' => -6.9147440,
                'longitude' => 107.6098100,
                'alamat' => 'Jl. Raya Sukamaju No. 1, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Balai Desa Sukamaju',
                'map_popup_desc' => 'Pusat kegiatan budaya dan pertemuan warga Desa Sukamaju.',
            ],
            [
                'nama_tempat' => 'Lapangan Utama Sukamaju',
                'latitude' => -6.9182100,
                'longitude' => 107.6145200,
                'alamat' => 'Jl. Olahraga Sukamaju, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Lapangan Utama Sukamaju',
                'map_popup_desc' => 'Lapangan terbuka untuk festival, bazar, dan lomba kemerdekaan.',
            ],
            [
                'nama_tempat' => 'Masjid Agung Mekarsari',
                'latitude' => -6.9735200,
                'longitude' => 107.6324100,
                'alamat' => 'Jl. Melati No. 5, Bojongsoang, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Masjid Agung Mekarsari',
                'map_popup_desc' => 'Lokasi pengajian akbar dan kegiatan sosial keagamaan.',
            ],
            [
                'nama_tempat' => 'Alun-Alun Desa Mekarsari',
                'latitude' => -6.9761400,
                'longitude' => 107.6389500,
                'alamat' => 'Pusat Desa Mekarsari, Bojongsoang, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Alun-Alun Desa Mekarsari',
                'map_popup_desc' => 'Area kuliner UMKM dan panggung hiburan warga.',
            ],
            [
                'nama_tempat' => 'Pendopo Desa Citrajaya',
                'latitude' => -6.3458200,
                'longitude' => 107.0412300,
                'alamat' => 'Jl. Raya Citrajaya No. 8, Setu, Bekasi',
                'icon' => 'map-pin',
                'map_popup_title' => 'Pendopo Desa Citrajaya',
                'map_popup_desc' => 'Pendopo serbaguna untuk musyawarah dan pameran seni.',
            ],
            [
                'nama_tempat' => 'Taman Hijau Cibiru Wetan',
                'latitude' => -6.9295100,
                'longitude' => 107.7218300,
                'alamat' => 'Jl. Manisi No. 22, Cileunyi, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Taman Hijau Cibiru Wetan',
                'map_popup_desc' => 'Ruang terbuka hijau untuk kerja bakti dan jalan sehat.',
            ],
            [
                'nama_tempat' => 'Amphitheater Lembang Asri',
                'latitude' => -6.8118500,
                'longitude' => 107.6174200,
                'alamat' => 'Jl. Panorama No. 5, Lembang, Bandung Barat',
                'icon' => 'map-pin',
                'map_popup_title' => 'Amphitheater Lembang Asri',
                'map_popup_desc' => 'Panggung alam terbuka untuk konser musik dan seni warga.',
            ],
            [
                'nama_tempat' => 'Pos Pelayanan Terpadu RW 02',
                'latitude' => -6.9163200,
                'longitude' => 107.6121400,
                'alamat' => 'Gang Mawar RT 02/RW 02, Sukamaju, Bandung',
                'icon' => 'map-pin',
                'map_popup_title' => 'Pos Pelayanan Terpadu RW 02',
                'map_popup_desc' => 'Lokasi layanan posyandu dan rapat pengurus lingkungan.',
            ],
        ];

        $locations = [];
        foreach ($locationData as $loc) {
            $locations[$loc['nama_tempat']] = LokasiPin::firstOrCreate(
                ['nama_tempat' => $loc['nama_tempat']],
                $loc,
            );
        }

        // 5. Auto Validation Rules
        $ruleData = [
            ['nama_rule' => 'Acara desa umum', 'kategori_aman' => true, 'max_peserta' => 500, 'wajib_lokasi_valid' => true, 'status_rule' => 'AKTIF'],
            ['nama_rule' => 'Rule Pengajian Aman', 'kategori_aman' => true, 'max_peserta' => 300, 'wajib_lokasi_valid' => true, 'status_rule' => 'AKTIF'],
            ['nama_rule' => 'Rule Kerja Bakti Aman', 'kategori_aman' => true, 'max_peserta' => 250, 'wajib_lokasi_valid' => true, 'status_rule' => 'AKTIF'],
            ['nama_rule' => 'Rule Bazar UMKM Aman', 'kategori_aman' => true, 'max_peserta' => 450, 'wajib_lokasi_valid' => true, 'status_rule' => 'AKTIF'],
        ];

        $rules = [];
        foreach ($ruleData as $r) {
            $rules[] = AutoValidationRule::firstOrCreate(['nama_rule' => $r['nama_rule']], $r);
        }

        // 6. Payment Methods & Kategori Tiket
        $paymentMethods = [
            PaymentMethod::firstOrCreate(['nama_metode' => 'Transfer Bank'], ['tipe_metode' => 'TRANSFER', 'status_metode' => 'AKTIF']),
            PaymentMethod::firstOrCreate(['nama_metode' => 'QRIS'], ['tipe_metode' => 'QRIS', 'status_metode' => 'AKTIF']),
            PaymentMethod::firstOrCreate(['nama_metode' => 'Bayar di Tempat'], ['tipe_metode' => 'COD', 'status_metode' => 'AKTIF']),
        ];

        $ticketCatUmum = KategoriTiket::firstOrCreate(['nama_kategori' => 'Umum']);
        $ticketCatVip = KategoriTiket::firstOrCreate(['nama_kategori' => 'VIP']);
        $ticketCatWarga = KategoriTiket::firstOrCreate(['nama_kategori' => 'Warga Desa']);

        // 7. 12 Core Events (10 PUBLISHED masa depan dengan 10 poster lokal unik + 2 PENDING untuk review Admin)
        $eventSpecs = [
            [
                'nama_event' => 'Festival Budaya Desa Sukamaju',
                'desa' => 'Sukamaju',
                'category' => 'Festival Desa',
                'lokasi' => 'Balai Desa Sukamaju',
                'deskripsi' => 'Perayaan budaya lokal dengan pertunjukan seni tradisional, kuliner khas Sunda, dan bazar karya warga.',
                'tanggal_mulai' => '2027-01-15 09:00:00',
                'tanggal_selesai' => '2027-01-15 17:00:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 300,
                'poster' => '/assets/event-hero.jpg',
                'ticket_name' => 'Tiket Umum Festival Sukamaju',
                'ticket_price' => 25000,
                'ticket_qty' => 300,
            ],
            [
                'nama_event' => 'Pengajian Akbar Jumat Berkah',
                'desa' => 'Mekarsari',
                'category' => 'Pengajian',
                'lokasi' => 'Masjid Agung Mekarsari',
                'deskripsi' => 'Kajian keagamaan rutin bersama tokoh masyarakat serta pembagian santunan bagi warga sekitar.',
                'tanggal_mulai' => '2027-01-24 08:00:00',
                'tanggal_selesai' => '2027-01-24 11:30:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 350,
                'poster' => '/assets/pengajian.avif',
                'ticket_name' => 'Pendaftaran Jamaah Pengajian',
                'ticket_price' => 0,
                'ticket_qty' => 350,
            ],
            [
                'nama_event' => 'Bazar UMKM & Kuliner Desa Mekarsari',
                'desa' => 'Mekarsari',
                'category' => 'Bazar UMKM',
                'lokasi' => 'Alun-Alun Desa Mekarsari',
                'deskripsi' => 'Etalase produk makanan olahan, kopi lokal, dan kerajinan tangan dari 40 pelaku UMKM desa.',
                'tanggal_mulai' => '2027-02-06 09:00:00',
                'tanggal_selesai' => '2027-02-07 20:00:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 400,
                'poster' => '/assets/image.png',
                'ticket_name' => 'Tiket Masuk & Voucher Kuliner',
                'ticket_price' => 15000,
                'ticket_qty' => 400,
            ],
            [
                'nama_event' => 'Gotong Royong Bersih Lingkungan Cibiru',
                'desa' => 'Cibiru Wetan',
                'category' => 'Kerja Bakti',
                'lokasi' => 'Taman Hijau Cibiru Wetan',
                'deskripsi' => 'Aksi bersih saluran air, penanaman pohon produktif, dan penataan taman bermain anak.',
                'tanggal_mulai' => '2027-02-14 07:00:00',
                'tanggal_selesai' => '2027-02-14 11:00:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 200,
                'poster' => '/assets/gotong-royong.jpg',
                'ticket_name' => 'Kartu Relawan Kerja Bakti',
                'ticket_price' => 0,
                'ticket_qty' => 200,
            ],
            [
                'nama_event' => 'Jalan Sehat & Senam Pagi Warga',
                'desa' => 'Cibiru Wetan',
                'category' => 'Lomba Desa',
                'lokasi' => 'Taman Hijau Cibiru Wetan',
                'deskripsi' => 'Rute jalan sehat 5 kilometer mengelilingi area persawahan desa dengan pembagian doorprize menarik.',
                'tanggal_mulai' => '2027-02-28 06:30:00',
                'tanggal_selesai' => '2027-02-28 10:30:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 450,
                'poster' => '/assets/jalan-sehat.jpg',
                'ticket_name' => 'Kupon Peserta Jalan Sehat',
                'ticket_price' => 10000,
                'ticket_qty' => 450,
            ],
            [
                'nama_event' => 'Panggung Musik Rakyat & Dangdut Desa',
                'desa' => 'Lembang Asri',
                'category' => 'Karang Taruna',
                'lokasi' => 'Amphitheater Lembang Asri',
                'deskripsi' => 'Malam hiburan musik rakyat yang digagas Karang Taruna untuk menghidupkan ekonomi malam desa.',
                'tanggal_mulai' => '2027-03-13 18:30:00',
                'tanggal_selesai' => '2027-03-13 22:30:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 500,
                'poster' => '/assets/dangdut.jpg',
                'ticket_name' => 'Tiket Reguler Panggung Musik',
                'ticket_price' => 30000,
                'ticket_qty' => 500,
            ],
            [
                'nama_event' => 'Pameran Seni Rupa & Lukis Kampung',
                'desa' => 'Citrajaya',
                'category' => 'Festival Desa',
                'lokasi' => 'Pendopo Desa Citrajaya',
                'deskripsi' => 'Pameran lukisan, kriya kayu, serta lokakarya melukis untuk pelajar dan seniman lokal.',
                'tanggal_mulai' => '2027-03-27 10:00:00',
                'tanggal_selesai' => '2027-03-28 17:00:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 250,
                'poster' => '/assets/seni-rupa.jpg',
                'ticket_name' => 'Tiket Galeri & Lokakarya Seni',
                'ticket_price' => 20000,
                'ticket_qty' => 250,
            ],
            [
                'nama_event' => 'Musyawarah Desa Digital & Transparansi',
                'desa' => 'Sukamaju',
                'category' => 'Musyawarah Desa',
                'lokasi' => 'Balai Desa Sukamaju',
                'deskripsi' => 'Diskusi terbuka warga dan perangkat desa mengenai prioritas fasilitas publik dan jadwal acara tahunan.',
                'tanggal_mulai' => '2027-04-10 09:00:00',
                'tanggal_selesai' => '2027-04-10 13:00:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 180,
                'poster' => '/assets/desa-wallpaper.jpg',
                'ticket_name' => 'Kehadiran Peserta Musyawarah',
                'ticket_price' => 0,
                'ticket_qty' => 180,
            ],
            [
                'nama_event' => 'Lomba Semarak 17 Agustus Desa Sukamaju',
                'desa' => 'Sukamaju',
                'category' => 'Acara 17 Agustus',
                'lokasi' => 'Lapangan Utama Sukamaju',
                'deskripsi' => 'Rangkaian lomba panjat pinang, tarik tambang, balap karung, dan panggung penyerahan hadiah.',
                'tanggal_mulai' => '2027-08-17 08:00:00',
                'tanggal_selesai' => '2027-08-17 17:30:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 500,
                'poster' => '/assets/17-agus.jpg',
                'ticket_name' => 'Pendaftaran Lomba Kemerdekaan',
                'ticket_price' => 0,
                'ticket_qty' => 500,
            ],
            [
                'nama_event' => 'Posyandu Terpadu & Edukasi Gizi Keluarga',
                'desa' => 'Sukamaju',
                'category' => 'Posyandu',
                'lokasi' => 'Pos Pelayanan Terpadu RW 02',
                'deskripsi' => 'Penimbangan balita, konsultasi gizi gratis bersama bidan desa, dan pembagian makanan tambahan.',
                'tanggal_mulai' => '2027-04-24 08:00:00',
                'tanggal_selesai' => '2027-04-24 12:00:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PUBLISHED',
                'max_peserta' => 150,
                'poster' => '/assets/desa_splash.jpg',
                'ticket_name' => 'Antrean Layanan Posyandu',
                'ticket_price' => 0,
                'ticket_qty' => 150,
            ],
            // 2 Event PENDING untuk menguji alur verifikasi Admin
            [
                'nama_event' => 'Rapat Koordinasi Keamanan RW 04',
                'desa' => 'Citrajaya',
                'category' => 'Rapat RT/RW',
                'lokasi' => 'Pendopo Desa Citrajaya',
                'deskripsi' => 'Koordinasi jadwal ronda malam dan pemetaan titik penerangan jalan desa.',
                'tanggal_mulai' => '2027-05-08 19:30:00',
                'tanggal_selesai' => '2027-05-08 21:30:00',
                'jenis_event' => 'GRATIS',
                'status_event' => 'PENDING',
                'max_peserta' => 100,
                'poster' => '/assets/desa-wallpaper.jpg',
                'ticket_name' => 'Undangan Rapat RW 04',
                'ticket_price' => 0,
                'ticket_qty' => 100,
            ],
            [
                'nama_event' => 'Festival Kopi Pegunungan Lembang',
                'desa' => 'Lembang Asri',
                'category' => 'Bazar UMKM',
                'lokasi' => 'Amphitheater Lembang Asri',
                'deskripsi' => 'Temu petani kopi, sesi seduh manual, dan pasar hasil kebun warga Lembang.',
                'tanggal_mulai' => '2027-05-22 09:00:00',
                'tanggal_selesai' => '2027-05-23 18:00:00',
                'jenis_event' => 'BERBAYAR',
                'status_event' => 'PENDING',
                'max_peserta' => 350,
                'poster' => '/assets/event-hero.jpg',
                'ticket_name' => 'Tiket Festival Kopi',
                'ticket_price' => 35000,
                'ticket_qty' => 350,
            ],
        ];

        $events = [];
        $tickets = [];

        foreach ($eventSpecs as $idx => $spec) {
            $event = Event::firstOrCreate(
                ['nama_event' => $spec['nama_event']],
                [
                    'desa_id' => $desas[$spec['desa']]->id,
                    'category_id' => $categories[$spec['category']]->id,
                    'lokasi_id' => $locations[$spec['lokasi']]->id,
                    'deskripsi' => $spec['deskripsi'],
                    'tanggal_mulai' => $spec['tanggal_mulai'],
                    'tanggal_selesai' => $spec['tanggal_selesai'],
                    'jenis_event' => $spec['jenis_event'],
                    'status_event' => $spec['status_event'],
                    'visibility_type' => 'PUBLIC',
                    'max_peserta' => $spec['max_peserta'],
                ],
            );

            $events[] = $event;

            // Pastikan poster lokal dipakai (perbaiki jika sebelumnya masih demo-event.jpg)
            EventImage::updateOrCreate(
                ['event_id' => $event->id],
                ['image_url' => $spec['poster']],
            );

            EventOrganizer::firstOrCreate(
                ['user_id' => $organizer->id, 'event_id' => $event->id],
                ['role_event' => 'PENYELENGGARA', 'status_member' => 'AKTIF'],
            );

            if ($spec['status_event'] === 'PUBLISHED') {
                EventVerification::firstOrCreate(
                    ['event_id' => $event->id, 'status_verif' => 'APPROVED'],
                    [
                        'user_id' => $admin->id,
                        'rule_id' => $rules[$idx % count($rules)]->id,
                        'tipe_verif' => 'MANUAL',
                        'alasan' => 'Data acara lengkap dan lokasi telah terverifikasi.',
                        'verified_at' => '2026-12-01 10:00:00',
                    ],
                );
            }

            Statistik::firstOrCreate(
                ['event_id' => $event->id],
                [
                    'view_count' => 125 + ($idx * 42),
                    'like_count' => 18 + ($idx * 9),
                ],
            );

            LaporanEvent::firstOrCreate(
                ['event_id' => $event->id],
                [
                    'jumlah_peserta' => 60 + ($idx * 15),
                    'jumlah_tiket_terjual' => 25 + ($idx * 8),
                    'total_pendapatan' => $spec['ticket_price'] * (25 + ($idx * 8)),
                    'catatan_laporan' => 'Rekap persiapan dan antusiasme peserta '.$spec['nama_event'].'.',
                ],
            );

            $ticket = Tiket::firstOrCreate(
                ['event_id' => $event->id, 'nama_tiket' => $spec['ticket_name']],
                [
                    'kategori_tiket_id' => $spec['ticket_price'] > 0 ? $ticketCatUmum->id : $ticketCatWarga->id,
                    'harga_tiket' => $spec['ticket_price'],
                    'jenis_tiket' => $spec['ticket_price'] > 0 ? 'REGULER' : 'GRATIS',
                    'qty' => $spec['ticket_qty'],
                    'tanggal_exp' => date('Y-m-d 23:59:59', strtotime($spec['tanggal_mulai'].' -1 day')),
                ],
            );
            $tickets[] = $ticket;

            if ($spec['ticket_price'] > 0 && $idx < 4) {
                Tiket::firstOrCreate(
                    ['event_id' => $event->id, 'nama_tiket' => 'Tiket VIP '.$spec['nama_event']],
                    [
                        'kategori_tiket_id' => $ticketCatVip->id,
                        'harga_tiket' => $spec['ticket_price'] * 2,
                        'jenis_tiket' => 'VIP',
                        'qty' => 50,
                        'tanggal_exp' => date('Y-m-d 23:59:59', strtotime($spec['tanggal_mulai'].' -1 day')),
                    ],
                );
            }
        }

        // 8. CCTV & Produk Event
        $cctvSpecs = [
            [$events[0], 'https://example.test/streams/sukamaju-gerbang', 'Pintu masuk Balai Desa Sukamaju'],
            [$events[0], 'https://example.test/streams/sukamaju-panggung', 'Area panggung utama Sukamaju'],
            [$events[2], 'https://example.test/streams/mekarsari-alun', 'Koridor stan UMKM Mekarsari'],
            [$events[5], 'https://example.test/streams/lembang-amphitheater', 'Tribun penonton Amphitheater Lembang'],
        ];
        foreach ($cctvSpecs as [$ev, $stream, $locName]) {
            Cctv::firstOrCreate(
                ['event_id' => $ev->id, 'lokasi_cctv' => $locName],
                ['url_stream' => $stream],
            );
        }

        ProdukEvent::firstOrCreate(
            ['event_id' => $events[0]->id, 'nama_produk' => 'Paket konsumsi'],
            ['harga_produk' => 15000, 'stok' => 100, 'deskripsi' => 'Paket konsumsi untuk peserta festival.'],
        );
        ProdukEvent::firstOrCreate(
            ['event_id' => $events[2]->id, 'nama_produk' => 'Kaos Kenangan Desa'],
            ['harga_produk' => 65000, 'stok' => 80, 'deskripsi' => 'Kaos katun edisi bazar UMKM Mekarsari.'],
        );

        OrganizerProfile::firstOrCreate(
            ['user_id' => $organizer->id],
            [
                'nama_bank' => 'Bank Mandiri',
                'no_rekening' => '1234567890',
                'nama_pemilik_rekening' => 'Rafi Organizer',
                'status_profile' => 'AKTIF',
            ],
        );

        // 9. Transaksi, Pembayaran, Tiket User, & Dompet (deterministik & idempoten)
        $wallet = Dompet::firstOrCreate(
            ['user_id' => $user->id],
            ['saldo' => 150000, 'status_dompet' => 'AKTIF'],
        );

        $txSpecs = [
            ['user' => $user, 'ticket' => $tickets[0], 'qty' => 1, 'date' => '2026-12-10 09:00:00', 'code' => 'TV-DEMO-0001', 'pay' => 'PAY-DEMO-0001', 'method' => 0],
            ['user' => $user, 'ticket' => $tickets[2], 'qty' => 2, 'date' => '2026-12-10 10:15:00', 'code' => 'TV-DEMO-0002', 'pay' => 'PAY-DEMO-0002', 'method' => 1],
            ['user' => $user, 'ticket' => $tickets[1], 'qty' => 1, 'date' => '2026-12-10 11:30:00', 'code' => 'TV-DEMO-0003', 'pay' => 'PAY-DEMO-0003', 'method' => 2],
            ['user' => $extraUsers[0], 'ticket' => $tickets[0], 'qty' => 2, 'date' => '2026-12-10 12:00:00', 'code' => 'TV-DEMO-0004', 'pay' => 'PAY-DEMO-0004', 'method' => 0],
            ['user' => $extraUsers[1], 'ticket' => $tickets[4], 'qty' => 3, 'date' => '2026-12-10 13:00:00', 'code' => 'TV-DEMO-0005', 'pay' => 'PAY-DEMO-0005', 'method' => 1],
            ['user' => $extraUsers[2], 'ticket' => $tickets[5], 'qty' => 2, 'date' => '2026-12-10 14:00:00', 'code' => 'TV-DEMO-0006', 'pay' => 'PAY-DEMO-0006', 'method' => 0],
            ['user' => $extraUsers[3], 'ticket' => $tickets[6], 'qty' => 1, 'date' => '2026-12-10 15:00:00', 'code' => 'TV-DEMO-0007', 'pay' => 'PAY-DEMO-0007', 'method' => 1],
        ];

        foreach ($txSpecs as $i => $spec) {
            $subtotal = (float) $spec['ticket']->harga_tiket * $spec['qty'];
            $tx = Transaksi::firstOrCreate(
                ['user_id' => $spec['user']->id, 'tanggal_transaksi' => $spec['date']],
                [
                    'status_pembayaran' => 'BERHASIL',
                    'diskon' => 0,
                    'total_harga' => $subtotal,
                    'is_paid' => true,
                ],
            );

            DetailTransaksi::firstOrCreate(
                ['transaksi_id' => $tx->id, 'tiket_id' => $spec['ticket']->id],
                [
                    'produk_id' => null,
                    'jumlah' => $spec['qty'],
                    'subtotal' => $subtotal,
                ],
            );

            TiketUser::firstOrCreate(
                ['kode_tiket' => $spec['code']],
                [
                    'user_id' => $spec['user']->id,
                    'tiket_id' => $spec['ticket']->id,
                    'transaksi_id' => $tx->id,
                    'qr_code' => $spec['code'],
                    'status_tiket' => 'AKTIF',
                ],
            );

            $payment = Payment::firstOrCreate(
                ['kode_pembayaran' => $spec['pay']],
                [
                    'transaksi_id' => $tx->id,
                    'payment_method_id' => $paymentMethods[$spec['method']]->id,
                    'tanggal_payment' => $spec['date'],
                    'jumlah_bayar' => $subtotal,
                    'status_payment' => 'BERHASIL',
                ],
            );

            if ($i === 0) {
                WalletTransaction::firstOrCreate(
                    [
                        'dompet_id' => $wallet->id,
                        'payment_id' => $payment->id,
                        'tipe_transaksi' => 'PEMBAYARAN',
                    ],
                    ['jumlah' => $subtotal, 'keterangan' => 'Pembayaran tiket festival.'],
                );
            }
        }

        // 10. 12 FAQ (10 terjawab + 2 menunggu jawaban Admin)
        $faqs = [
            ['pertanyaan' => 'Bagaimana cara membeli tiket acara?', 'jawaban' => 'Pilih acara yang ingin diikuti, tentukan jenis dan jumlah tiket, pilih metode pembayaran, lalu selesaikan checkout.'],
            ['pertanyaan' => 'Apakah semua acara di The Village berbayar?', 'jawaban' => 'Tidak. Banyak kegiatan seperti pengajian, kerja bakti, musyawarah desa, dan posyandu bersifat gratis untuk warga.'],
            ['pertanyaan' => 'Di mana saya bisa melihat tiket yang sudah dipesan?', 'jawaban' => 'Masuk ke akun Anda lalu buka halaman Profil Saya untuk melihat daftar tiket aktif beserta kode tiket dan invoice.'],
            ['pertanyaan' => 'Bagaimana cara mendaftar sebagai penyelenggara acara?', 'jawaban' => 'Buka halaman Daftar, pilih peran Penyelenggara Acara, lalu lengkapi formulir pendaftaran akun.'],
            ['pertanyaan' => 'Berapa lama proses verifikasi acara oleh admin desa?', 'jawaban' => 'Acara yang memenuhi aturan validasi otomatis dapat langsung disetujui, sedangkan verifikasi manual maksimal 1x24 jam.'],
            ['pertanyaan' => 'Metode pembayaran apa saja yang tersedia?', 'jawaban' => 'Anda dapat membayar melalui Transfer Bank, QRIS, atau Bayar di Tempat (COD) sesuai pilihan penyelenggara.'],
            ['pertanyaan' => 'Bagaimana cara melihat lokasi acara di peta?', 'jawaban' => 'Buka menu Peta di bilah navigasi untuk melihat titik lokasi acara beserta koordinat dan tautan OpenStreetMap.'],
            ['pertanyaan' => 'Apakah satu akun bisa memesan lebih dari satu tiket?', 'jawaban' => 'Bisa. Anda dapat menentukan jumlah tiket pada halaman checkout selama stok tiket masih mencukupi.'],
            ['pertanyaan' => 'Bisakah penyelenggara menambahkan anggota tim panitia?', 'jawaban' => 'Bisa. Melalui Dashboard Penyelenggara pada menu Tim, Anda dapat menugaskan peran seperti Ticket Admin atau Content Admin.'],
            ['pertanyaan' => 'Bagaimana jika saya mengalami kendala saat mendaftar acara?', 'jawaban' => 'Kirimkan pertanyaan langsung melalui formulir di halaman FAQ setelah login agar admin dapat membantu.'],
            ['pertanyaan' => 'Apakah tersedia diskon khusus untuk warga ber-KTP desa setempat?', 'jawaban' => null],
            ['pertanyaan' => 'Bagaimana prosedur pengajuan izin penggunaan lapangan utama desa?', 'jawaban' => null],
        ];

        foreach ($faqs as $idx => $faqRow) {
            Faq::firstOrCreate(
                ['pertanyaan' => $faqRow['pertanyaan']],
                [
                    'user_id' => $idx % 2 === 0 ? $user->id : $extraUsers[$idx % count($extraUsers)]->id,
                    'jawaban' => $faqRow['jawaban'],
                ],
            );
        }

        // 11. Ratings & Feedback Warga (10 pasangan unik user+event)
        $reviews = [
            [$user, $events[0], 5, 'Informasi acara mudah ditemukan, alur tiket jelas, dan suasananya meriah.'],
            [$extraUsers[0], $events[1], 5, 'Lokasi masjid mudah dicek lewat peta dan panitia sangat ramah menyambut warga.'],
            [$extraUsers[1], $events[2], 4, 'Stan UMKM tertata rapi dan banyak kuliner lokal yang jarang ditemui hari biasa.'],
            [$extraUsers[2], $events[3], 5, 'Koordinasi kerja bakti berjalan tertib karena jadwal dan titik kumpulnya jelas.'],
            [$extraUsers[3], $events[4], 5, 'Rute jalan sehat aman untuk keluarga dan proses pendaftaran kupon sangat cepat.'],
            [$extraUsers[4], $events[5], 4, 'Hiburan panggung rakyat seru, pencahayaan bagus, dan parkir tertata rapi.'],
            [$extraUsers[5], $events[6], 5, 'Karya lukis warga desa sangat inspiratif, cocok untuk mengajak anak belajar seni.'],
            [$extraUsers[6], $events[7], 5, 'Musyawarah desa terasa lebih terbuka karena agenda sudah dibagikan sebelumnya.'],
            [$extraUsers[7], $events[8], 5, 'Persiapan lomba 17 Agustus sangat lengkap dan antusiasme anak-anak luar biasa.'],
            [$user, $events[2], 5, 'Voucher kuliner dari tiket bazar sangat membantu mencoba banyak jajanan desa.'],
        ];

        foreach ($reviews as [$reviewer, $ev, $rate, $text]) {
            Rating::firstOrCreate(
                ['user_id' => $reviewer->id, 'event_id' => $ev->id],
                ['rate' => $rate],
            );

            Feedback::firstOrCreate(
                ['user_id' => $reviewer->id, 'event_id' => $ev->id],
                ['text' => $text],
            );
        }
    }
}
