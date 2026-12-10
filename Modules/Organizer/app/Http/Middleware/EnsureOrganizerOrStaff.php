<?php

namespace Modules\Organizer\Http\Middleware;

use App\Enums\UserRole;
use App\Models\EventOrganizer;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOrganizerOrStaff
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user === null) {
            abort(403, 'Anda tidak memiliki hak akses ke halaman ini.');
        }

        if ($user->hasRole(UserRole::Penyelenggara)) {
            return $next($request);
        }

        $hasActiveStaffRole = EventOrganizer::query()
            ->where('user_id', $user->id)
            ->where('status_member', 'AKTIF')
            ->exists();

        if (! $hasActiveStaffRole) {
            abort(403, 'Hanya penyelenggara atau staf acara aktif yang dapat mengakses halaman ini.');
        }

        return $next($request);
    }
}
