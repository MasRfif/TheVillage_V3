<?php

use Illuminate\Support\Facades\Route;
use Modules\EventVillage\Http\Controllers\EventVillageController;

Route::middleware(['auth', 'role:ADMIN_BG,ADMIN_SYSTEM,PENYELENGGARA,USER'])->group(function () {
    Route::get('event-villages', [EventVillageController::class, 'index'])->name('event-villages.index');
    Route::get('event-villages/data', [EventVillageController::class, 'getData'])->name('event-villages.data');
    Route::get('event-villages/{eventVillage}/edit', [EventVillageController::class, 'edit'])->name('event-villages.edit');
});

Route::middleware(['auth', 'role:admin'])->group(function () {
    Route::post('event-villages', [EventVillageController::class, 'store'])->name('event-villages.store');
    Route::put('event-villages/{eventVillage}', [EventVillageController::class, 'update'])->name('event-villages.update');
    Route::delete('event-villages/{eventVillage}', [EventVillageController::class, 'destroy'])->name('event-villages.destroy');
});