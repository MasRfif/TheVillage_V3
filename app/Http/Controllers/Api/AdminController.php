<?php

namespace App\Http\Controllers\Api;

use App\Enums\UserRole;
use App\Http\Requests\Api\Admin\AnswerFaqRequest;
use App\Http\Requests\Api\Admin\StoreUserRequest;
use App\Http\Requests\Api\Admin\UpdateUserRequest;
use App\Http\Requests\Api\Admin\VerifyEventRequest;
use App\Models\AutoValidationRule;
use App\Models\Cctv;
use App\Models\Event;
use App\Models\EventVerification;
use App\Models\Faq;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminController extends ApiController
{
    public function dashboardStats(): JsonResponse
    {
        return response()->json([
            'data' => [
                'users' => User::count(),
                'events' => Event::count(),
                'pending_events' => Event::where('status_event', 'PENDING')->count(),
                'transactions' => Transaksi::count(),
                'revenue' => Transaksi::where('is_paid', true)->sum('total_harga'),
            ],
        ]);
    }

    public function events(Request $request): JsonResponse
    {
        $events = Event::query()
            ->with(['desa', 'category', 'lokasi'])
            ->when($request->query('status_event'), fn ($query, $status) => $query->where('status_event', $status))
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($events);
    }

    public function pendingEvents(): JsonResponse
    {
        $events = Event::with(['desa', 'category', 'lokasi'])
            ->where('status_event', 'PENDING')
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($events);
    }

    public function verifyEvent(VerifyEventRequest $request): JsonResponse
    {
        $data = $request->validated();
        $event = Event::findOrFail($data['event_id']);

        if ($event->status_event !== 'PENDING') {
            return response()->json(['message' => 'Acara tidak lagi menunggu verifikasi.'], 409);
        }

        $rule = $data['decision'] === 'APPROVE'
            ? AutoValidationRule::query()
                ->where('status_rule', 'AKTIF')
                ->where('kategori_aman', true)
                ->where('max_peserta', '>=', $event->max_peserta)
                ->get()
                ->first(fn (AutoValidationRule $rule) => ! $rule->wajib_lokasi_valid || $event->lokasi_id !== null)
            : null;

        return DB::transaction(function () use ($data, $event, $rule, $request): JsonResponse {
            $approved = $data['decision'] === 'APPROVE';
            $event->update([
                'status_event' => $approved
                    ? ($rule ? 'AUTO_APPROVED' : 'APPROVED')
                    : 'REJECTED',
            ]);

            EventVerification::create([
                'event_id' => $event->id,
                'user_id' => $request->user()->id,
                'rule_id' => $rule?->id,
                'status_verif' => $approved ? 'APPROVED' : 'REJECTED',
                'tipe_verif' => $rule ? 'AUTO' : 'MANUAL',
                'alasan' => $data['reason'] ?? null,
                'verified_at' => now(),
            ]);

            return response()->json(['data' => $event->fresh()]);
        });
    }

    public function users(Request $request): JsonResponse
    {
        $users = User::query()
            ->when($request->query('q'), fn ($query, $search) => $query->where(
                fn ($userQuery) => $userQuery
                    ->where('name', 'like', '%'.$search.'%')
                    ->orWhere('email', 'like', '%'.$search.'%'),
            ))
            ->when($request->query('role'), fn ($query, $role) => $query->where('role', $role))
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($users);
    }

    public function storeUser(StoreUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json(['data' => $user], 201);
    }

    public function updateUser(UpdateUserRequest $request, int $user): JsonResponse
    {
        $target = User::findOrFail($user);
        $data = $request->validated();
        $isAdminRole = in_array($data['role'], [UserRole::AdminBg->value, UserRole::AdminSystem->value], true);

        if ($target->is($request->user()) && ! $isAdminRole) {
            return response()->json(['message' => 'Admin tidak dapat menurunkan role akunnya sendiri.'], 403);
        }

        if (empty($data['password'])) {
            unset($data['password']);
        }

        $target->update($data);

        return response()->json(['data' => $target->fresh()]);
    }

    public function destroyUser(Request $request, int $user): JsonResponse
    {
        $target = User::findOrFail($user);

        if ($target->is($request->user())) {
            return response()->json(['message' => 'Admin tidak dapat menghapus akunnya sendiri.'], 403);
        }

        $target->delete();

        return response()->json(['data' => ['message' => 'Pengguna berhasil dihapus.']]);
    }

    public function transactions(): JsonResponse
    {
        $transactions = Transaksi::with(['user', 'payments.paymentMethod'])
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($transactions);
    }

    public function cctv(): JsonResponse
    {
        $streams = Cctv::with('event')->latest()->paginate($this->perPage());

        return $this->paginated($streams);
    }

    public function geoStats(): JsonResponse
    {
        $stats = DB::table('desa')
            ->leftJoin('events', 'events.desa_id', '=', 'desa.id')
            ->select('desa.id', 'desa.nama_desa', DB::raw('COUNT(events.id) as events_count'))
            ->groupBy('desa.id', 'desa.nama_desa')
            ->orderBy('desa.nama_desa')
            ->get();

        return response()->json(['data' => $stats]);
    }

    public function pendingFaq(): JsonResponse
    {
        $faqs = Faq::with('user')
            ->whereNull('jawaban')
            ->latest()
            ->paginate($this->perPage());

        return $this->paginated($faqs);
    }

    public function answerFaq(AnswerFaqRequest $request): JsonResponse
    {
        $data = $request->validated();
        $faq = Faq::findOrFail($data['faq_id']);
        $faq->update(['jawaban' => $data['jawaban']]);

        return response()->json(['data' => $faq->fresh()]);
    }
}
