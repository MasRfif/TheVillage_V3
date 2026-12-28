<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

// ── Halaman publik ──
Route::get('/', [PageController::class, 'splash'])->name('splash');
Route::get('/role', [PageController::class, 'role'])->name('role');
Route::get('/home', [PageController::class, 'home'])->name('home');
Route::get('/events', [PageController::class, 'events'])->name('events.index');
Route::get('/events/{id}', [PageController::class, 'eventShow'])->whereNumber('id')->name('events.show');
Route::post('/events/{id}/review', [PageController::class, 'eventReviewSubmit'])->whereNumber('id')->middleware('auth')->name('events.review');
Route::get('/faq', [PageController::class, 'faq'])->name('faq');
Route::post('/faq', [PageController::class, 'faqSubmit'])->middleware('auth')->name('faq.submit');
Route::get('/map', [PageController::class, 'map'])->name('map');

// ── Autentikasi (demo, berbasis session) ──
Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/login', [AuthController::class, 'login'])->name('login.submit');
Route::get('/register', [AuthController::class, 'showRegister'])->name('register');
Route::post('/register', [AuthController::class, 'register'])->name('register.submit');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
