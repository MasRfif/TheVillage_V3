<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\Api\PublicApi\FaqSubmitRequest;
use App\Models\Desa;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\Faq;
use App\Models\Feedback;
use App\Models\KategoriTiket;
use App\Models\Tiket;
use App\Models\TiketUser;
use App\Models\LokasiPin;
use App\Models\Rating;
use App\Models\Statistik;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function splash(): Response
    {
        return Inertia::render('Public/SplashPage');
    }

    public function home(): Response
    {
        $events = Event::query()
            ->with([
                'category',
                'desa',
                'lokasi',
                'images',
                'tickets' => fn ($query) => $query->orderBy('harga_tiket'),
            ])
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->where('tanggal_mulai', '>=', now())
            ->orderBy('tanggal_mulai')
            ->get();

        $publicEventQuery = fn ($query) => $query
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC');

        $feedback = Feedback::query()
            ->with(['user', 'event'])
            ->whereHas('event', $publicEventQuery)
            ->latest()
            ->limit(12)
            ->get();

        $ratings = Rating::query()
            ->whereHas('event', $publicEventQuery)
            ->get()
            ->keyBy(fn (Rating $rating) => "{$rating->user_id}:{$rating->event_id}");

        $testimonials = $feedback->map(fn (Feedback $entry) => [
            'id' => $entry->id,
            'name' => $entry->user?->name ?? 'Warga',
            'event' => $entry->event?->nama_event ?? 'Acara desa',
            'text' => $entry->text,
            'rating' => $ratings->get("{$entry->user_id}:{$entry->event_id}")?->rate,
        ]);

        return Inertia::render('Public/HomePage', [
            'events' => $events,
            'categories' => EventCategory::orderBy('nama_category')->get(),
            'schedule' => $events->take(5)->values(),
            'testimonials' => $testimonials,
            'averageRating' => round((float) Rating::query()
                ->whereHas('event', $publicEventQuery)
                ->avg('rate'), 1),
            'ratingCount' => Rating::query()
                ->whereHas('event', $publicEventQuery)
                ->count(),
        ]);
    }

    public function role()
    {
        $roles = [
            [
                'id' => 'USER',
                'judul' => 'Pengguna Biasa',
                'to' => route('register'),
                'desc' => 'Temukan kegiatan di desamu, daftar acara, dan beli tiket.',
            ],
            [
                'id' => 'PENYELENGGARA',
                'judul' => 'Penyelenggara Acara',
                'to' => route('register', ['role' => UserRole::Penyelenggara->value]),
                'desc' => 'Daftarkan diri sebagai penyelenggara dan siapkan acara untuk warga.',
            ],
        ];

        return Inertia::render('Public/Role', ['roles' => $roles]);
    }

    public function events(Request $request)
    {
        $category = (string) $request->query('category', $request->query('tag', ''));
        $city = (string) $request->query('city', '');
        $q = trim((string) $request->query('q', ''));

        $events = Event::query()
            ->with(['category', 'desa', 'lokasi', 'images', 'tickets'])
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->when($category !== '', fn ($query) => $query->whereHas(
                'category',
                fn ($categoryQuery) => $categoryQuery->where('nama_category', $category),
            ))
            ->when($city !== '', fn ($query) => $query->whereHas(
                'desa',
                fn ($desaQuery) => $desaQuery->where('kabupaten', $city),
            ))
            ->when($q !== '', fn ($query) => $query->where(function ($eventQuery) use ($q) {
                $eventQuery
                    ->where('nama_event', 'like', "%{$q}%")
                    ->orWhereHas('desa', fn ($desaQuery) => $desaQuery
                        ->where('nama_desa', 'like', "%{$q}%")
                        ->orWhere('kabupaten', 'like', "%{$q}%"))
                    ->orWhereHas('lokasi', fn ($locationQuery) => $locationQuery
                        ->where('nama_tempat', 'like', "%{$q}%"));
            }))
            ->orderBy('tanggal_mulai')
            ->get();

        return Inertia::render('Public/Events/Index', [
            'events' => $events,
            'categories' => EventCategory::orderBy('nama_category')->get(),
            'cities' => Desa::query()
                ->whereNotNull('kabupaten')
                ->distinct()
                ->orderBy('kabupaten')
                ->pluck('kabupaten'),
            'category' => $category,
            'tag' => $category,
            'city' => $city,
            'q' => $q,
        ]);
    }

    public function eventShow(int $id)
    {
        $event = Event::query()
            ->with(['category', 'desa', 'lokasi', 'images', 'tickets', 'organizers.user', 'statistik'])
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->findOrFail($id);

        // Pastikan acara GRATIS lama yang terlanjur terbit tanpa baris tiket otomatis memiliki tiket gratis.
        if ($event->jenis_event === 'GRATIS' && $event->tickets->isEmpty()) {
            $kategori = KategoriTiket::firstOrCreate(['nama_kategori' => 'Warga Desa']);
            Tiket::create([
                'event_id' => $event->id,
                'kategori_tiket_id' => $kategori->id,
                'nama_tiket' => 'Tiket Gratis ' . $event->nama_event,
                'harga_tiket' => 0,
                'jenis_tiket' => 'GRATIS',
                'qty' => max(1, (int) $event->max_peserta),
                'tanggal_exp' => $event->tanggal_selesai,
            ]);
            $event->load('tickets');
        }

        // Catat kunjungan halaman acara agar Sekretaris & Pemilik Event bisa memantau statistik pengunjung.
        $stat = Statistik::firstOrCreate(
            ['event_id' => $event->id],
            ['view_count' => 0, 'like_count' => 0],
        );
        $stat->increment('view_count');
        $event->setRelation('statistik', $stat->fresh());

        $user = auth()->user();
        $canReview = false;
        $userReview = null;

        if ($user) {
            $canReview = TiketUser::query()
                ->where('user_id', $user->id)
                ->whereHas('tiket', fn ($q) => $q->where('event_id', $event->id))
                ->exists();

            $existingRating = Rating::where('user_id', $user->id)
                ->where('event_id', $event->id)
                ->first();
            $existingFeedback = Feedback::where('user_id', $user->id)
                ->where('event_id', $event->id)
                ->latest()
                ->first();

            if ($existingRating || $existingFeedback) {
                $userReview = [
                    'rate' => $existingRating?->rate ?? 5,
                    'text' => $existingFeedback?->text ?? '',
                ];
            }
        }

        $ratings = Rating::with('user')
            ->where('event_id', $event->id)
            ->latest()
            ->get();

        $feedbackList = Feedback::with('user')
            ->where('event_id', $event->id)
            ->latest()
            ->get();

        $ratingsByUser = $ratings->keyBy('user_id');

        $reviews = $feedbackList->map(function ($fb) use ($ratingsByUser) {
            $matchedRating = $fb->user_id ? $ratingsByUser->get($fb->user_id) : null;

            return [
                'id' => $fb->id,
                'user_name' => $fb->user?->name ?? 'Warga',
                'rate' => $matchedRating?->rate ?? null,
                'text' => $fb->text,
                'created_at' => $fb->created_at?->toIso8601String(),
            ];
        })->values();

        return Inertia::render('Public/Events/Show', [
            'event' => $event,
            'ratings' => $ratings->take(20)->values(),
            'feedback' => $feedbackList->take(20)->values(),
            'reviews' => $reviews,
            'ratingSummary' => [
                'average' => $ratings->count() > 0 ? round($ratings->avg('rate'), 1) : null,
                'count' => $ratings->count(),
            ],
            'canReview' => $canReview,
            'userReview' => $userReview,
        ]);
    }

    public function eventReviewSubmit(Request $request, int $id)
    {
        $event = Event::query()
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->findOrFail($id);

        $user = $request->user();

        $hasTicket = TiketUser::query()
            ->where('user_id', $user->id)
            ->whereHas('tiket', fn ($q) => $q->where('event_id', $event->id))
            ->exists();

        if (! $hasTicket) {
            return back()->withErrors([
                'review' => 'Ulasan hanya dapat diberikan oleh peserta yang sudah memiliki tiket acara ini.',
            ]);
        }

        $validated = $request->validate([
            'rate' => ['required', 'integer', 'min:1', 'max:5'],
            'text' => ['required', 'string', 'min:5', 'max:1000'],
        ], [
            'rate.required' => 'Silakan pilih jumlah bintang penilaian.',
            'rate.min' => 'Penilaian minimal 1 bintang.',
            'rate.max' => 'Penilaian maksimal 5 bintang.',
            'text.required' => 'Ulasan tidak boleh kosong.',
            'text.min' => 'Ulasan minimal 5 karakter.',
            'text.max' => 'Ulasan maksimal 1000 karakter.',
        ]);

        Rating::updateOrCreate(
            ['user_id' => $user->id, 'event_id' => $event->id],
            ['rate' => $validated['rate']],
        );

        Feedback::updateOrCreate(
            ['user_id' => $user->id, 'event_id' => $event->id],
            ['text' => trim($validated['text'])],
        );

        return redirect()
            ->route('events.show', $event->id)
            ->with('success', 'Terima kasih! Ulasan dan penilaian Anda berhasil disimpan.');
    }

    public function faq()
    {
        return Inertia::render('Public/Faq', [
            'faqs' => Faq::whereNotNull('jawaban')
                ->latest()
                ->orderByDesc('id')
                ->get(),
        ]);
    }

    public function faqSubmit(FaqSubmitRequest $request)
    {
        Faq::create([
            ...$request->validated(),
            'user_id' => $request->user()->id,
        ]);

        return redirect()->route('faq')->with('success', 'Pertanyaan terkirim! Admin akan segera membalas.');
    }

    public function map()
    {
        $publicEvents = fn ($query) => $query
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->orderBy('tanggal_mulai');

        return Inertia::render('Public/Map', [
            'locations' => LokasiPin::query()
                ->with(['events' => $publicEvents])
                ->whereHas('events', $publicEvents)
                ->orderBy('nama_tempat')
                ->get(),
        ]);
    }
}
