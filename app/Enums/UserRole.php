<?php

namespace App\Enums;

enum UserRole: string
{
    case AdminBg = 'ADMIN_BG';
    case AdminSystem = 'ADMIN_SYSTEM';
    case Penyelenggara = 'PENYELENGGARA';
    case User = 'USER';

    /**
     * Label yang ramah dibaca untuk badge & dropdown React.
     */
    public function label(): string
    {
        return match ($this) {
            self::AdminBg => 'Admin BG',
            self::AdminSystem => 'Admin System',
            self::Penyelenggara => 'Penyelenggara',
            self::User => 'Pengguna Biasa',
        };
    }
}