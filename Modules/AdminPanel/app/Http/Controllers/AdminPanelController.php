<?php

namespace Modules\AdminPanel\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\Admin\AnswerFaqRequest;
use App\Http\Requests\Api\Admin\VerifyEventRequest;
use App\Models\AutoValidationRule;
use App\Models\Cctv;
use App\Models\Event;
use App\Models\EventVerification;
use App\Models\Faq;
use App\Models\KategoriTiket;
use App\Models\Tiket;
use App\Models\Transaksi;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class AdminPanelController extends Controller
{
    public function dashboard(): Response
    {
        return Inertia::render('AdminPanel::dashboard', [
            'stats' => [
                'users' => User::count(),
                'events' => Event::count(),
                'pending_events' => Event::where('status_event', 'PENDING')->count(),
                'transactions' => Transaksi::count(),
                'revenue' => Transaksi::where('is_paid', true)->sum('total_harga'),
            ],
            'pendingEvents' => Event::query()
                ->with(['desa', 'category', 'lokasi', 'images', 'organizers.user'])
                ->where('status_event', 'PENDING')
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }

    public function events(Request $request): Response
    {
        $status = $request->query('status_event', $request->route('status_event'));

        return Inertia::render('AdminPanel::events', [
            'events' => Event::query()
                ->with(['desa', 'category', 'lokasi', 'images', 'organizers.user', 'tickets'])
                ->when($status, fn (Builder $query) => $query->where('status_event', $status))
                ->latest()
                ->paginate(10)
                ->withQueryString(),
            'status' => $status,
        ]);
    }

    public function verifyEvent(VerifyEventRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $event = Event::findOrFail($data['event_id']);

        if ($event->status_event !== 'PENDING') {
            throw ValidationException::withMessages([
                'event_id' => 'Acara tidak lagi menunggu verifikasi.',
            ]);
        }

        $rule = $data['decision'] === 'APPROVE'
            ? AutoValidationRule::query()
                ->where('status_rule', 'AKTIF')
                ->where('kategori_aman', true)
                ->where('max_peserta', '>=', $event->max_peserta)
                ->get()
                ->first(fn (AutoValidationRule $rule) => ! $rule->wajib_lokasi_valid || $event->lokasi_id !== null)
            : null;

        DB::transaction(function () use ($data, $event, $rule, $request): void {
            $approved = $data['decision'] === 'APPROVE';
            $event->update([
                'status_event' => $approved ? 'PUBLISHED' : 'REJECTED',
            ]);

            if ($approved && $event->jenis_event === 'GRATIS' && $event->tickets()->doesntExist()) {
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
            }

            EventVerification::create([
                'event_id' => $event->id,
                'user_id' => $request->user()->id,
                'rule_id' => $rule?->id,
                'status_verif' => $approved ? 'APPROVED' : 'REJECTED',
                'tipe_verif' => $rule ? 'AUTO' : 'MANUAL',
                'alasan' => $data['reason'] ?? null,
                'verified_at' => now(),
            ]);
        });

        return back()->with('success', 'Verifikasi acara berhasil disimpan.');
    }

    public function transactions(): Response
    {
        return Inertia::render('AdminPanel::transactions', [
            'transactions' => Transaksi::query()
                ->with(['user', 'payments.paymentMethod', 'details.tiket.event'])
                ->latest()
                ->paginate(10),
        ]);
    }

    public function cctv(): Response
    {
        return Inertia::render('AdminPanel::cctv', [
            'streams' => Cctv::with('event')->latest()->paginate(10),
        ]);
    }

    public function geoStats(): Response
    {
        $stats = DB::table('desa')
            ->leftJoin('events', 'events.desa_id', '=', 'desa.id')
            ->select('desa.id', 'desa.nama_desa', DB::raw('COUNT(events.id) as events_count'))
            ->groupBy('desa.id', 'desa.nama_desa')
            ->orderBy('desa.nama_desa')
            ->get();

        return Inertia::render('AdminPanel::geo-stats', ['stats' => $stats]);
    }

    public function faq(): Response
    {
        return Inertia::render('AdminPanel::faq', [
            'faqs' => Faq::with('user')
                ->whereNull('jawaban')
                ->latest()
                ->paginate(10),
        ]);
    }

    public function answerFaq(AnswerFaqRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $faq = Faq::findOrFail($data['faq_id']);
        $faq->update(['jawaban' => $data['jawaban']]);

        return back()->with('success', 'Jawaban FAQ berhasil disimpan.');
    }
}
