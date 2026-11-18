<?php

namespace Modules\EventVillage\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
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
        $data = $request->safe()->except('berkas');
        $file = $request->file('berkas');

        $data['berkas'] = $file->store('berkas_event_village', 'public');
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
        $data = $request->safe()->except('berkas');

        if ($request->hasFile('berkas')) {
            if ($eventVillage->berkas) {
                Storage::disk('public')->delete($eventVillage->berkas);
            }

            $file = $request->file('berkas');
            $data['berkas'] = $file->store('berkas_event_village', 'public');
            $data['nama_berkas'] = $file->getClientOriginalName();
        }

        $eventVillage->update($data);

        return response()->json(['success' => 'Data Event Village berhasil diperbarui.']);
    }

    public function destroy(EventVillage $eventVillage): JsonResponse
    {
        if ($eventVillage->berkas) {
            Storage::disk('public')->delete($eventVillage->berkas);
        }

        $eventVillage->delete();

        return response()->json(['success' => 'Data Event Village berhasil dihapus.']);
    }
}