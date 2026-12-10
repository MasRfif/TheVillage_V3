<?php

use Illuminate\Support\Facades\Route;
use Modules\Ticketing\Http\Controllers\TicketingController;

Route::middleware('auth')->group(function () {
    Route::get('/profile', [TicketingController::class, 'profile'])->name('profile');
    Route::post('/profile', [TicketingController::class, 'updateProfile'])->name('profile.update');
    Route::get('/checkout/{ticketId}', [TicketingController::class, 'checkout'])
        ->whereNumber('ticketId')
        ->name('checkout.show');
    Route::post('/checkout/{ticketId}', [TicketingController::class, 'checkoutStore'])
        ->whereNumber('ticketId')
        ->name('checkout.store');
    Route::get('/invoice/{id}', [TicketingController::class, 'invoice'])
        ->whereNumber('id')
        ->name('invoice.show');
});
