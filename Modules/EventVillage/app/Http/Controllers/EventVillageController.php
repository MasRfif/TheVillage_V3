<?php

namespace Modules\EventVillage\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Inertia\Inertia;
use Inertia\Response;
use Modules\EventVillage\Http\Requests\DeleteEventVillageRequest;
use Modules\EventVillage\Http\Requests\EventVillageRequest;
use Modules\EventVillage\Models\EventVillage;

class EventVillageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('EventVillage::index');
    }

    public function getData(): JsonResponse
    {
        return response()->json(EventVillage::latest()->get());
    }

    public function store(EventVillageRequest $request): JsonResponse
    {
        $data = $request->validated();
        $file = $data['berkas'];
        unset($data['berkas']);
        $path = $file->store('berkas_event_village', 'public');

        if ($path === false) {
            throw new RuntimeException('Gagal menyimpan berkas Event Village.');
        }

        $data['berkas'] = $path;
        $data['nama_berkas'] = $file->getClientOriginalName();

        EventVillage::create($data);

        return response()->json(['success' => 'Data Event Village berhasil disimpan.']);
    }

    public function edit(EventVillage $eventVillage): JsonResponse
    {
        return response()->json($eventVillage);
    }

    public function update(EventVillageRequest $request, EventVillage $eventVillage): JsonResponse
    {
        $data = $request->validated();
        $file = $data['berkas'] ?? null;
        unset($data['berkas']);
        $oldPath = $eventVillage->berkas;

        if ($file !== null) {
            $path = $file->store('berkas_event_village', 'public');

            if ($path === false) {
                throw new RuntimeException('Gagal menyimpan berkas Event Village.');
            }

            $data['berkas'] = $path;
            $data['nama_berkas'] = $file->getClientOriginalName();
        }

        $eventVillage->update($data);

        if ($file !== null && $oldPath !== null) {
            Storage::disk('public')->delete($oldPath);
        }

        return response()->json(['success' => 'Data Event Village berhasil diperbarui.']);
    }

    public function destroy(DeleteEventVillageRequest $request, EventVillage $eventVillage): JsonResponse
    {
        $request->validated();

        if ($eventVillage->berkas) {
            Storage::disk('public')->delete($eventVillage->berkas);
        }

        $eventVillage->delete();

        return response()->json(['success' => 'Data Event Village berhasil dihapus.']);
    }
}