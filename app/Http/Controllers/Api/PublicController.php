<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Api\PublicApi\FaqSubmitRequest;
use App\Models\Desa;
use App\Models\Event;
use App\Models\EventCategory;
use App\Models\Faq;
use App\Models\LokasiPin;
use App\Models\PaymentMethod;
use App\Models\Rating;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends ApiController
{
    public function events(Request $request): JsonResponse
    {
        $events = Event::query()
            ->with(['category', 'desa', 'lokasi', 'images'])
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->when($request->query('q'), fn ($query, $search) => $query->where('nama_event', 'like', '%'.$search.'%'))
            ->when($request->query('category_id'), fn ($query, $categoryId) => $query->where('category_id', $categoryId))
            ->when($request->query('jenis_event'), fn ($query, $type) => $query->where('jenis_event', $type))
            ->when($request->query('kabupaten'), fn ($query, $city) => $query->whereHas(
                'desa',
                fn ($desaQuery) => $desaQuery->where('kabupaten', $city),
            ))
            ->orderBy('tanggal_mulai')
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($events);
    }

    public function showEvent(int $id): JsonResponse
    {
        $event = Event::query()
            ->with(['category', 'desa', 'lokasi', 'images', 'tickets'])
            ->where('status_event', 'PUBLISHED')
            ->where('visibility_type', 'PUBLIC')
            ->findOrFail($id);

        return response()->json(['data' => $event]);
    }

    public function categories(): JsonResponse
    {
        return response()->json(['data' => EventCategory::orderBy('nama_category')->get()]);
    }

    public function cities(): JsonResponse
    {
        return response()->json([
            'data' => Desa::query()->select('kabupaten')->distinct()->orderBy('kabupaten')->pluck('kabupaten'),
        ]);
    }

    public function locations(): JsonResponse
    {
        $locations = LokasiPin::query()
            ->whereHas('events', fn ($query) => $query->where('status_event', 'PUBLISHED'))
            ->with(['events' => fn ($query) => $query->where('status_event', 'PUBLISHED')])
            ->get();

        return response()->json(['data' => $locations]);
    }

    public function testimonials(): JsonResponse
    {
        $ratings = Rating::query()
            ->with(['user', 'event'])
            ->latest()
            ->paginate($this->perPage())
            ->withQueryString();

        return $this->paginated($ratings);
    }

    public function paymentMethods(): JsonResponse
    {
        return response()->json([
            'data' => PaymentMethod::where('status_metode', 'AKTIF')->orderBy('nama_metode')->get(),
        ]);
    }

    public function faq(): JsonResponse
    {
        return response()->json([
            'data' => Faq::whereNotNull('jawaban')->latest()->get(),
        ]);
    }

    public function submitFaq(FaqSubmitRequest $request): JsonResponse
    {
        $faq = Faq::create([
            ...$request->validated(),
            'user_id' => $request->user()?->id,
        ]);

        return response()->json(['data' => $faq], 201);
    }
}
