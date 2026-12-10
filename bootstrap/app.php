<?php

use App\Http\Middleware\EnsureUserHasRole;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
       $middleware->trustProxies(at: '*');

    $middleware->web(append: [
        HandleInertiaRequests::class,
    ]);

    $middleware->alias([
        'role' => EnsureUserHasRole::class,
    ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, \Throwable $exception, Request $request) {
            $status = $response->getStatusCode();

            if (
                ! $request->is('api/*')
                && ! $request->expectsJson()
                && in_array($status, [403, 404, 419, 500, 503], true)
            ) {
                if ($status === 500 && config('app.debug')) {
                    return $response;
                }

                // Pastikan root view Inertia tetap mengarah ke resources/views/inertia.blade.php
                // meski request 404 tidak melewati grup middleware web.
                Inertia::setRootView('inertia');

                return Inertia::render('Errors/Error', [
                    'status' => $status,
                    'message' => in_array($status, [403, 404], true) && $exception->getMessage() !== ''
                        ? $exception->getMessage()
                        : null,
                ])
                    ->toResponse($request)
                    ->setStatusCode($status);
            }

            return $response;
        });
    })->create();
