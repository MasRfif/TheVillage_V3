<?php

namespace Modules\Organizer\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Organizer\UpdateTeamMemberRequest;
use App\Mail\StaffInvitationMail;
use App\Models\Desa;
use App\Models\DetailTransaksi;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\EventOrganizer;
use App\Models\KategoriTiket;
use App\Models\LaporanEvent;
use App\Models\LokasiPin;
use App\Models\Payment;
use App\Models\Statistik;
use App\Models\Tiket;
use App\Models\TiketUser;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Modules\Organizer\Http\Requests\DeleteOrganizerEventRequest;
use Modules\Organizer\Http\Requests\DeleteTeamMemberRequest;
use Modules\Organizer\Http\Requests\InviteStaffRequest;
use Modules\Organizer\Http\Requests\StoreOrganizerEventRequest;
use Modules\Organizer\Http\Requests\UpdateOrganizerEventRequest;
use RuntimeException;

class OrganizerController extends Controller
{
    public function dashboard(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);
        $allEventIds = $this->eventsFor($user)->pluck('events.id');
        $financeEventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'PAYMENT_ADMIN'])->pluck('events.id');
        $analyticsEventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'TRAFFIC_ADMIN', 'TICKET_ADMIN'])->pluck('events.id');

        $stats = [
            'events' => $allEventIds->count(),
            'tickets_sold' => $caps['can_view_analytics']
                ? (int) DetailTransaksi::whereHas('tiket', fn ($q) => $q->whereIn('event_id', $analyticsEventIds))->sum('jumlah')
                : 0,
            'attendees_count' => $caps['can_view_analytics']
                ? TiketUser::whereHas('tiket', fn ($q) => $q->whereIn('event_id', $analyticsEventIds))->count()
                : 0,
            'page_views' => $caps['can_view_analytics']
                ? (int) Statistik::whereIn('event_id', $analyticsEventIds)->sum('view_count')
                : 0,
            'revenue' => $caps['can_view_finance']
                ? (float) Transaksi::where('is_paid', true)
                    ->whereHas('details.tiket', fn ($q) => $q->whereIn('event_id', $financeEventIds))
                    ->sum('total_harga')
                : 0,
            'paid_transactions' => $caps['can_view_finance']
                ? Transaksi::where('is_paid', true)
                    ->whereHas('details.tiket', fn ($q) => $q->whereIn('event_id', $financeEventIds))
                    ->count()
                : 0,
        ];

        $paymentBreakdown = $caps['can_view_finance']
            ? Payment::query()
                ->join('payment_methods', 'payments.payment_method_id', '=', 'payment_methods.id')
                ->where('payments.status_payment', 'BERHASIL')
                ->whereHas('transaksi.details.tiket', fn ($q) => $q->whereIn('event_id', $financeEventIds))
                ->select(
                    'payment_methods.nama_metode',
                    DB::raw('COUNT(payments.id) as total_transaksi'),
                    DB::raw('SUM(payments.jumlah_bayar) as total_nominal'),
                )
                ->groupBy('payment_methods.nama_metode')
                ->orderByDesc('total_nominal')
                ->get()
            : [];

        $eventList = $this->eventsFor($user)
            ->with(['desa', 'category', 'lokasi', 'images', 'statistik'])
            ->latest()
            ->limit(6)
            ->get()
            ->map(function (Event $event) use ($caps) {
                $attendees = $caps['can_view_analytics']
                    ? TiketUser::whereHas('tiket', fn ($q) => $q->where('event_id', $event->id))->count()
                    : null;

                return [
                    'id' => $event->id,
                    'nama_event' => $event->nama_event,
                    'status_event' => $event->status_event,
                    'tanggal_mulai' => $event->tanggal_mulai,
                    'max_peserta' => $event->max_peserta,
                    'desa' => $event->desa,
                    'category' => $event->category,
                    'view_count' => $caps['can_view_analytics'] ? (int) ($event->statistik?->view_count ?? 0) : null,
                    'attendees_count' => $attendees,
                ];
            });

        return Inertia::render('Organizer::dashboard', [
            'capabilities' => $caps,
            'stats' => $stats,
            'paymentBreakdown' => $paymentBreakdown,
            'events' => $eventList,
        ]);
    }

    public function events(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);

        return Inertia::render('Organizer::events/index', [
            'capabilities' => $caps,
            'events' => $this->eventsFor($user)
                ->with(['desa', 'category', 'lokasi', 'images', 'organizers.user', 'statistik', 'tickets'])
                ->latest()
                ->paginate(10)
                ->withQueryString(),
        ]);
    }

    public function create(Request $request): Response
    {
        $this->ensureCanManageEvents($request->user());

        return Inertia::render('Organizer::events/create', $this->eventOptions());
    }

    public function edit(Request $request, Event $event): Response
    {
        $this->ownedEvent($request->user(), $event->id);

        return Inertia::render('Organizer::events/edit', [
            ...$this->eventOptions(),
            'event' => $event->load(['images', 'desa', 'category', 'lokasi', 'tickets']),
        ]);
    }

    public function store(StoreOrganizerEventRequest $request): RedirectResponse
    {
        $this->ensureCanManageEvents($request->user());
        $data = $request->validated();
        $image = $data['image'] ?? null;
        $ticketsPayload = $data['tickets'] ?? null;
        unset($data['image'], $data['tickets']);
        $imagePath = $this->storeImage($image);

        DB::transaction(function () use ($data, $ticketsPayload, $imagePath, $request): Event {
            $resolved = $this->resolveCustomEventRelations($data);

            $event = Event::create([
                ...$resolved,
                'status_event' => 'PENDING',
            ]);

            EventOrganizer::create([
                'user_id' => $request->user()->id,
                'event_id' => $event->id,
                'role_event' => 'PENYELENGGARA',
                'status_member' => 'AKTIF',
                'accepted_at' => now(),
            ]);

            Statistik::firstOrCreate(
                ['event_id' => $event->id],
                ['view_count' => 0, 'like_count' => 0],
            );

            if ($imagePath !== null) {
                $event->images()->create(['image_url' => $imagePath]);
            }

            $this->syncEventTickets($event, $ticketsPayload);

            return $event;
        });

        return redirect()->route('organizer.events.index')
            ->with('success', 'Acara berhasil diajukan untuk verifikasi.');
    }

    public function update(UpdateOrganizerEventRequest $request, Event $event): RedirectResponse
    {
        $this->ownedEvent($request->user(), $event->id);
        $data = $request->validated();
        $image = $data['image'] ?? null;
        $hasTicketsKey = array_key_exists('tickets', $data);
        $ticketsPayload = $data['tickets'] ?? null;
        unset($data['image'], $data['tickets']);
        $oldPaths = $image !== null ? $event->images()->pluck('image_url')->all() : [];
        $imagePath = $this->storeImage($image);

        DB::transaction(function () use ($data, $hasTicketsKey, $ticketsPayload, $event, $imagePath): void {
            $resolved = $this->resolveCustomEventRelations($data);
            $event->update($resolved);
            $event->refresh();

            if ($imagePath !== null) {
                $event->images()->delete();
                $event->images()->create(['image_url' => $imagePath]);
            }

            if ($event->jenis_event === 'GRATIS' || $hasTicketsKey) {
                $this->syncEventTickets($event, $ticketsPayload);
            }
        });

        if ($imagePath !== null) {
            Storage::disk('public')->delete($oldPaths);
        }

        return redirect()->route('organizer.events.index')->with('success', 'Acara berhasil diperbarui.');
    }

    public function destroy(DeleteOrganizerEventRequest $request, Event $event): RedirectResponse
    {
        $request->validated();
        $event = $this->ownedEvent($request->user(), $event->id);
        $imagePaths = $event->images()->pluck('image_url')->all();

        DB::transaction(fn () => $event->delete());
        Storage::disk('public')->delete($imagePaths);

        return redirect()->route('organizer.events.index')->with('success', 'Acara berhasil dihapus.');
    }

    public function payments(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);
        abort_unless($caps['can_view_finance'], 403, 'Hanya Pemilik Event dan Bagian Keuangan yang dapat melihat data keuangan.');

        $eventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'PAYMENT_ADMIN'])->pluck('events.id');

        $paymentsQuery = Payment::query()
            ->with(['transaksi.user', 'transaksi.details.tiket.event', 'paymentMethod'])
            ->whereHas('transaksi.details.tiket', fn ($query) => $query->whereIn('event_id', $eventIds));

        $financeStats = [
            'total_revenue' => (float) (clone $paymentsQuery)->where('status_payment', 'BERHASIL')->sum('jumlah_bayar'),
            'paid_count' => (clone $paymentsQuery)->where('status_payment', 'BERHASIL')->count(),
            'pending_count' => (clone $paymentsQuery)->where('status_payment', 'PENDING')->count(),
            'by_method' => Payment::query()
                ->join('payment_methods', 'payments.payment_method_id', '=', 'payment_methods.id')
                ->where('payments.status_payment', 'BERHASIL')
                ->whereHas('transaksi.details.tiket', fn ($q) => $q->whereIn('event_id', $eventIds))
                ->select(
                    'payment_methods.nama_metode',
                    DB::raw('COUNT(payments.id) as count'),
                    DB::raw('SUM(payments.jumlah_bayar) as total'),
                )
                ->groupBy('payment_methods.nama_metode')
                ->orderByDesc('total')
                ->get(),
            'by_event' => DetailTransaksi::query()
                ->join('tiket', 'detail_transaksi.tiket_id', '=', 'tiket.id')
                ->join('events', 'tiket.event_id', '=', 'events.id')
                ->join('transaksi', 'detail_transaksi.transaksi_id', '=', 'transaksi.id')
                ->where('transaksi.is_paid', true)
                ->whereIn('events.id', $eventIds)
                ->select(
                    'events.id',
                    'events.nama_event',
                    DB::raw('SUM(detail_transaksi.jumlah) as tickets_sold'),
                    DB::raw('SUM(detail_transaksi.subtotal) as revenue'),
                )
                ->groupBy('events.id', 'events.nama_event')
                ->orderByDesc('revenue')
                ->get(),
        ];

        return Inertia::render('Organizer::payments', [
            'capabilities' => $caps,
            'financeStats' => $financeStats,
            'payments' => $paymentsQuery->latest()->paginate(10)->withQueryString(),
        ]);
    }

    public function tickets(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);
        abort_unless($caps['can_view_analytics'], 403, 'Anda tidak memiliki akses ke daftar tiket.');

        $eventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'TRAFFIC_ADMIN', 'TICKET_ADMIN'])->pluck('events.id');

        return Inertia::render('Organizer::tickets', [
            'capabilities' => $caps,
            'tickets' => Tiket::with(['event', 'kategori'])
                ->withCount('tiketUsers')
                ->whereIn('event_id', $eventIds)
                ->latest()
                ->paginate(10)
                ->withQueryString(),
        ]);
    }

    public function reports(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);
        abort_unless($caps['can_view_analytics'], 403, 'Hanya Pemilik Event dan Sekretaris yang dapat melihat laporan dan statistik pengunjung.');

        $eventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'TRAFFIC_ADMIN', 'TICKET_ADMIN'])->pluck('events.id');

        $eventAnalytics = Event::query()
            ->with(['statistik', 'desa', 'category'])
            ->whereIn('id', $eventIds)
            ->orderByDesc('tanggal_mulai')
            ->get()
            ->map(function (Event $event) use ($caps) {
                $attendees = TiketUser::whereHas('tiket', fn ($q) => $q->where('event_id', $event->id))->count();
                $ticketsSold = (int) DetailTransaksi::whereHas('tiket', fn ($q) => $q->where('event_id', $event->id))->sum('jumlah');
                $revenue = $caps['can_view_finance']
                    ? (float) Transaksi::where('is_paid', true)
                        ->whereHas('details.tiket', fn ($q) => $q->where('event_id', $event->id))
                        ->sum('total_harga')
                    : null;

                return [
                    'id' => $event->id,
                    'nama_event' => $event->nama_event,
                    'status_event' => $event->status_event,
                    'max_peserta' => $event->max_peserta,
                    'view_count' => (int) ($event->statistik?->view_count ?? 0),
                    'like_count' => (int) ($event->statistik?->like_count ?? 0),
                    'attendees_count' => $attendees,
                    'tickets_sold' => $ticketsSold,
                    'revenue' => $revenue,
                ];
            });

        $reports = LaporanEvent::with('event')
            ->whereIn('event_id', $eventIds)
            ->latest()
            ->paginate(10)
            ->withQueryString();

        // Sembunyikan nominal pendapatan pada laporan jika pengguna hanya berperan sebagai Sekretaris (bukan keuangan/pemilik).
        if (! $caps['can_view_finance']) {
            $reports->getCollection()->transform(function (LaporanEvent $report) {
                $report->total_pendapatan = null;

                return $report;
            });
        }

        return Inertia::render('Organizer::reports', [
            'capabilities' => $caps,
            'eventAnalytics' => $eventAnalytics,
            'reports' => $reports,
        ]);
    }

    public function team(Request $request): Response
    {
        $user = $request->user();
        $caps = $this->capabilitiesFor($user);
        abort_unless($caps['can_manage_team'], 403, 'Hanya Pemilik Event dan Sekretaris yang dapat mengatur staf acara.');

        $managedEventIds = $this->eventsForRoles($user, ['PENYELENGGARA', 'TRAFFIC_ADMIN'])->pluck('events.id');
        $ownerEventIds = $this->eventsForRoles($user, ['PENYELENGGARA'])->pluck('events.id')->all();

        $members = EventOrganizer::with(['event', 'user', 'inviter'])
            ->whereIn('event_id', $managedEventIds)
            ->latest()
            ->paginate(12)
            ->withQueryString();

        $members->getCollection()->transform(function (EventOrganizer $member) use ($user, $ownerEventIds) {
            $isOwnerOnEvent = $user->isAdmin() || in_array($member->event_id, $ownerEventIds, true);
            $member->setAttribute('role_label', EventOrganizer::roleLabel($member->role_event));
            $member->setAttribute('confirm_url', $member->invitation_token
                ? route('organizer.invitations.show', ['token' => $member->invitation_token])
                : null);
            $member->setAttribute('can_modify', $isOwnerOnEvent || $member->role_event !== 'PENYELENGGARA');

            return $member;
        });

        return Inertia::render('Organizer::team', [
            'capabilities' => $caps,
            'members' => $members,
            'events' => Event::whereIn('id', $managedEventIds)->orderBy('nama_event')->get(['id', 'nama_event']),
            'users' => User::query()->orderBy('name')->get(['id', 'name', 'email']),
            'canAssignOwner' => $user->isAdmin() || count($ownerEventIds) > 0,
        ]);
    }

    public function storeTeamMember(InviteStaffRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $user = $request->user();
        $event = $this->canManageTeamForEvent($user, (int) $data['event_id']);

        $isOwner = $user->isAdmin() || EventOrganizer::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->where('role_event', 'PENYELENGGARA')
            ->where('status_member', 'AKTIF')
            ->exists();

        if (! $isOwner && $data['role_event'] === 'PENYELENGGARA') {
            abort(403, 'Sekretaris tidak dapat menetapkan peran Pemilik Event.');
        }

        $targetUser = ! empty($data['email'])
            ? User::where('email', $data['email'])->firstOrFail()
            : User::findOrFail((int) $data['user_id']);

        $errorField = ! empty($data['email']) ? 'email' : 'user_id';

        if (EventOrganizer::where('event_id', $event->id)->where('user_id', $targetUser->id)->exists()) {
            return back()->withErrors([$errorField => 'Pengguna sudah terdaftar atau sedang diundang dalam tim acara ini.']);
        }

        $token = Str::random(48);
        $member = EventOrganizer::create([
            'event_id' => $event->id,
            'user_id' => $targetUser->id,
            'role_event' => $data['role_event'],
            'status_member' => $data['status_member'] ?? 'PENDING',
            'invitation_token' => $token,
            'invited_by' => $user->id,
            'invited_at' => now(),
        ]);

        $member->load(['event', 'user']);
        $confirmUrl = route('organizer.invitations.show', ['token' => $token]);

        Mail::to($targetUser->email)->send(new StaffInvitationMail($member, $user, $confirmUrl));

        return back()->with('success', "Undangan staf telah dikirim ke {$targetUser->email}.");
    }

    public function updateTeamMember(UpdateTeamMemberRequest $request, EventOrganizer $member): RedirectResponse
    {
        $user = $request->user();
        $this->canManageTeamForEvent($user, $member->event_id);

        $isOwner = $user->isAdmin() || EventOrganizer::where('event_id', $member->event_id)
            ->where('user_id', $user->id)
            ->where('role_event', 'PENYELENGGARA')
            ->where('status_member', 'AKTIF')
            ->exists();

        $validated = $request->validated();

        if (! $isOwner && ($member->role_event === 'PENYELENGGARA' || ($validated['role_event'] ?? null) === 'PENYELENGGARA')) {
            abort(403, 'Sekretaris tidak dapat mengubah hak akses Pemilik Event.');
        }

        $member->update($validated);

        return back()->with('success', 'Anggota tim berhasil diperbarui.');
    }

    public function destroyTeamMember(DeleteTeamMemberRequest $request, EventOrganizer $member): RedirectResponse
    {
        $request->validated();
        $user = $request->user();
        $this->canManageTeamForEvent($user, $member->event_id);

        $isOwner = $user->isAdmin() || EventOrganizer::where('event_id', $member->event_id)
            ->where('user_id', $user->id)
            ->where('role_event', 'PENYELENGGARA')
            ->where('status_member', 'AKTIF')
            ->exists();

        if (! $isOwner && $member->role_event === 'PENYELENGGARA') {
            abort(403, 'Sekretaris tidak dapat menghapus Pemilik Event.');
        }

        $member->delete();

        return back()->with('success', 'Anggota tim berhasil dihapus.');
    }

    public function showInvitation(Request $request, string $token): Response
    {
        $invitation = EventOrganizer::with(['event.desa', 'event.lokasi', 'user', 'inviter'])
            ->where('invitation_token', $token)
            ->firstOrFail();

        $currentUser = $request->user();

        return Inertia::render('Organizer::invitation', [
            'invitation' => [
                'token' => $invitation->invitation_token,
                'role_event' => $invitation->role_event,
                'role_label' => EventOrganizer::roleLabel($invitation->role_event),
                'role_description' => EventOrganizer::roleDescription($invitation->role_event),
                'status_member' => $invitation->status_member,
                'invited_at' => $invitation->invited_at?->toIso8601String(),
                'event' => [
                    'id' => $invitation->event?->id,
                    'nama_event' => $invitation->event?->nama_event ?? 'Acara Desa',
                    'tanggal_mulai' => $invitation->event?->tanggal_mulai,
                    'desa' => $invitation->event?->desa?->nama_desa,
                    'lokasi' => $invitation->event?->lokasi?->nama_tempat,
                ],
                'invitee' => [
                    'id' => $invitation->user?->id,
                    'name' => $invitation->user?->name,
                    'email' => $invitation->user?->email,
                ],
                'inviter' => [
                    'name' => $invitation->inviter?->name ?? 'Penyelenggara Acara',
                ],
            ],
            'isMatchedUser' => $currentUser !== null && $currentUser->id === $invitation->user_id,
            'loginUrl' => route('login'),
        ]);
    }

    public function acceptInvitation(Request $request, string $token): RedirectResponse
    {
        $invitation = EventOrganizer::where('invitation_token', $token)->firstOrFail();

        abort_unless(
            $request->user()->id === $invitation->user_id,
            403,
            'Undangan ini ditujukan untuk akun email lain.',
        );

        $invitation->update([
            'status_member' => 'AKTIF',
            'accepted_at' => now(),
            'invitation_token' => null,
        ]);

        return redirect()
            ->route('organizer.dashboard')
            ->with('success', 'Undangan staf diterima! Anda sekarang aktif di tim acara.');
    }

    public function declineInvitation(Request $request, string $token): RedirectResponse
    {
        $invitation = EventOrganizer::where('invitation_token', $token)->firstOrFail();

        abort_unless(
            $request->user()->id === $invitation->user_id,
            403,
            'Undangan ini ditujukan untuk akun email lain.',
        );

        $invitation->update([
            'status_member' => 'NONAKTIF',
            'invitation_token' => null,
        ]);

        return redirect()
            ->route('home')
            ->with('success', 'Undangan staf telah ditolak.');
    }

    private function eventOptions(): array
    {
        return [
            'villages' => Desa::orderBy('nama_desa')->get(['id', 'nama_desa', 'kecamatan', 'kabupaten', 'provinsi']),
            'categories' => EventCategory::orderBy('nama_category')->get(['id', 'nama_category']),
            'locations' => LokasiPin::orderBy('nama_tempat')->get(['id', 'nama_tempat', 'alamat', 'latitude', 'longitude']),
        ];
    }

    private function resolveCustomEventRelations(array $data): array
    {
        $newDesa = $data['new_desa'] ?? null;
        $newCategory = $data['new_category'] ?? null;
        $newLokasi = $data['new_lokasi'] ?? null;
        unset($data['new_desa'], $data['new_category'], $data['new_lokasi']);

        if (is_array($newDesa) && trim((string) ($newDesa['nama_desa'] ?? '')) !== '') {
            $desa = Desa::firstOrCreate(
                ['nama_desa' => trim((string) $newDesa['nama_desa'])],
                [
                    'kecamatan' => trim((string) ($newDesa['kecamatan'] ?? '')) ?: 'Lainnya',
                    'kabupaten' => trim((string) ($newDesa['kabupaten'] ?? '')) ?: 'Bandung',
                    'provinsi' => trim((string) ($newDesa['provinsi'] ?? '')) ?: 'Jawa Barat',
                    'alamat_desa' => trim((string) ($newDesa['alamat_desa'] ?? '')) ?: null,
                ],
            );
            $data['desa_id'] = $desa->id;
        }

        if (is_array($newCategory) && trim((string) ($newCategory['nama_category'] ?? '')) !== '') {
            $category = EventCategory::firstOrCreate(
                ['nama_category' => trim((string) $newCategory['nama_category'])],
                [
                    'deskripsi_category' => trim((string) ($newCategory['deskripsi_category'] ?? '')) ?: 'Kategori acara desa.',
                ],
            );
            $data['category_id'] = $category->id;
        }

        if (is_array($newLokasi) && trim((string) ($newLokasi['nama_tempat'] ?? '')) !== '') {
            $lokasiName = trim((string) $newLokasi['nama_tempat']);
            $lokasi = LokasiPin::firstOrCreate(
                ['nama_tempat' => $lokasiName],
                [
                    'alamat' => trim((string) ($newLokasi['alamat'] ?? $lokasiName)),
                    'latitude' => (float) $newLokasi['latitude'],
                    'longitude' => (float) $newLokasi['longitude'],
                    'icon' => 'map-pin',
                    'map_popup_title' => $lokasiName,
                    'map_popup_desc' => trim((string) ($newLokasi['alamat'] ?? '')),
                ],
            );
            $data['lokasi_id'] = $lokasi->id;
        }

        return $data;
    }

    private function capabilitiesFor(User $user): array
    {
        if ($user->isAdmin()) {
            return [
                'role_summary' => 'Admin',
                'is_owner' => true,
                'can_manage_events' => true,
                'can_view_finance' => true,
                'can_view_analytics' => true,
                'can_manage_team' => true,
            ];
        }

        $activeRoles = EventOrganizer::query()
            ->where('user_id', $user->id)
            ->where('status_member', 'AKTIF')
            ->distinct()
            ->pluck('role_event')
            ->all();

        $isPrimaryOrganizer = $user->hasRole(UserRole::Penyelenggara);
        $isOwner = $isPrimaryOrganizer || in_array('PENYELENGGARA', $activeRoles, true);
        $isFinance = in_array('PAYMENT_ADMIN', $activeRoles, true);
        $isSecretary = in_array('TRAFFIC_ADMIN', $activeRoles, true);
        $isTicketAdmin = in_array('TICKET_ADMIN', $activeRoles, true);

        $roleSummary = match (true) {
            $isOwner => 'Pemilik Event',
            $isSecretary && $isFinance => 'Sekretaris & Keuangan',
            $isSecretary => 'Sekretaris',
            $isFinance => 'Bagian Keuangan',
            $isTicketAdmin => 'Admin Tiket',
            default => 'Tim Acara',
        };

        return [
            'role_summary' => $roleSummary,
            'is_owner' => $isOwner,
            'can_manage_events' => $isOwner,
            'can_view_finance' => $isOwner || $isFinance,
            'can_view_analytics' => $isOwner || $isSecretary || $isTicketAdmin,
            'can_manage_team' => $isOwner || $isSecretary,
        ];
    }

    private function syncEventTickets(Event $event, ?array $ticketsPayload): void
    {
        $expiry = $event->tanggal_selesai;

        if ($event->jenis_event === 'GRATIS') {
            $kategori = KategoriTiket::firstOrCreate(['nama_kategori' => 'Warga Desa']);
            $existingFree = $event->tickets()->where('harga_tiket', 0)->first();

            if ($existingFree) {
                $existingFree->update([
                    'nama_tiket' => 'Tiket Gratis ' . $event->nama_event,
                    'jenis_tiket' => 'GRATIS',
                    'qty' => max(1, (int) $event->max_peserta),
                    'tanggal_exp' => $expiry,
                ]);
                $keepId = $existingFree->id;
            } else {
                $created = Tiket::create([
                    'event_id' => $event->id,
                    'kategori_tiket_id' => $kategori->id,
                    'nama_tiket' => 'Tiket Gratis ' . $event->nama_event,
                    'harga_tiket' => 0,
                    'jenis_tiket' => 'GRATIS',
                    'qty' => max(1, (int) $event->max_peserta),
                    'tanggal_exp' => $expiry,
                ]);
                $keepId = $created->id;
            }

            // Hapus tiket berbayar lama yang belum pernah terjual jika acara diubah ke Gratis.
            $event->tickets()
                ->where('id', '!=', $keepId)
                ->whereDoesntHave('detailTransaksi')
                ->whereDoesntHave('tiketUsers')
                ->delete();

            return;
        }

        if (! is_array($ticketsPayload) || $ticketsPayload === []) {
            return;
        }

        $keptIds = [];

        foreach ($ticketsPayload as $item) {
            $jenis = strtoupper((string) ($item['jenis_tiket'] ?? 'REGULER'));
            $kategoriNama = match ($jenis) {
                'VIP' => 'VIP',
                'EARLY_BIRD' => 'Early Bird',
                'PELAJAR' => 'Pelajar',
                default => 'Umum',
            };
            $kategori = KategoriTiket::firstOrCreate(['nama_kategori' => $kategoriNama]);

            $payload = [
                'kategori_tiket_id' => $kategori->id,
                'nama_tiket' => trim((string) $item['nama_tiket']),
                'harga_tiket' => (float) $item['harga_tiket'],
                'jenis_tiket' => $jenis,
                'qty' => max(1, (int) $item['qty']),
                'tanggal_exp' => $expiry,
            ];

            $ticketId = isset($item['id']) && $item['id'] !== '' ? (int) $item['id'] : null;
            $existing = $ticketId ? $event->tickets()->whereKey($ticketId)->first() : null;

            if ($existing) {
                $existing->update($payload);
                $keptIds[] = $existing->id;
            } else {
                $created = $event->tickets()->create($payload);
                $keptIds[] = $created->id;
            }
        }

        // Hapus tiket lama yang dihapus dari form selama belum ada transaksi.
        $event->tickets()
            ->whereNotIn('id', $keptIds)
            ->whereDoesntHave('detailTransaksi')
            ->whereDoesntHave('tiketUsers')
            ->delete();
    }

    private function ensureCanManageEvents(User $user): void
    {
        if ($user->hasRole(UserRole::Penyelenggara)) {
            return;
        }

        $isOwner = EventOrganizer::where('user_id', $user->id)
            ->where('role_event', 'PENYELENGGARA')
            ->where('status_member', 'AKTIF')
            ->exists();

        abort_unless($isOwner, 403, 'Hanya Pemilik Event yang dapat membuat atau mengubah acara.');
    }

    private function eventsFor(User $user): Builder
    {
        if ($user->isAdmin()) {
            return Event::query();
        }

        return Event::whereHas('organizers', fn ($query) => $query
            ->where('user_id', $user->id)
            ->where('status_member', 'AKTIF'));
    }

    private function eventsForRoles(User $user, array $roles): Builder
    {
        if ($user->isAdmin()) {
            return Event::query();
        }

        return Event::whereHas('organizers', fn ($query) => $query
            ->where('user_id', $user->id)
            ->whereIn('role_event', $roles)
            ->where('status_member', 'AKTIF'));
    }

    private function ownedEvent(User $user, int $id): Event
    {
        $event = Event::findOrFail($id);

        if ($user->isAdmin()) {
            return $event;
        }

        $isOwner = EventOrganizer::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->where('role_event', 'PENYELENGGARA')
            ->where('status_member', 'AKTIF')
            ->exists();

        abort_unless($isOwner, 403, 'Anda tidak memiliki acara ini.');

        return $event;
    }

    private function canManageTeamForEvent(User $user, int $eventId): Event
    {
        $event = Event::findOrFail($eventId);

        if ($user->isAdmin()) {
            return $event;
        }

        $allowed = EventOrganizer::where('event_id', $event->id)
            ->where('user_id', $user->id)
            ->whereIn('role_event', ['PENYELENGGARA', 'TRAFFIC_ADMIN'])
            ->where('status_member', 'AKTIF')
            ->exists();

        abort_unless($allowed, 403, 'Anda tidak memiliki izin mengelola tim pada acara ini.');

        return $event;
    }

    private function storeImage(mixed $image): ?string
    {
        if ($image === null) {
            return null;
        }

        $path = $image->store('events', 'public');

        if ($path === false) {
            throw new RuntimeException('Gagal menyimpan gambar acara.');
        }

        return $path;
    }
}
