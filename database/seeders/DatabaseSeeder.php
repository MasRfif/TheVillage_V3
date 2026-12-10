<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Modules\EventVillage\Database\Seeders\EventVillageDatabaseSeeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            VillageDemoSeeder::class,
            EventVillageDatabaseSeeder::class,
        ]);
    }
}
