<?php

use Illuminate\Support\Facades\Route;
use Modules\Organizer\Http\Controllers\LocationLookupController;
use Modules\Organizer\Http\Controllers\OrganizerController;
use Modules\Organizer\Http\Middleware\EnsureOrganizerOrStaff;

// Konfirmasi undangan staf dari tautan email
Route::prefix('organizer/invitations')
    ->name('organizer.invitations.')
    ->controller(OrganizerController::class)
    ->group(function () {
        Route::get('/{token}', 'showInvitation')->name('show');
        Route::post('/{token}/accept', 'acceptInvitation')->middleware('auth')->name('accept');
        Route::post('/{token}/decline', 'declineInvitation')->middleware('auth')->name('decline');
    });

Route::middleware(['auth', EnsureOrganizerOrStaff::class])
    ->prefix('organizer')
    ->name('organizer.')
    ->group(function () {
        Route::controller(LocationLookupController::class)
            ->prefix('locations')
            ->name('locations.')
            ->group(function () {
                Route::get('/search', 'search')->name('search');
                Route::get('/reverse', 'reverse')->name('reverse');
                Route::post('/resolve-gmaps', 'resolveGoogleMaps')->name('resolve-gmaps');
            });

        Route::controller(OrganizerController::class)->group(function () {
            Route::get('/', 'dashboard')->name('dashboard');
            Route::get('/events', 'events')->name('events.index');
            Route::get('/events/create', 'create')->name('events.create');
            Route::post('/events', 'store')->name('events.store');
            Route::get('/events/{event}/edit', 'edit')->name('events.edit');
            Route::put('/events/{event}', 'update')->name('events.update');
            Route::delete('/events/{event}', 'destroy')->name('events.destroy');
            Route::get('/payments', 'payments')->name('payments');
            Route::get('/tickets', 'tickets')->name('tickets');
            Route::get('/reports', 'reports')->name('reports');
            Route::get('/team', 'team')->name('team');
            Route::post('/team', 'storeTeamMember')->name('team.store');
            Route::put('/team/{member}', 'updateTeamMember')->name('team.update');
            Route::delete('/team/{member}', 'destroyTeamMember')->name('team.destroy');
        });
    });
