<?php

use App\Enums\UserRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Modules\AdminPanel\Http\Controllers\AdminPanelController;

Route::middleware('auth')->get('/dashboard', function (Request $request) {
    $user = $request->user();

    if ($user->isAdmin()) {
        return redirect()->route('admin.dashboard');
    }

    if ($user->hasRole(UserRole::Penyelenggara)) {
        return redirect()->route('organizer.dashboard');
    }

    return redirect()->route('profile');
})->name('dashboard');

Route::middleware(['auth', 'role:admin'])
    ->prefix('admin')
    ->name('admin.')
    ->controller(AdminPanelController::class)
    ->group(function () {
        Route::get('/', 'dashboard')->name('dashboard');
        Route::get('/events', 'events')->name('events.index');
        Route::get('/pending-events', 'events')->defaults('status_event', 'PENDING')->name('events.pending');
        Route::post('/verify-event', 'verifyEvent')->name('events.verify');
        Route::get('/transactions', 'transactions')->name('transactions.index');
        Route::get('/cctv', 'cctv')->name('cctv.index');
        Route::get('/geo-stats', 'geoStats')->name('geo-stats');
        Route::get('/faq', 'faq')->name('faq.index');
        Route::post('/faq-answer', 'answerFaq')->name('faq.answer');
    });
