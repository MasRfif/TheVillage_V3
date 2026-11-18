<?php

namespace Modules\EventVillage\Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Modules\EventVillage\Models\EventVillage;

class EventVillageFactory extends Factory
{
    protected $model = EventVillage::class;

    public function definition(): array
    {
        return [
            'nama_event' => 'Festival Budaya ' . fake()->words(2, true),
            'kategori' => fake()->randomElement(['Budaya & Seni', 'Kuliner Desa', 'Workshop Alam', 'Musik Akustik']),
            'tanggal_event' => fake()->dateTimeBetween('now', '+3 months')->format('Y-m-d'),
            'lokasi' => fake()->randomElement(['Amphitheater The Village', 'Taman Danau Utama', 'Pendopo Heritage', 'Galeri Bambu']),
            'harga_tiket' => fake()->randomElement(['Rp 25.000', 'Rp 35.000', 'Rp 50.000', 'Gratis']),
        ];
    }
}
