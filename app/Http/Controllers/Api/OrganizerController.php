<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Api\Organizer\AddTeamMemberRequest;
use App\Http\Requests\Api\Organizer\StoreEventRequest;
use App\Http\Requests\Api\Organizer\UpdateEventRequest;
use App\Http\Requests\Api\Organizer\UpdateTeamMemberRequest;
use App\Models\DetailTransaksi;
use App\Models\Event;
use App\Models\EventImage;
use App\Models\EventOrganizer;
use App\Models\LaporanEvent;
use App\Models\Payment;
use App\Models\Tiket;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class OrganizerController extends ApiController
{
    public function dashboardStats(Request $request): JsonResponse
    {
        $eventIds = $this->eventsFor($request->user())->pluck('events.id');

        return response()->json([
            'data' => [
                'events' => $eventIds->count(),
                'tickets_sold' => DetailTransaksi::whereHas('tiket', fn ($query) => $query->whereIn('event_id', $eventIds))
                    ->sum('jumlah'),
                'revenue' => Transaksi::where('is_paid', true)
                    ->whereHas('details.tiket', fn ($query) => $query->whereIn('event_id', $eventIds))
                    ->sum('total_harga'),
            ],
        ]);
    }

    public function events(Request $request): JsonResponse
    {
        $events = $this->eventsFor($request->user())
            ->with(['desa', 'category', 'lokasi', 'images'])
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($events);
    }

    public function storeEvent(StoreEventRequest $request): JsonResponse
    {
        $data = $request->validated();
        $image = $data['image'] ?? null;
        unset($data['image']);
        $imagePath = $image?->store('events', 'public');

        if ($image !== null && $imagePath === false) {
            throw new \RuntimeException('Gagal menyimpan gambar acara.');
        }

        $event = DB::transaction(function () use ($data, $imagePath, $request): Event {
            $event = Event::create([
                ...$data,
                'status_event' => 'PENDING',
            ]);

            EventOrganizer::create([
                'user_id' => $request->user()->id,
                'event_id' => $event->id,
                'role_event' => 'PENYELENGGARA',
                'status_member' => 'AKTIF',
            ]);

            if ($imagePath !== null) {
                $event->images()->create(['image_url' => $imagePath]);
            }

            return $event;
        });

        return response()->json(['data' => $event->load(['desa', 'category', 'lokasi', 'images'])], 201);
    }

    public function updateEvent(UpdateEventRequest $request, int $id): JsonResponse
    {
        $event = $this->ownedEvent($request->user(), $id);
        $data = $request->validated();
        $image = $data['image'] ?? null;
        unset($data['image']);
        $oldPaths = $image !== null ? $event->images()->pluck('image_url')->all() : [];
        $imagePath = $image?->store('events', 'public');

        if ($image !== null && $imagePath === false) {
            throw new \RuntimeException('Gagal menyimpan gambar acara.');
        }

        DB::transaction(function () use ($data, $event, $imagePath): void {
            $event->update($data);

            if ($imagePath !== null) {
                $event->images()->delete();
                $event->images()->create(['image_url' => $imagePath]);
            }
        });

        if ($imagePath !== null) {
            Storage::disk('public')->delete($oldPaths);
        }

        return response()->json(['data' => $event->fresh()->load(['desa', 'category', 'lokasi', 'images'])]);
    }

    public function destroyEvent(Request $request, int $id): JsonResponse
    {
        $event = $this->ownedEvent($request->user(), $id);
        $imagePaths = $event->images()->pluck('image_url')->all();

        DB::transaction(fn () => $event->delete());
        Storage::disk('public')->delete($imagePaths);

        return response()->json(['data' => ['message' => 'Acara berhasil dihapus.']]);
    }

    public function payments(Request $request): JsonResponse
    {
        $eventIds = $this->eventsFor($request->user())->pluck('events.id');
        $payments = Payment::query()
            ->with(['transaksi.user', 'paymentMethod'])
            ->whereHas('transaksi.details.tiket', fn ($query) => $query->whereIn('event_id', $eventIds))
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($payments);
    }

    public function tickets(Request $request): JsonResponse
    {
        $eventIds = $this->eventsFor($request->user())->pluck('events.id');
        $tickets = Tiket::with('event')
            ->whereIn('event_id', $eventIds)
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($tickets);
    }

    public function reports(Request $request): JsonResponse
    {
        $eventIds = $this->eventsFor($request->user())->pluck('events.id');
        $reports = LaporanEvent::with('event')
            ->whereIn('event_id', $eventIds)
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($reports);
    }

    public function team(Request $request): JsonResponse
    {
        $eventIds = $this->eventsFor($request->user())->pluck('events.id');
        $members = EventOrganizer::with(['event', 'user'])
            ->whereIn('event_id', $eventIds)
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($members);
    }

    public function storeTeamMember(AddTeamMemberRequest $request): JsonResponse
    {
        $data = $request->validated();
        $this->ownedEvent($request->user(), $data['event_id']);

        if (EventOrganizer::where('event_id', $data['event_id'])->where('user_id', $data['user_id'])->exists()) {
            return response()->json(['message' => 'Pengguna sudah terdaftar dalam tim acara.'], 409);
        }

        $member = EventOrganizer::create([
            ...$data,
            'status_member' => $data['status_member'] ?? 'PENDING',
        ]);

        return response()->json(['data' => $member->load(['event', 'user'])], 201);
    }

    public function updateTeamMember(UpdateTeamMemberRequest $request, int $id): JsonResponse
    {
        $member = EventOrganizer::with('event')->findOrFail($id);
        $this->ownedEvent($request->user(), $member->event_id);
        $member->update($request->validated());

        return response()->json(['data' => $member->fresh()->load(['event', 'user'])]);
    }

    public function destroyTeamMember(Request $request, int $id): JsonResponse
    {
        $member = EventOrganizer::with('event')->findOrFail($id);
        $this->ownedEvent($request->user(), $member->event_id);
        $member->delete();

        return response()->json(['data' => ['message' => 'Anggota tim berhasil dihapus.']]);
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
}
