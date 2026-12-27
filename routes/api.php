<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\OrganizerController;
use App\Http\Controllers\Api\PublicController;
use App\Http\Controllers\Api\UserController;

Route::get('/', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'The Village REST API',
        'message' => 'Selamat datang di API publik The Village. Gunakan endpoint di bawah ini untuk pengujian.',
        'version' => '1.0',
        'timestamp' => now()->toIso8601String(),
        'endpoints' => [
            'public_get' => [
                'events' => url('/api/events'),
                'event_detail_example' => url('/api/events/1'),
                'categories' => url('/api/categories'),
                'cities' => url('/api/cities'),
                'locations' => url('/api/locations'),
                'testimonials' => url('/api/testimonials'),
                'payment_methods' => url('/api/payment-methods'),
                'faq' => url('/api/faq'),
            ],
            'auth' => [
                'login' => [
                    'method' => 'POST',
                    'url' => url('/api/auth/login'),
                    'body' => ['email', 'password'],
                ],
                'register' => [
                    'method' => 'POST',
                    'url' => url('/api/auth/register'),
                    'body' => ['name', 'email', 'password', 'password_confirmation'],
                ],
            ],
        ],
    ], 200, [], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('auth')->controller(AuthController::class)->group(function () {
    Route::post('/register', 'register');
    Route::post('/login', 'login');
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', 'logout');
        Route::get('/me', 'me');
    });
});

Route::controller(PublicController::class)->group(function () {
    Route::get('/events', 'events');
    Route::get('/events/{id}', 'showEvent')->whereNumber('id');
    Route::get('/categories', 'categories');
    Route::get('/cities', 'cities');
    Route::get('/locations', 'locations');
    Route::get('/testimonials', 'testimonials');
    Route::get('/payment-methods', 'paymentMethods');
    Route::get('/faq', 'faq');
    Route::post('/faq-submit', 'submitFaq');
});

Route::middleware('auth:sanctum')->controller(UserController::class)->group(function () {
    Route::get('/profile', 'profile');
    Route::get('/my-tickets', 'tickets');
    Route::get('/my-transactions', 'transactions');
    Route::get('/my-transactions/{id}', 'showTransaction')->whereNumber('id');
    Route::post('/checkout', 'checkout');
});

Route::prefix('admin')
    ->middleware(['auth:sanctum', 'role:admin'])
    ->controller(AdminController::class)
    ->group(function () {
        Route::get('/dashboard-stats', 'dashboardStats');
        Route::get('/events', 'events');
        Route::get('/pending-events', 'pendingEvents');
        Route::post('/verify-event', 'verifyEvent');
        Route::get('/users', 'users');
        Route::post('/users', 'storeUser');
        Route::put('/users/{user}', 'updateUser')->whereNumber('user');
        Route::delete('/users/{user}', 'destroyUser')->whereNumber('user');
        Route::get('/transactions', 'transactions');
        Route::get('/cctv', 'cctv');
        Route::get('/geo-stats', 'geoStats');
        Route::get('/faq-pending', 'pendingFaq');
        Route::post('/faq-answer', 'answerFaq');
    });

Route::prefix('organizer')
    ->middleware(['auth:sanctum', 'role:PENYELENGGARA,ADMIN_BG,ADMIN_SYSTEM'])
    ->controller(OrganizerController::class)
    ->group(function () {
        Route::get('/dashboard-stats', 'dashboardStats');
        Route::get('/events', 'events');
        Route::post('/events', 'storeEvent');
        Route::match(['post', 'put'], '/events/{id}', 'updateEvent')->whereNumber('id');
        Route::delete('/events/{id}', 'destroyEvent')->whereNumber('id');
        Route::get('/payments', 'payments');
        Route::get('/tickets', 'tickets');
        Route::get('/reports', 'reports');
        Route::get('/team', 'team');
        Route::post('/team', 'storeTeamMember');
        Route::put('/team/{id}', 'updateTeamMember')->whereNumber('id');
        Route::delete('/team/{id}', 'destroyTeamMember')->whereNumber('id');
    });