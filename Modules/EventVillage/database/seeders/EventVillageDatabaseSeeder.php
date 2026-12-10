<?php

namespace Modules\EventVillage\Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\EventVillage\Models\EventVillage;

class EventVillageDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $items = [
            [
                'nama_event' => 'Festival Lampion Desa Sukamaju',
                'kategori' => 'Festival Desa',
                'tanggal_event' => '2027-01-22',
                'lokasi' => 'Balai Desa Sukamaju',
                'harga_tiket' => 'Rp 25.000',
            ],
            [
                'nama_event' => 'Pasar Kuliner Tradisional Mekarsari',
                'kategori' => 'Bazar UMKM',
                'tanggal_event' => '2027-02-05',
                'lokasi' => 'Alun-Alun Mekarsari',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Panggung Seni Sunda Remaja',
                'kategori' => 'Karang Taruna',
                'tanggal_event' => '2027-02-14',
                'lokasi' => 'Lapangan Citrajaya',
                'harga_tiket' => 'Rp 15.000',
            ],
            [
                'nama_event' => 'Jalan Sehat Bersama Warga RW 03',
                'kategori' => 'Lomba Desa',
                'tanggal_event' => '2027-02-28',
                'lokasi' => 'Lapangan Cibiru Wetan',
                'harga_tiket' => 'Rp 10.000',
            ],
            [
                'nama_event' => 'Kerja Bakti Bersih Sungai Desa',
                'kategori' => 'Kerja Bakti',
                'tanggal_event' => '2027-03-07',
                'lokasi' => 'Taman Sungai Bojongsoang',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Pengajian Bulanan Masjid Al-Ikhlas',
                'kategori' => 'Pengajian',
                'tanggal_event' => '2027-03-19',
                'lokasi' => 'Masjid Agung Sukamaju',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Posyandu Balita & Lansia Terpadu',
                'kategori' => 'Posyandu',
                'tanggal_event' => '2027-03-26',
                'lokasi' => 'Balai RW 02 Mekarsari',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Musyawarah Perencanaan Pembangunan Desa',
                'kategori' => 'Musyawarah Desa',
                'tanggal_event' => '2027-04-04',
                'lokasi' => 'Aula Kantor Desa Sukamaju',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Pameran Kerajinan Bambu & Batik Desa',
                'kategori' => 'Bazar UMKM',
                'tanggal_event' => '2027-04-18',
                'lokasi' => 'Pendopo Citrajaya',
                'harga_tiket' => 'Rp 20.000',
            ],
            [
                'nama_event' => 'Turnamen Bulu Tangkis Antar RT',
                'kategori' => 'Lomba Desa',
                'tanggal_event' => '2027-05-02',
                'lokasi' => 'GOR Desa Bojongsoang',
                'harga_tiket' => 'Rp 15.000',
            ],
            [
                'nama_event' => 'Rapat Koordinasi Keamanan RT/RW',
                'kategori' => 'Rapat RT/RW',
                'tanggal_event' => '2027-05-16',
                'lokasi' => 'Pos Terpadu Sukamaju',
                'harga_tiket' => 'Gratis',
            ],
            [
                'nama_event' => 'Karnaval Persiapan Hari Kemerdekaan',
                'kategori' => 'Acara 17 Agustus',
                'tanggal_event' => '2027-08-10',
                'lokasi' => 'Lapangan Utama Sukamaju',
                'harga_tiket' => 'Gratis',
            ],
        ];

        foreach ($items as $item) {
            EventVillage::firstOrCreate(
                ['nama_event' => $item['nama_event']],
                [
                    'kategori' => $item['kategori'],
                    'tanggal_event' => $item['tanggal_event'],
                    'lokasi' => $item['lokasi'],
                    'harga_tiket' => $item['harga_tiket'],
                    'berkas' => null,
                    'nama_berkas' => null,
                ],
            );
        }
    }
}
