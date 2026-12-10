<?php

namespace App\Http\Middleware;

use App\Models\EventOrganizer;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * Gunakan resources/views/inertia.blade.php agar tidak bentrok dengan view Blade lain.
     */
    protected $rootView = 'inertia';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        $user = $request->user();
        $staffRoles = [];
        $pendingInvitationsCount = 0;

        if ($user) {
            $staffRoles = EventOrganizer::query()
                ->where('user_id', $user->id)
                ->where('status_member', 'AKTIF')
                ->distinct()
                ->pluck('role_event')
                ->values()
                ->all();

            $pendingInvitationsCount = EventOrganizer::query()
                ->where('user_id', $user->id)
                ->where('status_member', 'PENDING')
                ->whereNotNull('invitation_token')
                ->count();
        }

        return [
            ...parent::share($request),
            'name' => config('app.name', 'The Village'),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role instanceof \App\Enums\UserRole ? $user->role->value : $user->role,
                    'avatar_url' => $user->avatar_url,
                    'staff_roles' => $staffRoles,
                    'pending_invitations_count' => $pendingInvitationsCount,
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
