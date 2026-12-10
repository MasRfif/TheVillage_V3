<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Desa;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $desaId = Desa::query()->value('id');

        foreach ([
            ['name' => 'Naufal User', 'email' => 'user@village.test', 'role' => UserRole::User],
            ['name' => 'Rafi Organizer', 'email' => 'organizer@village.test', 'role' => UserRole::Penyelenggara],
            ['name' => 'Admin BG', 'email' => 'admin@village.test', 'role' => UserRole::AdminBg],
            ['name' => 'Admin System', 'email' => 'system@village.test', 'role' => UserRole::AdminSystem],
        ] as $account) {
            User::updateOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'password' => Hash::make('password'),
                    'role' => $account['role'],
                    'id_desa' => $desaId,
                ],
            );
        }
    }
}