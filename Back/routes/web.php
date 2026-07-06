<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;

// La SPA vive en una sola vista Blade; Laravel solo entrega el contenedor inicial.
Route::get('/', function () {
    return view('app');
});

// Inicio y cierre de sesion basados en cookies. La SPA manda credenciales y
// Sanctum mantiene la sesion para que el frontend pueda reutilizarla.
Route::middleware('guest')->post('/login', [AuthController::class, 'login']);

Route::middleware('auth')->post('/logout', [AuthController::class, 'logout']);

// Fallback para que React Router resuelva rutas internas como /tasks/1 sin que
// Laravel responda 404 antes de que el cliente tenga la oportunidad de navegar.
Route::view('/{any}', 'app')->where('any', '^(?!api|sanctum).*$');
