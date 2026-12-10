<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\Api\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterWebRequest;
use App\Models\User;
use BackedEnum;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthController extends Controller
{
    public function showLogin(): Response
    {
        return Inertia::render('Auth/Login');
    }

    public function login(LoginRequest $request)
    {
        $data = $request->validated();

        if (! Auth::attempt($data, $request->boolean('remember'))) {
            return back()
                ->withInput($request->only('email'))
                ->withErrors(['email' => 'Email atau password salah.']);
        }

        $request->session()->regenerate();
        $user = Auth::user();
        abort_unless($user instanceof User, 500);
        $this->syncLegacyUserSession($user);

        $roleValue = $user->role instanceof BackedEnum ? $user->role->value : (string) $user->role;

        $destination = match ($roleValue) {
            'ADMIN_BG', 'ADMIN_SYSTEM' => 'admin.dashboard',
            'PENYELENGGARA' => 'home',
            default => 'home',
        };

        return redirect()->intended(route($destination))->with('success', 'Berhasil masuk!');
    }

    public function showRegister(Request $request): Response
    {
        $role = $request->query('role') === UserRole::Penyelenggara->value
            ? UserRole::Penyelenggara->value
            : UserRole::User->value;

        return Inertia::render('Auth/Register', ['role' => $role]);
    }

    public function register(RegisterWebRequest $request)
    {
        $data = $request->validated();

        $role = ($data['role'] ?? UserRole::User->value) === UserRole::Penyelenggara->value
            ? UserRole::Penyelenggara
            : UserRole::User;

        $user = User::create([
            'name' => trim($data['nama_awal'].' '.($data['nama_akhir'] ?? '')),
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => $role,
        ]);

        Auth::login($user);
        $request->session()->regenerate();
        $this->syncLegacyUserSession($user);

        return redirect()->intended(route('home'))->with('success', 'Registrasi berhasil. Selamat datang.');
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return to_route('splash')->with('success', 'Kamu sudah keluar.');
    }

    private function syncLegacyUserSession(User $user): void
    {
        $name = preg_split('/\s+/', trim($user->name), 2);
        $roleValue = $user->role instanceof BackedEnum ? $user->role->value : (string) $user->role;

        session(['user' => [
            'id' => $user->id,
            'nama_awal' => $name[0] ?? $user->name,
            'nama_akhir' => $name[1] ?? '',
            'name' => $user->name,
            'email' => $user->email,
            'nama_role' => $roleValue,
        ]]);
    }
}
